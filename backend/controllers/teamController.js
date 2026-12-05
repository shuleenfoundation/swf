import mongoose from 'mongoose';
import { TeamMember, Activity, SiteImage } from '../models/index.js';
import { CONTENT_ROLES } from '../config/constants.js';
import { ApiError } from '../utils/ApiError.js';
import { ok } from '../utils/respond.js';

// Our Team page: leadership team members and activities & events. Same pattern as FAQs: public lists show published
// records; signed-in content editors can list everything (?includeInactive=true) and create, edit and delete.

const canSeeAll = (req) => req.admin && CONTENT_ROLES.includes(req.admin.role) && req.query.includeInactive === 'true';
const assertId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw ApiError.notFound('Not found.');
};

/** Media Library images by id → { id, url, alt, title }. */
async function imagesById(ids) {
  const wanted = [...new Set(ids.filter(Boolean).map(String))];
  if (!wanted.length) return new Map();
  // Operator objects built server-side are marked as trusted (the global sanitizeFilter is on).
  const docs = await SiteImage.find({ _id: mongoose.trusted({ $in: wanted }) }).select('url alt title width height').lean();
  return new Map(docs.map((d) => [String(d._id), { id: String(d._id), url: d.url, alt: d.alt, title: d.title, width: d.width, height: d.height }]));
}

async function assertImage(id, { required = false } = {}) {
  if (!id) {
    if (required) throw ApiError.badRequest('Please choose an image.', [{ field: 'image', message: 'Please choose an image.' }]);
    return;
  }
  if (!(await SiteImage.exists({ _id: id }))) throw ApiError.badRequest('The selected image no longer exists in the Media Library.', [{ field: 'image', message: 'Please choose the image again.' }]);
}

/** Records as served: `image` resolved to { url, alt } (a missing Media Library image becomes null). */
async function withImages(list) {
  const media = await imagesById(list.map((x) => x.image));
  return list.map((x) => {
    const img = x.image ? media.get(String(x.image)) || null : null;
    return { ...x, imageId: x.image ? String(x.image) : null, image: img };
  });
}

// ---- Team members ----
export async function listTeam(req, res) {
  const members = await TeamMember.find(canSeeAll(req) ? {} : { isActive: true }).sort({ order: 1, createdAt: 1 }).lean();
  ok(res, await withImages(members));
}

export async function createTeamMember(req, res) {
  await assertImage(req.valid.body.image);
  const doc = await TeamMember.create({ ...req.valid.body, updatedBy: req.admin._id });
  ok(res, (await withImages([doc.toObject()]))[0], { status: 201, message: 'Team member added.' });
}

export async function updateTeamMember(req, res) {
  assertId(req.params.id);
  const doc = await TeamMember.findById(req.params.id);
  if (!doc) throw ApiError.notFound('Team member not found.');
  if ('image' in req.valid.body) await assertImage(req.valid.body.image);
  doc.set({ ...req.valid.body, updatedBy: req.admin._id });
  await doc.save();
  ok(res, (await withImages([doc.toObject()]))[0], { message: 'Team member updated.' });
}

export async function deleteTeamMember(req, res) {
  assertId(req.params.id);
  const doc = await TeamMember.findByIdAndDelete(req.params.id);
  if (!doc) throw ApiError.notFound('Team member not found.');
  ok(res, null, { message: 'Team member deleted. Their photo stays in the Media Library.' });
}

// ---- Activities & events ----
export async function listActivities(req, res) {
  const list = await Activity.find(canSeeAll(req) ? {} : { isActive: true }).sort({ date: -1, createdAt: -1 }).lean();
  ok(res, await withImages(list));
}

export async function createActivity(req, res) {
  await assertImage(req.valid.body.image, { required: true });
  const doc = await Activity.create({ ...req.valid.body, updatedBy: req.admin._id });
  ok(res, (await withImages([doc.toObject()]))[0], { status: 201, message: 'Activity added.' });
}

export async function updateActivity(req, res) {
  assertId(req.params.id);
  const doc = await Activity.findById(req.params.id);
  if (!doc) throw ApiError.notFound('Activity not found.');
  if ('image' in req.valid.body) await assertImage(req.valid.body.image, { required: true });
  doc.set({ ...req.valid.body, updatedBy: req.admin._id });
  await doc.save();
  ok(res, (await withImages([doc.toObject()]))[0], { message: 'Activity updated.' });
}

export async function deleteActivity(req, res) {
  assertId(req.params.id);
  const doc = await Activity.findByIdAndDelete(req.params.id);
  if (!doc) throw ApiError.notFound('Activity not found.');
  ok(res, null, { message: 'Activity deleted. Its image stays in the Media Library.' });
}

/** Where a Media Library image is used by team members and activities (blocks deleting an image still in use). */
export async function teamMediaUsage(id) {
  const oid = new mongoose.Types.ObjectId(String(id));
  const [members, activities] = await Promise.all([
    TeamMember.find({ image: oid }).select('name').lean(),
    Activity.find({ image: oid }).select('title').lean(),
  ]);
  return [...members.map((m) => ({ page: 'Our Team – team member', title: m.name })), ...activities.map((a) => ({ page: 'Our Team – activities & events', title: a.title }))];
}
