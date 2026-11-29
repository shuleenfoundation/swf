import { z } from 'zod';
import { cleanText } from '../utils/sanitize.js';

/** Trimmed, tag-stripped plain text with length bounds. */
export const text = (min, max, label) =>
  z.preprocess(
    (v) => (typeof v === 'string' ? cleanText(v) : v),
    z
      .string({ error: `${label} is required.` })
      .min(min, { error: min <= 1 ? `${label} is required.` : `${label} must be at least ${min} characters.` })
      .max(max, { error: `${label} must be at most ${max} characters.` })
  );

export const optionalText = (max, label) =>
  z.preprocess(
    (v) => (v === undefined || v === null ? '' : typeof v === 'string' ? cleanText(v) : v),
    z.string().max(max, { error: `${label} must be at most ${max} characters.` })
  );

export const personName = z.preprocess(
  (v) => (typeof v === 'string' ? cleanText(v).replace(/\s+/g, ' ') : v),
  z
    .string({ error: 'Full name is required.' })
    .min(2, { error: 'Please enter your full name.' })
    .max(100, { error: 'Name must be at most 100 characters.' })
    .regex(/^[\p{L}\p{M}][\p{L}\p{M}\s.'-]*$/u, { error: 'Name may contain letters, spaces, dots, apostrophes and hyphens only.' })
);

export const email = z.preprocess(
  (v) => (typeof v === 'string' ? v.trim().toLowerCase() : v),
  z.email({ error: 'Please enter a valid email address.' }).max(160)
);

/** Accepts +91 98765 43210, 098765-43210, 9876543210 … stores digits with optional leading +. */
export const phone = z.preprocess(
  (v) => (typeof v === 'string' ? v.replace(/[\s()-]/g, '') : v),
  z
    .string({ error: 'Mobile number is required.' })
    .regex(/^\+?\d{10,15}$/, { error: 'Please enter a valid mobile number (10–15 digits).' })
);

export const consent = z.literal(true, { error: 'Your consent is required to submit this form.' });

/** Hidden honeypot field: humans leave it empty. */
export const honeypot = z.string().max(200).optional();

export const objectIdOrPublicId = z
  .string()
  .regex(/^([a-f0-9]{24}|SWF-[A-Z]{3}-\d{4}-\d{5})$/i, { error: 'Invalid identifier.' });

export const listQuery = (statuses, extra = {}) =>
  z.object({
    page: z.coerce.number().int().min(1).max(10000).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    search: z.string().trim().max(100).optional().default(''),
    status: z.enum(statuses).optional(),
    from: z.iso.date().optional(),
    to: z.iso.date().optional(),
    sort: z.enum(['newest', 'oldest']).default('newest'),
    ...extra,
  });
