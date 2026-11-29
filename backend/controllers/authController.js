import { Admin } from '../models/index.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { ok } from '../utils/respond.js';
import { signToken, cookieOptions } from '../middleware/auth.js';

const INVALID = 'Invalid email or password.';

export async function login(req, res) {
  const { email, password } = req.valid.body;
  const admin = await Admin.findOne({ email }).select('+password +tokenVersion +failedLoginAttempts +lockUntil');

  if (!admin || !admin.isActive) {
    // Equalise timing a little so unknown emails are not obviously faster.
    await new Promise((r) => setTimeout(r, 150));
    throw ApiError.unauthorized(INVALID);
  }
  if (admin.isLocked()) {
    throw new ApiError(423, 'This account is temporarily locked after repeated failed sign-in attempts. Please try again later.');
  }
  if (!(await admin.comparePassword(password))) {
    await admin.registerFailedLogin();
    throw ApiError.unauthorized(INVALID);
  }

  admin.failedLoginAttempts = 0;
  admin.lockUntil = undefined;
  admin.lastLoginAt = new Date();
  await admin.save({ validateBeforeSave: false });

  res.cookie(env.COOKIE_NAME, signToken(admin), cookieOptions());
  ok(res, { admin: admin.toJSON() }, { message: 'Signed in successfully.' });
}

export async function logout(req, res) {
  // Invalidate every token issued to this admin (server-side logout), then clear the cookie.
  if (req.admin) await Admin.updateOne({ _id: req.admin._id }, { $inc: { tokenVersion: 1 } });
  res.clearCookie(env.COOKIE_NAME, cookieOptions());
  ok(res, null, { message: 'Signed out successfully.' });
}

export async function me(req, res) {
  ok(res, { admin: req.admin.toJSON() });
}

/** Non-throwing session probe for the admin UI: 200 with admin or null. */
export async function session(req, res) {
  ok(res, { admin: req.admin ? req.admin.toJSON() : null });
}

export async function updateProfile(req, res) {
  req.admin.name = req.valid.body.name;
  await req.admin.save();
  ok(res, { admin: req.admin.toJSON() }, { message: 'Profile updated.' });
}

export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.valid.body;
  const admin = await Admin.findById(req.admin._id).select('+password +tokenVersion');
  if (!(await admin.comparePassword(currentPassword))) {
    throw ApiError.badRequest('Current password is incorrect.', [{ field: 'currentPassword', message: 'Current password is incorrect.' }]);
  }
  if (currentPassword === newPassword) {
    throw ApiError.badRequest('New password must be different.', [{ field: 'newPassword', message: 'New password must be different from the current one.' }]);
  }
  admin.password = newPassword;
  admin.tokenVersion = (admin.tokenVersion || 0) + 1; // sign out other sessions
  await admin.save();
  res.cookie(env.COOKIE_NAME, signToken(admin), cookieOptions());
  ok(res, null, { message: 'Password changed. Other sessions have been signed out.' });
}
