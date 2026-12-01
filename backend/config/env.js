import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Load backend/.env first, then the project-root .env as a fallback.
dotenv.config({ path: path.resolve(__dirname, '../.env'), quiet: true });
dotenv.config({ path: path.resolve(__dirname, '../../.env'), quiet: true });

const toInt = (v, fallback) => {
  const n = Number.parseInt(v, 10);
  return Number.isFinite(n) ? n : fallback;
};
const toBool = (v, fallback = false) =>
  v === undefined || v === '' ? fallback : ['1', 'true', 'yes', 'on'].includes(String(v).toLowerCase());

const NODE_ENV = process.env.NODE_ENV || 'development';
const isProd = NODE_ENV === 'production';
const isTest = NODE_ENV === 'test';

export const env = {
  NODE_ENV,
  isProd,
  isTest,
  PORT: toInt(process.env.PORT, 5050),
  MONGODB_URI: process.env.MONGODB_URI || '',
  JWT_SECRET: process.env.JWT_SECRET || '',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '8h',
  COOKIE_NAME: 'swf_admin_token',
  COOKIE_SECURE: toBool(process.env.COOKIE_SECURE, isProd),
  CORS_ORIGINS: (process.env.CORS_ORIGINS || 'http://localhost:5173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  TRUST_PROXY: toInt(process.env.TRUST_PROXY, 0),
  SERVE_FRONTEND: toBool(process.env.SERVE_FRONTEND, false),
  FRONTEND_DIST: process.env.FRONTEND_DIST || path.resolve(__dirname, '../../frontend/dist'),
  // Media library uploads. Use a persistent disk path in production (e.g. a Render disk); default is backend/uploads.
  UPLOAD_DIR: process.env.UPLOAD_DIR || path.resolve(__dirname, '../uploads'),
  // Seed default website content into an empty database on start-up (insert-only; safe to leave on).
  SEED_ON_START: toBool(process.env.SEED_ON_START, true),
  RATE_LIMIT_WINDOW_MINUTES: toInt(process.env.RATE_LIMIT_WINDOW_MINUTES, 15),
  RATE_LIMIT_MAX: toInt(process.env.RATE_LIMIT_MAX, 1000),
  SUBMIT_RATE_LIMIT_MAX: toInt(process.env.SUBMIT_RATE_LIMIT_MAX, 10),
  LOGIN_RATE_LIMIT_MAX: toInt(process.env.LOGIN_RATE_LIMIT_MAX, 10),
  BCRYPT_ROUNDS: toInt(process.env.BCRYPT_ROUNDS, 12),
};

export function assertEnv() {
  const missing = [];
  if (!env.MONGODB_URI) missing.push('MONGODB_URI');
  if (!env.JWT_SECRET) missing.push('JWT_SECRET');
  if (missing.length) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}. See .env.example.`);
  }
  if (env.isProd && env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters in production.');
  }
}
