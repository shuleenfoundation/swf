import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { submitLimiter } from '../middleware/rateLimiters.js';
import { SUBMISSION_ROLES } from '../config/constants.js';
import { makeSubmissionController } from '../controllers/submissionController.js';
import { enquiryService, volunteerService, donationService, donationPaymentService } from '../services/submissions.js';
import * as dv from '../validators/donationValidators.js';
import { publicSettings } from '../controllers/donationSettingsController.js';
import * as v from '../validators/submissionValidators.js';

function build({ service, createSchema, updateSchema, listSchema, controllerOpts, allowDelete = true }) {
  const c = makeSubmissionController(service, controllerOpts);
  const r = Router();
  const staff = [requireAuth, requireRole(SUBMISSION_ROLES)];

  r.post('/', submitLimiter, validate(createSchema), c.create);
  r.get('/', staff, validate(listSchema, 'query'), c.list);
  r.get('/export', staff, validate(listSchema, 'query'), c.exportCsv);
  r.get('/:id', staff, c.get);
  r.patch('/:id', staff, validate(updateSchema), c.update);
  if (allowDelete) r.delete('/:id', staff, c.remove);
  return r;
}

export const enquiryRoutes = build({
  service: enquiryService,
  createSchema: v.createEnquirySchema,
  updateSchema: v.updateEnquirySchema,
  listSchema: v.enquiryListSchema,
  controllerOpts: {
    idField: 'enquiryId',
    csvName: 'enquiries',
    successMessage: 'Thank you. Your enquiry has been received. Our team will review it and contact you using the details provided.',
    csvColumns: [
      { label: 'Full Name', value: 'fullName' },
      { label: 'Mobile', value: 'mobile' },
      { label: 'Email', value: 'email' },
      { label: 'City / District', value: 'city' },
      { label: 'State', value: 'state' },
      { label: 'Enquiry Type', value: 'enquiryType' },
      { label: 'Subject', value: 'subject' },
      { label: 'Message', value: 'message' },
      { label: 'Preferred Contact', value: 'preferredContact' },
    ],
  },
});

export const volunteerRoutes = build({
  service: volunteerService,
  createSchema: v.createVolunteerSchema,
  updateSchema: v.updateVolunteerSchema,
  listSchema: v.volunteerListSchema,
  controllerOpts: {
    idField: 'volunteerId',
    csvName: 'volunteers',
    successMessage: 'Thank you for offering your time. Your volunteer registration has been received and our team will contact you.',
    csvColumns: [
      { label: 'Full Name', value: 'fullName' },
      { label: 'Mobile', value: 'mobile' },
      { label: 'Email', value: 'email' },
      { label: 'Location', value: 'location' },
      { label: 'Areas of Interest', value: 'areasOfInterest' },
      { label: 'Skills', value: 'skills' },
      { label: 'Availability', value: 'availability' },
      { label: 'Message', value: 'message' },
    ],
  },
});

export const donationRoutes = build({
  service: donationService,
  createSchema: v.createDonationSchema,
  updateSchema: v.updateDonationSchema,
  listSchema: v.donationListSchema,
  controllerOpts: {
    idField: 'donationId',
    csvName: 'donation-enquiries',
    successMessage:
      'Thank you for your interest in supporting our work. Your enquiry has been received and our team will contact you with the relevant details. No payment has been collected.',
    csvColumns: [
      { label: 'Name', value: 'donorName' },
      { label: 'Organisation', value: 'organisation' },
      { label: 'Email', value: 'email' },
      { label: 'Phone', value: 'phone' },
      { label: 'Contribution Interest', value: 'contributionInterest' },
      { label: 'Programme Preference', value: 'programmePreference' },
      { label: 'Preferred Contact', value: 'preferredContact' },
      { label: 'Message', value: 'message' },
    ],
  },
});

const fmtDay = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');

// Financial records are never deleted from the admin panel: wrong submissions are marked "Rejected".
export const donationPaymentRoutes = build({
  service: donationPaymentService,
  createSchema: dv.createDonationPaymentSchema,
  updateSchema: dv.updateDonationPaymentSchema,
  listSchema: dv.donationPaymentListSchema,
  allowDelete: false,
  controllerOpts: {
    idField: 'donationReferenceId',
    csvName: 'donations',
    successMessage:
      'Thank you. Your donation details have been received and are awaiting verification. Our team will confirm once the payment has been matched with our account.',
    csvColumns: [
      { label: 'Donor Name', value: 'donorName' },
      { label: 'Mobile', value: 'mobile' },
      { label: 'Email', value: 'email' },
      { label: 'City', value: 'city' },
      { label: 'State', value: 'state' },
      { label: 'Amount (INR)', value: 'amount' },
      { label: 'Payment Method', value: 'paymentMethod' },
      { label: 'UTR / Reference', value: 'transactionReference' },
      { label: 'Payment Date', value: (r) => fmtDay(r.paymentDate) },
      { label: 'Message', value: 'message' },
      { label: 'Verified By', value: 'verifiedByName' },
      { label: 'Verified At (UTC)', value: (r) => (r.verifiedAt ? new Date(r.verifiedAt).toISOString().replace('T', ' ').slice(0, 19) : '') },
    ],
  },
});

export const donationSettingsPublicRoutes = Router().get('/', publicSettings);
