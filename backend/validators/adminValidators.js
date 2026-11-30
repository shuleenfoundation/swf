import { z } from 'zod';
import { ROLES, SERVICE_CATEGORY_KEYS, IMAGE_PAGE_KEYS } from '../config/constants.js';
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

const activity = text(2, 300, 'Activity');

export const serviceSchema = z.object({
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9-]{2,80}$/, { error: 'Slug may only contain lowercase letters, numbers and hyphens.' }),
  category: z.enum(SERVICE_CATEGORY_KEYS, { error: 'Please choose a valid category.' }),
  title: text(2, 120, 'Title'),
  summary: text(5, 600, 'Summary'),
  activities: z.array(activity).max(30).default([]),
  icon: z.string().trim().regex(/^[a-z0-9-]{1,40}$/).default('heart-handshake'),
  order: z.coerce.number().int().min(0).max(1000).default(0),
  isActive: z.boolean().default(true),
});
export const serviceUpdateSchema = serviceSchema.partial();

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

export const siteImageSchema = z
  .object({
    url: driveSource,
    title: text(2, 120, 'Title'),
    alt: text(5, 250, 'Alt text'),
    description: optionalText(600, 'Description').default(''),
    page: page.default(null),
    section: section.default(null),
    position: position.default('50% 50%'),
    order: order.default(0),
    isActive: z.boolean().default(true),
  })
  .transform(flatten);
export const siteImageUpdateSchema = z
  .object({
    url: driveSource.optional(),
    title: text(2, 120, 'Title').optional(),
    alt: text(5, 250, 'Alt text').optional(),
    description: optionalText(600, 'Description').optional(),
    page: page.optional(),
    section: section.optional(),
    position: position.optional(),
    order: order.optional(),
    isActive: z.boolean().optional(),
  })
  .transform(flatten);

export const faqSchema = z.object({
  question: text(5, 300, 'Question'),
  answer: text(5, 2000, 'Answer'),
  order: z.coerce.number().int().min(0).max(1000).default(0),
  isActive: z.boolean().default(true),
});
export const faqUpdateSchema = faqSchema.partial();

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
