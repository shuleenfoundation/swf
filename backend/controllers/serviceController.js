import mongoose from 'mongoose';
import { Service } from '../models/index.js';
import { SERVICE_CATEGORIES, CONTENT_ROLES } from '../config/constants.js';
import { ApiError } from '../utils/ApiError.js';
import { ok } from '../utils/respond.js';

const canSeeInactive = (req) => req.admin && CONTENT_ROLES.includes(req.admin.role) && req.query.includeInactive === 'true';

export async function listServices(req, res) {
  const filter = canSeeInactive(req) ? {} : { isActive: true };
  const category = typeof req.query.category === 'string' ? req.query.category : undefined;
  if (category) {
    if (!SERVICE_CATEGORIES.some((c) => c.key === category)) throw ApiError.badRequest('Unknown service category.');
    filter.category = category;
  }
  const services = await Service.find(filter).sort({ category: 1, order: 1, title: 1 }).select('-__v').lean();
  ok(res, services, { meta: { categories: SERVICE_CATEGORIES } });
}

function byIdOrSlug(id) {
  return /^[a-f0-9]{24}$/i.test(id) && mongoose.isValidObjectId(id) ? { _id: id } : { slug: String(id).toLowerCase() };
}

export async function getService(req, res) {
  const filter = byIdOrSlug(req.params.id);
  if (!canSeeInactive(req)) filter.isActive = true;
  const service = await Service.findOne(filter);
  if (!service) throw ApiError.notFound('Service not found.');
  ok(res, service);
}

export async function createService(req, res) {
  if (await Service.exists({ slug: req.valid.body.slug })) throw ApiError.conflict('A service with this slug already exists.');
  ok(res, await Service.create(req.valid.body), { status: 201, message: 'Service created.' });
}

export async function updateService(req, res) {
  const service = await Service.findOne(byIdOrSlug(req.params.id));
  if (!service) throw ApiError.notFound('Service not found.');
  if (req.valid.body.slug && req.valid.body.slug !== service.slug && (await Service.exists({ slug: req.valid.body.slug }))) {
    throw ApiError.conflict('A service with this slug already exists.');
  }
  service.set(req.valid.body);
  await service.save();
  ok(res, service, { message: 'Service updated.' });
}

export async function deleteService(req, res) {
  const service = await Service.findOneAndDelete(byIdOrSlug(req.params.id));
  if (!service) throw ApiError.notFound('Service not found.');
  ok(res, null, { message: 'Service deleted.' });
}
