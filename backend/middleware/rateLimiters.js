import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

const handler = (_req, res, _next, options) =>
  res.status(options.statusCode).json({
    success: false,
    error: { code: 'RATE_LIMITED', message: options.message },
  });

const windowMs = env.RATE_LIMIT_WINDOW_MINUTES * 60 * 1000;

export const apiLimiter = rateLimit({
  windowMs,
  limit: env.RATE_LIMIT_MAX,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: 'Too many requests. Please try again in a few minutes.',
  handler,
});

export const submitLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: env.SUBMIT_RATE_LIMIT_MAX,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: 'You have submitted several forms recently. Please try again later or contact us directly.',
  handler,
});

export const loginLimiter = rateLimit({
  windowMs,
  limit: env.LOGIN_RATE_LIMIT_MAX,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: 'Too many sign-in attempts. Please wait a few minutes and try again.',
  handler,
});
