import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { requireAuth, requireRole, optionalAuth } from '../middleware/auth.js';
import { CONTENT_ROLES, SUBMISSION_ROLES } from '../config/constants.js';
import { serviceSchema, serviceUpdateSchema, faqSchema, faqUpdateSchema, siteImageSchema, siteImageUpdateSchema, teamMemberSchema, teamMemberUpdateSchema, activitySchema, activityUpdateSchema } from '../validators/adminValidators.js';
import * as services from '../controllers/serviceController.js';
import * as faqs from '../controllers/faqController.js';
import * as content from '../controllers/contentController.js';
import * as images from '../controllers/siteImageController.js';
import * as team from '../controllers/teamController.js';

const editors = [requireAuth, requireRole(CONTENT_ROLES)];

export const serviceRoutes = Router()
  .get('/', optionalAuth, services.listServices)
  .get('/:id', optionalAuth, services.getService)
  .post('/', editors, validate(serviceSchema), services.createService)
  .patch('/:id', editors, validate(serviceUpdateSchema), services.updateService)
  .delete('/:id', editors, services.deleteService);

export const faqRoutes = Router()
  .get('/', optionalAuth, faqs.listFaqs)
  .post('/', editors, validate(faqSchema), faqs.createFaq)
  .patch('/:id', editors, validate(faqUpdateSchema), faqs.updateFaq)
  .delete('/:id', editors, faqs.deleteFaq);

// Our Team page (public lists; editors manage)
export const teamRoutes = Router()
  .get('/', optionalAuth, team.listTeam)
  .post('/', editors, validate(teamMemberSchema), team.createTeamMember)
  .patch('/:id', editors, validate(teamMemberUpdateSchema), team.updateTeamMember)
  .delete('/:id', editors, team.deleteTeamMember);

export const activityRoutes = Router()
  .get('/', optionalAuth, team.listActivities)
  .post('/', editors, validate(activitySchema), team.createActivity)
  .patch('/:id', editors, validate(activityUpdateSchema), team.updateActivity)
  .delete('/:id', editors, team.deleteActivity);

export const contentRoutes = Router()
  .get('/', content.getAllContent)
  .get('/:key', content.getContent)
  .put('/:key', editors, content.updateContent);

export const imageRoutes = Router()
  .get('/', optionalAuth, images.listImages)
  .post('/', editors, validate(siteImageSchema), images.createImage)
  .patch('/:id', editors, validate(siteImageUpdateSchema), images.updateImage)
  // Removing an image record is limited to administrators; editors can unpublish instead.
  .delete('/:id', requireAuth, requireRole(SUBMISSION_ROLES), images.deleteImage);
