import mongoose from 'mongoose';
import { SiteImage, Service } from '../models/index.js';
import { CONTENT_ROLES, IMAGE_PAGES, IMAGE_SECTIONS, SERVICE_IMAGE_RATIO, REMOVED_SERVICE_SLUGS } from '../config/constants.js';
import { env } from '../config/env.js';
import { checkDriveImage, extractDriveFileId } from '../utils/driveImage.js';
import { mediaUsage } from './pageController.js';
import { teamMediaUsage } from './teamController.js';
import { removeUploadedFile } from './mediaController.js';
import { ApiError } from '../utils/ApiError.js';
import { ok } from '../utils/respond.js';

const canSeeAll = (req) => req.admin && CONTENT_ROLES.includes(req.admin.role) && req.query.includeInactive === 'true';
const PUBLIC_FIELDS = 'url title alt description page section position order fit align maxWidth ratio mobileUrl width height';
const meta = { pages: IMAGE_PAGES, sections: IMAGE_SECTIONS, serviceRatio: SERVICE_IMAGE_RATIO };
const fieldError = (status, message, field) => new ApiError(status, message, { code: status === 400 ? 'VALIDATION_ERROR' : undefined, details: [{ field, message }] });

/** Public: published images that are placed on a page. Admin (?includeInactive=true): the whole library. */
export async function listImages(req, res) {
  if (canSeeAll(req)) {
    const images = await SiteImage.find().sort({ page: 1, section: 1, order: 1, title: 1 }).lean();
    const folders = [...new Set(images.map((i) => i.folder || 'General'))].sort();
    return ok(res, images, { meta: { ...meta, folders } });
  }
  const images = await SiteImage.find({ isActive: true, section: mongoose.trusted({ $type: 'string' }) })
    .sort({ page: 1, section: 1, order: 1 })
    .select(PUBLIC_FIELDS)
    .lean();
  ok(res, images, { meta });
}

/** A placement is either nothing (library) or a known page + section; service pages use service slugs. */
async function assertPlacement(page, section) {
  if (!page && !section) return;
  if (!page || !section) throw fieldError(400, 'Choose both a website page and a section, or neither to keep the image in the library.', page ? 'section' : 'page');
  const known = page === 'service' ? !REMOVED_SERVICE_SLUGS.includes(section) && await Service.exists({ slug: section }) : IMAGE_SECTIONS.some((s) => s.page === page && s.section === section);
  if (!known) throw fieldError(400, 'This section does not exist on the selected page.', 'section');
}

async function assertNoConflicts({ driveFileId, page, section, isActive }, selfId) {
  // Operator objects built server-side are marked as trusted (global sanitizeFilter is on).
  const notSelf = selfId ? { _id: mongoose.trusted({ $ne: selfId }) } : {};
  if (driveFileId && (await SiteImage.exists({ driveFileId, ...notSelf }))) throw fieldError(409, 'This Google Drive image has already been added.', 'url');
  if (isActive && section) {
    const other = await SiteImage.findOne({ page, section, isActive: true, ...notSelf }).select('title').lean();
    if (other) throw fieldError(409, `“${other.title}” is already published in this section. Unpublish or move it first.`, 'section');
  }
}

/** Refuse Drive files that visitors could not see (not shared publicly, deleted …). Skipped in automated tests (no network). */
async function assertAccessible(driveFileId) {
  if (!driveFileId || env.isTest) return;
  const { ok: accessible, reason } = await checkDriveImage(driveFileId);
  if (accessible) return;
  const message = {
    'not-found': 'Google Drive could not find this file. Check the link.',
    'not-public': 'This Drive file cannot be displayed publicly. In Google Drive, set sharing to “Anyone with the link – Viewer”, then try again.',
    unreachable: 'Google Drive could not be reached to verify this image. Please try again in a moment.',
  }[reason];
  throw fieldError(422, message, 'url');
}

/** The optional mobile image must be visible too (Drive links only; uploads are served by this API). */
async function assertMobileAccessible(mobileUrl) {
  const id = mobileUrl && extractDriveFileId(mobileUrl);
  if (!id || env.isTest) return;
  const { ok: accessible } = await checkDriveImage(id);
  if (!accessible) throw fieldError(422, 'The mobile image cannot be displayed publicly. In Google Drive, set sharing to “Anyone with the link – Viewer”, or check the link.', 'mobileUrl');
}

const byId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw ApiError.notFound('Image not found.');
  return { _id: id };
};

export async function createImage(req, res) {
  const data = req.valid.body;
  await assertPlacement(data.page, data.section);
  await assertNoConflicts(data);
  await assertAccessible(data.driveFileId);
  await assertMobileAccessible(data.mobileUrl);
  const image = await SiteImage.create({ ...data, updatedBy: req.admin._id });
  ok(res, image, { status: 201, message: 'Image added.' });
}

export async function updateImage(req, res) {
  const image = await SiteImage.findOne(byId(req.params.id));
  if (!image) throw ApiError.notFound('Image not found.');
  const body = req.valid.body;
  if (body.url && image.source === 'upload') throw fieldError(400, 'This is an uploaded image. Use “Replace file” in the Media Library to change it.', 'url');
  const next = { ...image.toObject(), ...body };
  if ('page' in body || 'section' in body) await assertPlacement(next.page, next.section);
  await assertNoConflicts({ driveFileId: body.driveFileId, page: next.page, section: next.section, isActive: next.isActive }, image._id);
  const newFile = Boolean(body.driveFileId && body.driveFileId !== image.driveFileId);
  if (newFile) await assertAccessible(body.driveFileId);
  if (body.mobileUrl && body.mobileUrl !== image.mobileUrl) await assertMobileAccessible(body.mobileUrl);
  // A different file has a different pixel size: forget the stored one rather than keep a wrong value.
  image.set({ ...body, ...(newFile ? { width: null, height: null } : {}), updatedBy: req.admin._id });
  await image.save();
  ok(res, image, { message: 'Image updated.' });
}

export async function deleteImage(req, res) {
  const found = await SiteImage.findOne(byId(req.params.id)).select('_id').lean();
  if (!found) throw ApiError.notFound('Image not found.');
  const used = [...(await mediaUsage(found._id)), ...(await teamMediaUsage(found._id))];
  if (used.length) {
    const where = used.slice(0, 3).map((u) => `“${u.title}” (${u.page})`).join(', ');
    throw new ApiError(409, `This image is used in ${used.length} place${used.length > 1 ? 's' : ''} on the website: ${where}. Remove it from ${used.length > 1 ? 'those places' : 'there'} first.`);
  }
  const image = await SiteImage.findOneAndDelete(byId(req.params.id));
  if (!image) throw ApiError.notFound('Image not found.');
  if (image.source === 'upload') await removeUploadedFile(image.url);
  ok(res, null, { message: image.source === 'upload' ? 'Image deleted.' : 'Image removed. The file in Google Drive is not affected.' });
}
