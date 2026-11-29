import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { Admin } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';

export function signToken(admin) {
  return jwt.sign({ sub: String(admin._id), role: admin.role, tv: admin.tokenVersion || 0 }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
    issuer: 'swf-api',
    audience: 'swf-admin',
  });
}

export const cookieOptions = () => ({
  httpOnly: true,
  secure: env.COOKIE_SECURE,
  sameSite: 'strict',
  path: '/api',
});

function readToken(req) {
  const fromCookie = req.cookies?.[env.COOKIE_NAME];
  if (fromCookie) return fromCookie;
  const header = req.get('authorization') || '';
  return header.startsWith('Bearer ') ? header.slice(7) : null;
}

async function resolveAdmin(token) {
  let payload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET, { issuer: 'swf-api', audience: 'swf-admin' });
  } catch {
    return null;
  }
  const admin = await Admin.findById(payload.sub).select('+tokenVersion');
  if (!admin || !admin.isActive || (admin.tokenVersion || 0) !== payload.tv) return null;
  return admin;
}

export async function requireAuth(req, _res, next) {
  const token = readToken(req);
  if (!token) return next(ApiError.unauthorized());
  const admin = await resolveAdmin(token);
  if (!admin) return next(ApiError.unauthorized('Your session has expired. Please sign in again.'));
  req.admin = admin;
  next();
}

/** Attaches req.admin when a valid token is present, but never blocks the request. */
export async function optionalAuth(req, _res, next) {
  const token = readToken(req);
  if (token) req.admin = (await resolveAdmin(token)) || undefined;
  next();
}

export const requireRole = (...roles) => (req, _res, next) => {
  if (!req.admin) return next(ApiError.unauthorized());
  if (!roles.flat().includes(req.admin.role)) return next(ApiError.forbidden());
  next();
};
