import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import mongoose from 'mongoose';
import { env } from './config/env.js';
import { apiLimiter } from './middleware/rateLimiters.js';
import { sanitizeRequest } from './middleware/sanitize.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { enquiryRoutes, volunteerRoutes, donationRoutes, donationPaymentRoutes, donationSettingsPublicRoutes } from './routes/submissionRoutes.js';
import { serviceRoutes, faqRoutes, contentRoutes, imageRoutes, teamRoutes, activityRoutes } from './routes/contentRoutes.js';
import { publicPageRoutes, cmsRoutes } from './routes/pageRoutes.js';
import { ok } from './utils/respond.js';
import * as constants from './config/constants.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', env.TRUST_PROXY);
  app.set('query parser', 'simple'); // no nested objects from query strings

  app.use(
    helmet({
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          'img-src': ["'self'", 'data:', 'https:'],
          'frame-src': ["'self'", 'https://www.google.com', 'https://maps.google.com', 'https://www.youtube-nocookie.com', 'https://player.vimeo.com'],
          'connect-src': ["'self'"],
          'font-src': ["'self'", 'data:'],
          'style-src': ["'self'", "'unsafe-inline'"],
          // Only force HTTPS sub-resources when the site is actually served over HTTPS.
          'upgrade-insecure-requests': env.COOKIE_SECURE ? [] : null,
        },
      },
      strictTransportSecurity: env.COOKIE_SECURE ? { maxAge: 31536000, includeSubDomains: true } : false,
      crossOriginEmbedderPolicy: false,
    })
  );
  app.use(
    cors({
      origin: (origin, cb) => cb(null, !origin || env.CORS_ORIGINS.includes(origin)),
      credentials: true,
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
    })
  );
  app.use(compression());
  if (!env.isTest) app.use(morgan(env.isProd ? 'combined' : 'dev'));

  // Media-library uploads: static files with random names, cached, and outside the API rate limit.
  app.use(
    '/api/uploads',
    express.static(env.UPLOAD_DIR, {
      index: false, dotfiles: 'deny', fallthrough: true, immutable: true, maxAge: '365d',
      setHeaders: (res) => { res.setHeader('X-Content-Type-Options', 'nosniff'); res.setHeader('Content-Disposition', 'inline'); },
    })
  );

  app.use('/api', express.json({ limit: '50kb' }), cookieParser(), sanitizeRequest);
  app.use('/api', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });
  app.use('/api', apiLimiter);

  app.get('/api/health', (_req, res) =>
    ok(res, { status: 'ok', db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected', time: new Date().toISOString() })
  );

  // Public form options (enquiry types, volunteer interests …) so the UI never drifts from the API.
  app.get('/api/options', (_req, res) =>
    ok(res, {
      enquiryTypes: constants.ENQUIRY_TYPES,
      contactMethods: constants.CONTACT_METHODS,
      volunteerInterests: constants.VOLUNTEER_INTERESTS,
      volunteerAvailability: constants.VOLUNTEER_AVAILABILITY,
      contributionInterests: constants.CONTRIBUTION_INTERESTS,
      programmePreferences: constants.PROGRAMME_PREFERENCES,
      serviceCategories: constants.SERVICE_CATEGORIES,
    })
  );

  app.use('/api/auth', authRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/enquiries', enquiryRoutes);
  app.use('/api/volunteers', volunteerRoutes);
  app.use('/api/donations', donationRoutes);
  app.use('/api/donation-payments', donationPaymentRoutes);
  app.use('/api/donation-settings', donationSettingsPublicRoutes);
  app.use('/api/services', serviceRoutes);
  app.use('/api/faqs', faqRoutes);
  app.use('/api/team', teamRoutes);
  app.use('/api/activities', activityRoutes);
  app.use('/api/content', contentRoutes);
  app.use('/api/images', imageRoutes);
  app.use('/api/pages', publicPageRoutes);
  app.use('/api/cms', cmsRoutes);
  app.use('/api', notFound);

  // Optional: serve the built React app from the same origin (single-server deployment).
  if (env.SERVE_FRONTEND && fs.existsSync(env.FRONTEND_DIST)) {
    const dist = env.FRONTEND_DIST;
    app.use(express.static(dist, { index: false, maxAge: '7d', setHeaders: (res, p) => {
      if (p.endsWith('.html')) res.setHeader('Cache-Control', 'no-cache');
    } }));
    // SPA fallback for page routes only; missing files (paths with an extension) stay 404.
    app.get(/^(?!\/api\/)[^.]*$/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
  }

  app.use(errorHandler);
  return app;
}
