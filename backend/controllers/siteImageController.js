import mongoose from 'mongoose';
import { SiteImage } from '../models/index.js';
import { CONTENT_ROLES, IMAGE_SLOTS } from '../config/constants.js';
import { ApiError } from '../utils/ApiError.js';
import { ok } from '../utils/respond.js';

const canSeeAll = (req) => req.admin && CONTENT_ROLES.includes(req.admin.role) && req.query.includeInactive === 'true';
const PUBLIC_FIELDS = 'url title alt description slot position order';

/** Public: published images assigned to a website slot. Admin (?includeInactive=true): the whole library. */
export async function listImages(req, res) {
  if (canSeeAll(req)) {
    const images = await SiteImage.find().sort({ slot: 1, order: 1, title: 1 }).lean();
    return ok(res, images, { meta: { slots: IMAGE_SLOTS } });
  }
  const images = await SiteImage.find({ isActive: true, slot: mongoose.trusted({ $ne: null }) }).sort({ slot: 1, order: 1 }).select(PUBLIC_FIELDS).lean();
  ok(res, images, { meta: { slots: IMAGE_SLOTS } });
}

async function assertNoConflicts(data, selfId) {
  // Operator objects built server-side are marked as trusted (global sanitizeFilter is on).
  const notSelf = selfId ? { _id: mongoose.trusted({ $ne: selfId }) } : {};
  if (data.url && (await SiteImage.exists({ url: data.url, ...notSelf }))) throw ApiError.conflict('This image has already been added.');
  if (data.driveFileId && (await SiteImage.exists({ driveFileId: data.driveFileId, ...notSelf }))) throw ApiError.conflict('This Google Drive image has already been added.');
  if (data.isActive && data.slot) {
    const other = await SiteImage.findOne({ slot: data.slot, isActive: true, ...notSelf }).select('title').lean();
    if (other) throw new ApiError(409, `“${other.title}” is already published in this section. Unpublish or move it first.`, { details: [{ field: 'slot', message: 'This section already has a published image.' }] });
  }
}

const byId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw ApiError.notFound('Image not found.');
  return { _id: id };
};

export async function createImage(req, res) {
  const data = req.valid.body;
  await assertNoConflicts(data);
  const image = await SiteImage.create({ ...data, updatedBy: req.admin._id });
  ok(res, image, { status: 201, message: 'Image added.' });
}

export async function updateImage(req, res) {
  const image = await SiteImage.findOne(byId(req.params.id));
  if (!image) throw ApiError.notFound('Image not found.');
  const next = { ...image.toObject(), ...req.valid.body };
  await assertNoConflicts({ url: req.valid.body.url, driveFileId: req.valid.body.driveFileId, slot: next.slot, isActive: next.isActive }, image._id);
  image.set({ ...req.valid.body, updatedBy: req.admin._id });
  await image.save();
  ok(res, image, { message: 'Image updated.' });
}

export async function deleteImage(req, res) {
  const image = await SiteImage.findOneAndDelete(byId(req.params.id));
  if (!image) throw ApiError.notFound('Image not found.');
  ok(res, null, { message: 'Image removed. The file in Google Drive is not affected.' });
}
