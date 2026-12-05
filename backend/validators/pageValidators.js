import { z } from 'zod';
import { ADMIN_CMS_PAGE_KEYS, SECTION_LAYOUT_KEYS, MEDIA_FOLDER_MAX, BUILTIN_SECTIONS } from '../config/constants.js';
import { optionalText } from './common.js';

const objectId = z.string().regex(/^[a-f0-9]{24}$/i, { error: 'Invalid reference.' });
const optionalId = z.preprocess((v) => (v === '' || v === undefined ? null : v), objectId.nullable());

/** Links may point to a page on this site ("/get-involved#donate"), a section of the same page ("#donate"),
 *  an https:// address, or mailto:/tel:. */
export const SAFE_URL = /^(\/(?!\/)[\w\-./~%?#=&+:@!*'(),;]*|#[\w-]{1,60}|https:\/\/[^\s"'<>]+|mailto:[^\s"'<>]+|tel:\+?[\d\s()-]+)$/i;
const url = z.string().trim().max(500).refine((v) => SAFE_URL.test(v), { error: 'Use a site path such as /get-involved, an https:// link, mailto: or tel:.' });
const colour = z.preprocess((v) => (v === undefined || v === null ? '' : v), z.union([z.literal(''), z.string().trim().regex(/^#[0-9a-f]{6}$/i, { error: 'Use a colour like #163528.' })]));

/** YouTube / Vimeo only (embedded with privacy-friendly players; allowed by the CSP). */
export function videoEmbedUrl(input) {
  const s = String(input || '').trim();
  let m = s.match(/^https:\/\/(?:www\.|m\.)?youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)([\w-]{11})/) || s.match(/^https:\/\/youtu\.be\/([\w-]{11})/);
  if (m) return `https://www.youtube-nocookie.com/embed/${m[1]}`;
  m = s.match(/^https:\/\/(?:www\.|player\.)?vimeo\.com\/(?:video\/)?(\d{6,12})/);
  if (m) return `https://player.vimeo.com/video/${m[1]}`;
  return null;
}
const video = z.preprocess((v) => (v === undefined || v === null ? '' : v), z.union([z.literal(''), z.string().trim().max(300).refine((v) => Boolean(videoEmbedUrl(v)), { error: 'Use a YouTube or Vimeo link.' })]));

const link = z.object({ text: optionalText(60, 'Button text'), url });
const button = link.refine((b) => b.text.length > 0, { error: 'Button text is required.', path: ['text'] });
const item = z.object({
  title: optionalText(120, 'Title').default(''),
  subtitle: optionalText(120, 'Subtitle').default(''),
  text: optionalText(1200, 'Text').default(''),
  value: optionalText(30, 'Value').default(''),
  image: optionalId.default(null),
  link: z.preprocess((v) => (v && (v.url || v.text) ? v : null), link.nullable()).default(null),
});

export const sectionContentSchema = z
  .object({
    layout: z.enum(SECTION_LAYOUT_KEYS, { error: 'Please choose a section layout.' }),
    title: optionalText(160, 'Title').default(''),
    subtitle: optionalText(160, 'Subtitle').default(''),
    description: optionalText(4000, 'Description').default(''),
    images: z.array(objectId).max(24, { error: 'At most 24 images per section.' }).default([]),
    imagePosition: z.enum(['left', 'right']).default('right'),
    items: z.array(item).max(24, { error: 'At most 24 items per section.' }).default([]),
    buttons: z.array(button).max(3, { error: 'At most 3 buttons per section.' }).default([]),
    videoUrl: video.default(''),
    backgroundColor: colour.default(''),
    textColor: colour.default(''),
    backgroundImage: optionalId.default(null),
  })
  .superRefine((c, ctx) => {
    if (!c.title && !c.description && !c.items.length && !c.images.length && !c.videoUrl) {
      ctx.addIssue({ code: 'custom', path: ['title'], message: 'Add at least a title, description, items, images or a video.' });
    }
    if (c.layout === 'video' && !c.videoUrl) ctx.addIssue({ code: 'custom', path: ['videoUrl'], message: 'A video section needs a YouTube or Vimeo link.' });
    if (c.layout === 'gallery' && !c.images.length) ctx.addIssue({ code: 'custom', path: ['images'], message: 'Choose at least one image for the gallery.' });
  });

export const createSectionSchema = z.object({ page: z.enum(ADMIN_CMS_PAGE_KEYS, { error: 'Unknown page.' }), content: sectionContentSchema });
export const updateSectionSchema = z.object({ content: sectionContentSchema });

export const layoutSchema = z.object({
  entries: z
    .array(
      z.object({
        kind: z.enum(['builtin', 'section']),
        key: z.string().trim().regex(/^[a-z-]{2,40}$/).optional(),
        section: objectId.optional(),
        visible: z.boolean().default(true),
      })
    )
    .max(80),
});

export const mediaMetaSchema = z.object({
  title: optionalText(120, 'Title').optional(),
  alt: optionalText(250, 'Alt text').optional(),
  folder: optionalText(MEDIA_FOLDER_MAX, 'Folder').optional(),
});

// ---- Built-in section fields (shape defined per section in BUILTIN_SECTIONS) ----
const urlOrEmpty = z.preprocess((v) => (v === undefined || v === null ? '' : v), z.union([z.literal(''), url]));
const fieldValidators = {
  text: () => optionalText(300, 'Text'),
  textarea: () => optionalText(2000, 'Text'),
  list: () => z.array(optionalText(600, 'Line')).max(30, { error: 'At most 30 lines.' }),
  link: () => z.object({ text: optionalText(80, 'Link text').default(''), url: urlOrEmpty.default('') }),
  buttons: () => z.array(z.object({ text: optionalText(80, 'Button text'), url })).max(4, { error: 'At most 4 buttons.' }),
};
const subValidator = (f) => {
  if (f.name === 'icon') return z.string().trim().regex(/^[a-z-]{0,40}$/, { error: 'Unknown icon.' }).default('');
  if (f.name === 'anchor') return z.string().trim().regex(/^[a-z0-9-]{0,40}$/, { error: 'Use lowercase letters, numbers and hyphens.' }).default('');
  if (f.name === 'url') return urlOrEmpty.default('');
  return fieldValidators[f.type]();
};

/** Zod schema for the fields of one built-in section, or null if the section does not exist. */
export function builtinFieldsSchema(page, key) {
  const spec = BUILTIN_SECTIONS[page]?.find((b) => b.key === key);
  if (!spec) return null;
  const shape = {};
  for (const f of spec.fields) {
    shape[f.name] = f.type === 'items'
      ? z.array(z.object(Object.fromEntries(f.fields.map((sf) => [sf.name, subValidator(sf)])))).max(30, { error: 'At most 30 items.' })
      : fieldValidators[f.type]();
  }
  return z.object({ fields: z.object(shape).partial() });
}
