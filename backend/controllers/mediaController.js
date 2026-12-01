import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import mongoose from 'mongoose';
import { SiteImage } from '../models/index.js';
import { MEDIA_MIME_TYPES, MEDIA_MAX_BYTES } from '../config/constants.js';
import { env } from '../config/env.js';
import { mediaMetaSchema } from '../validators/pageValidators.js';
import { cleanText } from '../utils/sanitize.js';
import { ApiError } from '../utils/ApiError.js';
import { ok } from '../utils/respond.js';
import { formatZodIssues } from '../middleware/validate.js';

/** Detects the real image type from the file's first bytes (the declared Content-Type is not trusted). */
export function sniffImageType(buf) {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (buf.length >= 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (buf.length >= 12 && buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') return 'image/webp';
  return null;
}

/** Validates the uploaded body and returns { buffer, mime }. */
function readUpload(req) {
  const buf = req.body;
  if (!Buffer.isBuffer(buf) || !buf.length) throw ApiError.badRequest('Please choose a JPG, PNG or WebP image.', [{ field: 'file', message: 'Only JPG, PNG and WebP images are supported.' }]);
  if (buf.length > MEDIA_MAX_BYTES) throw new ApiError(413, 'Images must be 5 MB or smaller.');
  const mime = sniffImageType(buf);
  const declared = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
  if (!mime || !MEDIA_MIME_TYPES[mime] || (declared !== mime && !(declared === 'image/jpg' && mime === 'image/jpeg'))) {
    throw ApiError.badRequest('This file is not a valid JPG, PNG or WebP image.', [{ field: 'file', message: 'Only JPG, PNG and WebP images are supported.' }]);
  }
  return { buffer: buf, mime };
}

const originalName = (req) => {
  let n = '';
  try { n = decodeURIComponent(String(req.headers['x-file-name'] || '')); } catch { n = ''; }
  return cleanText(path.basename(n)).slice(0, 200);
};
const titleFromName = (n) => cleanText(n.replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' ').replace(/\s+/g, ' ')).slice(0, 120) || 'Uploaded image';

async function store(buffer, mime) {
  await fs.mkdir(env.UPLOAD_DIR, { recursive: true });
  const name = `${crypto.randomBytes(16).toString('hex')}.${MEDIA_MIME_TYPES[mime]}`; // random name: no user input in paths
  await fs.writeFile(path.join(env.UPLOAD_DIR, name), buffer, { flag: 'wx' });
  return { name, url: `/api/uploads/${name}` };
}

/** Removes an uploaded file. Only names we generated (32 hex chars + extension) are ever touched. */
export async function removeUploadedFile(url) {
  const m = String(url || '').match(/^\/api\/uploads\/([a-f0-9]{32}\.(?:jpg|png|webp))$/);
  if (m) await fs.rm(path.join(env.UPLOAD_DIR, m[1]), { force: true });
}

export async function uploadMedia(req, res) {
  const meta = mediaMetaSchema.safeParse(req.query || {});
  if (!meta.success) throw ApiError.badRequest('Please check the highlighted fields and try again.', formatZodIssues(meta.error.issues));
  const { buffer, mime } = readUpload(req);
  const fileName = originalName(req);
  const title = meta.data.title || titleFromName(fileName);
  const file = await store(buffer, mime);
  try {
    const image = await SiteImage.create({
      source: 'upload', url: file.url, fileName: fileName || file.name, fileSize: buffer.length, mimeType: mime,
      title, alt: meta.data.alt || title, folder: meta.data.folder || 'General', updatedBy: req.admin._id,
    });
    ok(res, image, { status: 201, message: 'Image uploaded.' });
  } catch (err) {
    await removeUploadedFile(file.url);
    throw err;
  }
}

/** Replaces the file of an uploaded image, keeping its id so every section using it updates. */
export async function replaceMediaFile(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) throw ApiError.notFound('Image not found.');
  const image = await SiteImage.findById(req.params.id);
  if (!image) throw ApiError.notFound('Image not found.');
  if (image.source !== 'upload') throw ApiError.badRequest('This image comes from Google Drive. Edit it to change its Drive link.');
  const { buffer, mime } = readUpload(req);
  const file = await store(buffer, mime);
  const old = image.url;
  image.set({ url: file.url, fileSize: buffer.length, mimeType: mime, fileName: originalName(req) || image.fileName, width: null, height: null, updatedBy: req.admin._id });
  try { await image.save(); } catch (err) { await removeUploadedFile(file.url); throw err; }
  await removeUploadedFile(old);
  ok(res, image, { message: 'Image replaced.' });
}
