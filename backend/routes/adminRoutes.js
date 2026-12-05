import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { SUBMISSION_ROLES, DONATION_SETTINGS_ROLES } from '../config/constants.js';
import { donationSettingsSchema } from '../validators/donationValidators.js';
import * as donationSettings from '../controllers/donationSettingsController.js';
import { createAdminSchema, updateAdminSchema } from '../validators/adminValidators.js';
import { getDashboard } from '../controllers/dashboardController.js';
import * as users from '../controllers/adminUserController.js';
import * as constants from '../config/constants.js';
import { ok } from '../utils/respond.js';

const r = Router();
r.use(requireAuth);

r.get('/dashboard', requireRole(SUBMISSION_ROLES), getDashboard);

// Enumerations used to build admin filters/forms (keeps UI in sync with the backend).
r.get('/meta', (_req, res) =>
  ok(res, {
    roles: constants.ROLES,
    enquiryTypes: constants.ENQUIRY_TYPES,
    enquiryStatuses: constants.ENQUIRY_STATUSES,
    contactMethods: constants.CONTACT_METHODS,
    volunteerInterests: constants.VOLUNTEER_INTERESTS,
    volunteerAvailability: constants.VOLUNTEER_AVAILABILITY,
    volunteerStatuses: constants.VOLUNTEER_STATUSES,
    contributionInterests: constants.CONTRIBUTION_INTERESTS,
    programmePreferences: constants.PROGRAMME_PREFERENCES,
    donationStatuses: constants.DONATION_STATUSES,
    serviceCategories: constants.SERVICE_CATEGORIES,
    imagePages: constants.IMAGE_PAGES,
    imageSections: constants.IMAGE_SECTIONS,
    serviceImageRatio: constants.SERVICE_IMAGE_RATIO,
    cmsPages: constants.ADMIN_CMS_PAGES,
    builtinSections: Object.fromEntries(constants.ADMIN_CMS_PAGE_KEYS.map((k) => [k, constants.BUILTIN_SECTIONS[k]])),
    sectionLayouts: constants.SECTION_LAYOUTS,
    mediaMaxBytes: constants.MEDIA_MAX_BYTES,
    paymentMethods: constants.PAYMENT_METHODS,
    paymentStatuses: constants.PAYMENT_STATUSES,
    bankAccountTypes: constants.BANK_ACCOUNT_TYPES,
  })
);

r.get('/donation-settings', requireRole(DONATION_SETTINGS_ROLES), donationSettings.adminSettings);
r.put('/donation-settings', requireRole(DONATION_SETTINGS_ROLES), validate(donationSettingsSchema), donationSettings.updateSettings);

r.get('/users', requireRole('superadmin'), users.listAdmins);
r.post('/users', requireRole('superadmin'), validate(createAdminSchema), users.createAdmin);
r.patch('/users/:id', requireRole('superadmin'), validate(updateAdminSchema), users.updateAdmin);
r.delete('/users/:id', requireRole('superadmin'), users.deleteAdmin);

export default r;
