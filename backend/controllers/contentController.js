import { WebsiteContent } from '../models/index.js';
import { CONTENT_KEYS } from '../config/constants.js';
import { contentSchemas } from '../validators/adminValidators.js';
import { defaultContent } from '../data/seedData.js';
import { ApiError } from '../utils/ApiError.js';
import { ok } from '../utils/respond.js';
import { formatZodIssues } from '../middleware/validate.js';

/** Returns every content block, falling back to the official document defaults. */
export async function getAllContent(_req, res) {
  const docs = await WebsiteContent.find().lean();
  const content = structuredClone(defaultContent);
  for (const d of docs) content[d.key] = { ...content[d.key], ...d.value };
  ok(res, content);
}

export async function getContent(req, res) {
  const { key } = req.params;
  if (!CONTENT_KEYS.includes(key)) throw ApiError.notFound('Unknown content section.');
  const doc = await WebsiteContent.findOne({ key }).lean();
  ok(res, { key, value: { ...defaultContent[key], ...(doc?.value || {}) }, updatedAt: doc?.updatedAt || null });
}

export async function updateContent(req, res) {
  const { key } = req.params;
  if (!CONTENT_KEYS.includes(key)) throw ApiError.notFound('Unknown content section.');
  const parsed = contentSchemas[key].safeParse(req.body || {});
  if (!parsed.success) throw ApiError.badRequest('Please check the highlighted fields and try again.', formatZodIssues(parsed.error.issues));
  const doc = await WebsiteContent.findOneAndUpdate(
    { key },
    { $set: { value: parsed.data, updatedBy: req.admin._id } },
    { new: true, upsert: true, runValidators: true }
  );
  ok(res, { key, value: doc.value, updatedAt: doc.updatedAt }, { message: 'Content saved.' });
}
