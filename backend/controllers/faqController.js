import mongoose from 'mongoose';
import { FAQ } from '../models/index.js';
import { CONTENT_ROLES } from '../config/constants.js';
import { ApiError } from '../utils/ApiError.js';
import { ok } from '../utils/respond.js';

const assertId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw ApiError.badRequest('Invalid identifier.');
};

export async function listFaqs(req, res) {
  const all = req.admin && CONTENT_ROLES.includes(req.admin.role) && req.query.includeInactive === 'true';
  ok(res, await FAQ.find(all ? {} : { isActive: true }).sort({ order: 1, createdAt: 1 }).lean());
}

export async function createFaq(req, res) {
  ok(res, await FAQ.create(req.valid.body), { status: 201, message: 'FAQ created.' });
}

export async function updateFaq(req, res) {
  assertId(req.params.id);
  const faq = await FAQ.findById(req.params.id);
  if (!faq) throw ApiError.notFound('FAQ not found.');
  faq.set(req.valid.body);
  await faq.save();
  ok(res, faq, { message: 'FAQ updated.' });
}

export async function deleteFaq(req, res) {
  assertId(req.params.id);
  const faq = await FAQ.findByIdAndDelete(req.params.id);
  if (!faq) throw ApiError.notFound('FAQ not found.');
  ok(res, null, { message: 'FAQ deleted.' });
}
