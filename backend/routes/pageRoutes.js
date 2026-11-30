import express, { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { CONTENT_ROLES, SUBMISSION_ROLES, MEDIA_MIME_TYPES, MEDIA_MAX_BYTES } from '../config/constants.js';
import { createSectionSchema, updateSectionSchema, layoutSchema } from '../validators/pageValidators.js';
import * as pages from '../controllers/pageController.js';
import * as media from '../controllers/mediaController.js';
import { ApiError } from '../utils/ApiError.js';

/** Public: published page structure (built-in section order/visibility + custom sections). */
export const publicPageRoutes = Router().get('/:page', pages.publicPage);

// Raw image body for uploads (one file per request); the real type is verified from the file's bytes.
const rawImage = express.raw({ type: [...Object.keys(MEDIA_MIME_TYPES), 'image/jpg'], limit: MEDIA_MAX_BYTES });
const uploadErrors = (err, _req, _res, next) => next(err?.type === 'entity.too.large' ? new ApiError(413, 'Images must be 5 MB or smaller.') : err);

/** Admin page builder and media uploads – signed-in content roles only; deleting sections needs admin rights. */
export const cmsRoutes = Router()
  .use(requireAuth, requireRole(CONTENT_ROLES))
  .get('/pages', pages.adminListPages)
  .get('/pages/:page', pages.adminGetPage)
  .get('/pages/:page/preview', pages.previewPage)
  .put('/pages/:page/layout', validate(layoutSchema), pages.saveLayout)
  .post('/pages/:page/publish', pages.publishPage)
  .patch('/pages/:page/builtins/:key', pages.updateBuiltin)
  .post('/sections', validate(createSectionSchema), pages.createSection)
  .patch('/sections/:id', validate(updateSectionSchema), pages.updateSection)
  .delete('/sections/:id', requireRole(SUBMISSION_ROLES), pages.deleteSection)
  .post('/media/upload', rawImage, media.uploadMedia)
  .put('/media/:id/file', rawImage, media.replaceMediaFile)
  .use(uploadErrors);
