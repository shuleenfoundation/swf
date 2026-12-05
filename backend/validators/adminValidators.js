import { z } from 'zod';
import { ROLES, SERVICE_CATEGORY_KEYS, IMAGE_PAGE_KEYS, IMAGE_FITS, IMAGE_ALIGNS } from '../config/constants.js';
import { extractDriveFileId, driveImageUrl } from '../utils/driveImage.js';
import { text, optionalText, email, personName } from './common.js';

export const strongPassword = z
  .string({ error: 'Password is required.' })
  .min(10, { error: 'Password must be at least 10 characters.' })
  .max(128)
  .regex(/[a-z]/, { error: 'Password must include a lowercase letter.' })
  .regex(/[A-Z]/, { error: 'Password must include an uppercase letter.' })
  .regex(/\d/, { error: 'Password must include a number.' });

export const loginSchema = z.object({
  email,
  password: z.string({ error: 'Password is required.' }).min(1, { error: 'Password is required.' }).max(128),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, { error: 'Current password is required.' }).max(128),
  newPassword: strongPassword,
});

export const updateProfileSchema = z.object({ name: personName });

export const createAdminSchema = z.object({
  name: personName,
  email,
  password: strongPassword,
  role: z.enum(ROLES).default('admin'),
});

export const updateAdminSchema = z
  .object({ name: personName.optional(), role: z.enum(ROLES).optional(), isActive: z.boolean().optional() })
  .refine((d) => Object.keys(d).length > 0, { error: 'Nothing to update.' });

/**
 * Update (PATCH) version of a create schema: every field optional and *without* its default, so a partial update
 * (e.g. only `isActive` from a publish toggle) never resets the fields it leaves out.
 */
const partialUpdate = (schema) =>
  z.object(Object.fromEntries(Object.entries(schema.shape).map(([k, f]) => [k, f instanceof z.ZodDefault ? f.unwrap() : f]))).partial();

const activity = text(2, 300, 'Activity');
const iconKey = z.string().trim().regex(/^[a-z0-9-]{0,40}$/, { error: 'Unknown icon.' }).default('');
/** Optional detail-page content; null removes it (the page goes back to the standard layout). */
const serviceDetails = z
  .object({
    heading: optionalText(160, 'Page heading').default(''),
    intro: z.array(text(2, 1200, 'Introduction paragraph')).max(6, { error: 'At most 6 introduction paragraphs.' }).default([]),
    initiativesTitle: optionalText(120, 'Initiatives heading').default(''),
    initiatives: z
      .array(z.object({ icon: iconKey, title: text(2, 120, 'Initiative title'), text: optionalText(600, 'Initiative description').default('') }))
      .max(12, { error: 'At most 12 initiatives.' })
      .default([]),
    helpTitle: optionalText(120, '"How you can help" heading').default(''),
    help: z.array(text(2, 300, 'Way to help')).max(12, { error: 'At most 12 ways to help.' }).default([]),
    closingTitle: optionalText(160, 'Closing heading').default(''),
    closingText: optionalText(600, 'Closing message').default(''),
    tagline: optionalText(120, 'Tagline').default(''),
  })
  .nullable();

export const serviceSchema = z.object({
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9-]{2,80}$/, { error: 'Slug may only contain lowercase letters, numbers and hyphens.' }),
  category: z.enum(SERVICE_CATEGORY_KEYS, { error: 'Please choose a valid category.' }),
  title: text(2, 120, 'Title'),
  summary: text(5, 600, 'Summary'),
  activities: z.array(activity).max(30).default([]),
  icon: z.string().trim().regex(/^[a-z0-9-]{1,40}$/).default('heart-handshake'),
  order: z.coerce.number().int().min(0).max(1000).default(0),
  isActive: z.boolean().default(true),
  details: serviceDetails.optional(),
});
export const serviceUpdateSchema = partialUpdate(serviceSchema);

// ---- Our Team page: team members and activities & events (images are Media Library ids) ----
// Update schemas are built from the same fields *without* defaults, so a partial update (e.g. only `isActive`)
// never resets the fields it leaves out.
const mediaId = z.string().regex(/^[a-f0-9]{24}$/i, { error: 'Please choose an image.' });
const optionalMediaId = z.preprocess((v) => (v === '' || v === undefined ? null : v), mediaId.nullable());
const displayOrder = z.coerce.number().int().min(0).max(1000);
const teamFields = { name: text(2, 100, 'Name'), role: text(2, 100, 'Designation'), image: optionalMediaId, order: displayOrder, isActive: z.boolean() };
export const teamMemberSchema = z.object({ ...teamFields, image: teamFields.image.default(null), order: displayOrder.default(0), isActive: z.boolean().default(true) });
export const teamMemberUpdateSchema = z.object(teamFields).partial().refine((d) => Object.keys(d).length > 0, { error: 'Nothing to update.' });

const activityDate = z.preprocess(
  (v) => (v === '' ? null : v),
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { error: 'Use a valid date.' })
    .refine((d) => !Number.isNaN(Date.parse(`${d}T00:00:00Z`)) && new Date(`${d}T00:00:00Z`).toISOString().startsWith(d), { error: 'Use a valid date.' })
    .transform((d) => new Date(`${d}T00:00:00Z`))
    .nullable()
);
const activityFields = { title: text(2, 120, 'Title'), description: optionalText(1000, 'Description'), date: activityDate, image: mediaId, isActive: z.boolean() };
export const activitySchema = z.object({ ...activityFields, description: activityFields.description.default(''), date: activityDate.default(null), isActive: z.boolean().default(true) });
export const activityUpdateSchema = z.object(activityFields).partial().refine((d) => Object.keys(d).length > 0, { error: 'Nothing to update.' });

// ---- Website images: Google Drive only (share link or file ID), normalised to an embeddable URL ----
const driveSource = z
  .string({ error: 'Google Drive image link is required.' })
  .trim()
  .min(1, { error: 'Google Drive image link is required.' })
  .max(500)
  .transform((v, ctx) => {
    const id = extractDriveFileId(v);
    if (!id) {
      ctx.addIssue({ code: 'custom', message: 'Please paste a Google Drive file link (drive.google.com/file/d/…) or its file ID.' });
      return z.NEVER;
    }
    return { url: driveImageUrl(id), driveFileId: id };
  });
const page = z.preprocess((v) => (v === '' ? null : v), z.enum(IMAGE_PAGE_KEYS, { error: 'Please choose a valid website page.' }).nullable());
const section = z.preprocess((v) => (v === '' ? null : v), z.string().trim().regex(/^[a-z0-9-]{2,80}$/, { error: 'Please choose a valid section.' }).nullable());
const position = z.string().trim().regex(/^\d{1,3}% \d{1,3}%$/, { error: 'Use the format "50% 50%".' });
const order = z.coerce.number().int().min(0).max(1000);
const flatten = ({ url, ...rest }) => (url ? { ...rest, url: url.url, driveFileId: url.driveFileId } : rest);
// Display settings: empty = the position's designed default.
const blankToNull = (v) => (v === '' || v === undefined ? null : v);
const fit = z.enum(IMAGE_FITS, { error: 'Choose cover or contain.' });
const align = z.enum(IMAGE_ALIGNS, { error: 'Choose left, centre or right.' });
const maxWidth = z.preprocess(blankToNull, z.coerce.number().int({ error: 'Enter a whole number of pixels.' }).min(120, { error: 'Use at least 120 px.' }).max(2000, { error: 'Use at most 2000 px.' }).nullable());
const ratio = z.preprocess(blankToNull, z.string().trim().regex(/^\d{1,2} \/ \d{1,2}$/, { error: 'Use the format "4 / 3".' }).nullable());
const UPLOAD_URL = /^\/api\/uploads\/[a-f0-9]{32}\.(jpg|png|webp)$/;
// Optional smaller-screen image: a Drive link (normalised like the main image) or a Media Library upload URL.
const mobileUrl = z.preprocess(
  (v) => (typeof v === 'string' && !v.trim() ? null : v),
  z.string().trim().max(500).transform((v, ctx) => {
    if (UPLOAD_URL.test(v)) return v;
    const id = extractDriveFileId(v);
    if (id) return driveImageUrl(id, 800);
    ctx.addIssue({ code: 'custom', message: 'Paste a Google Drive file link or a Media Library image URL.' });
    return z.NEVER;
  }).nullable()
);

export const siteImageSchema = z
  .object({
    url: driveSource,
    title: text(2, 120, 'Title'),
    alt: text(5, 250, 'Alt text'),
    description: optionalText(600, 'Description').default(''),
    folder: optionalText(40, 'Folder').default('General'),
    page: page.default(null),
    section: section.default(null),
    position: position.default('50% 50%'),
    order: order.default(0),
    isActive: z.boolean().default(true),
    fit: fit.default('cover'),
    align: align.default('center'),
    maxWidth: maxWidth.default(null),
    ratio: ratio.default(null),
    mobileUrl: mobileUrl.default(null),
  })
  .transform(flatten);
export const siteImageUpdateSchema = z
  .object({
    url: driveSource.optional(),
    title: text(2, 120, 'Title').optional(),
    alt: text(5, 250, 'Alt text').optional(),
    description: optionalText(600, 'Description').optional(),
    folder: optionalText(40, 'Folder').optional(),
    page: page.optional(),
    section: section.optional(),
    position: position.optional(),
    order: order.optional(),
    isActive: z.boolean().optional(),
    fit: fit.optional(),
    align: align.optional(),
    maxWidth: maxWidth.optional(),
    ratio: ratio.optional(),
    mobileUrl: mobileUrl.optional(),
  })
  .transform(flatten);

export const faqSchema = z.object({
  question: text(5, 300, 'Question'),
  answer: text(5, 2000, 'Answer'),
  order: z.coerce.number().int().min(0).max(1000).default(0),
  isActive: z.boolean().default(true),
});
export const faqUpdateSchema = partialUpdate(faqSchema);

// ---- Website content blocks ----
const url = z.union([z.literal(''), z.url({ protocol: /^https$/, error: 'Please enter a valid https:// URL.' }).max(500)]);
const mapEmbed = z.union([
  z.literal(''),
  z
    .url({ error: 'Please enter a valid URL.' })
    .max(2000)
    .refine((u) => /^https:\/\/(www\.)?google\.[a-z.]+\/maps\/embed/.test(u), {
      error: 'Map URL must be a Google Maps embed link (https://www.google.com/maps/embed?...).',
    }),
]);

export const contentSchemas = {
  contact: z.object({
    organisationName: text(2, 120, 'Organisation name'),
    address: optionalText(400, 'Address'),
    phone: optionalText(40, 'Phone'),
    whatsapp: optionalText(40, 'WhatsApp'),
    email: z.union([z.literal(''), email]),
    workingHours: optionalText(200, 'Working hours'),
    website: url,
    mapEmbedUrl: mapEmbed,
  }),
  social: z.object({ facebook: url, instagram: url, linkedin: url, youtube: url }),
  home: z.object({
    heroTitle: text(5, 150, 'Hero title'),
    heroLead: text(5, 400, 'Hero introduction'),
    heroText: optionalText(400, 'Hero text'),
    heroClosing: optionalText(400, 'Hero closing line'),
  }),
  about: z.object({ vision: text(10, 800, 'Vision'), mission: text(10, 800, 'Mission') }),
  footer: z.object({ tagline: text(5, 200, 'Tagline'), description: text(10, 600, 'Description') }),
};
