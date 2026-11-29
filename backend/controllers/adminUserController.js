import { Admin } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { ok } from '../utils/respond.js';

export async function listAdmins(_req, res) {
  ok(res, await Admin.find().sort({ createdAt: 1 }));
}

export async function createAdmin(req, res) {
  const { email } = req.valid.body;
  if (await Admin.exists({ email })) throw ApiError.conflict('An administrator with this email already exists.');
  const admin = await Admin.create(req.valid.body);
  ok(res, admin, { status: 201, message: 'Administrator created.' });
}

export async function updateAdmin(req, res) {
  const admin = await Admin.findById(req.params.id).select('+tokenVersion');
  if (!admin) throw ApiError.notFound('Administrator not found.');
  const isSelf = String(admin._id) === String(req.admin._id);
  const { name, role, isActive } = req.valid.body;
  if (isSelf && (role && role !== admin.role || isActive === false)) {
    throw ApiError.badRequest('You cannot change your own role or deactivate your own account.');
  }
  if (name) admin.name = name;
  if (role) admin.role = role;
  if (typeof isActive === 'boolean') {
    admin.isActive = isActive;
    if (!isActive) admin.tokenVersion = (admin.tokenVersion || 0) + 1;
  }
  await admin.save();
  ok(res, admin, { message: 'Administrator updated.' });
}

export async function deleteAdmin(req, res) {
  if (String(req.params.id) === String(req.admin._id)) throw ApiError.badRequest('You cannot delete your own account.');
  const admin = await Admin.findById(req.params.id);
  if (!admin) throw ApiError.notFound('Administrator not found.');
  if (admin.role === 'superadmin' && (await Admin.countDocuments({ role: 'superadmin', isActive: true })) <= 1) {
    throw ApiError.badRequest('At least one active super administrator must remain.');
  }
  await admin.deleteOne();
  ok(res, null, { message: 'Administrator deleted.' });
}
