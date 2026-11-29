import { z } from 'zod';
import {
  ENQUIRY_TYPES, CONTACT_METHODS, ENQUIRY_STATUSES,
  VOLUNTEER_INTERESTS, VOLUNTEER_AVAILABILITY, VOLUNTEER_STATUSES,
  CONTRIBUTION_INTERESTS, PROGRAMME_PREFERENCES, DONATION_STATUSES,
} from '../config/constants.js';
import { text, optionalText, personName, email, phone, consent, honeypot, listQuery } from './common.js';

const pick = (values, label) => z.enum(values, { error: `Please select a valid ${label}.` });

export const createEnquirySchema = z.object({
  fullName: personName,
  mobile: phone,
  email,
  city: text(2, 100, 'City / District'),
  state: text(2, 100, 'State'),
  enquiryType: pick(ENQUIRY_TYPES, 'enquiry type'),
  subject: text(3, 150, 'Subject'),
  message: text(10, 3000, 'Message'),
  preferredContact: pick(CONTACT_METHODS, 'preferred contact method'),
  consent,
  website: honeypot,
});

export const createVolunteerSchema = z.object({
  fullName: personName,
  mobile: phone,
  email,
  location: text(2, 150, 'Location'),
  areasOfInterest: z
    .array(pick(VOLUNTEER_INTERESTS, 'area of interest'), { error: 'Please choose at least one area of interest.' })
    .min(1, { error: 'Please choose at least one area of interest.' })
    .max(VOLUNTEER_INTERESTS.length)
    .transform((a) => [...new Set(a)]),
  skills: optionalText(500, 'Skills'),
  availability: pick(VOLUNTEER_AVAILABILITY, 'availability'),
  message: optionalText(2000, 'Message'),
  consent,
  website: honeypot,
});

export const createDonationSchema = z.object({
  donorName: personName,
  organisation: optionalText(150, 'Organisation'),
  email,
  phone,
  contributionInterest: pick(CONTRIBUTION_INTERESTS, 'contribution interest'),
  programmePreference: pick(PROGRAMME_PREFERENCES, 'programme preference'),
  preferredContact: pick(CONTACT_METHODS, 'preferred contact method').default('Email'),
  message: optionalText(2000, 'Message'),
  consent,
  website: honeypot,
});

const updateSchema = (statuses) =>
  z
    .object({
      status: z.enum(statuses).optional(),
      note: optionalText(2000, 'Note').optional(),
    })
    .refine((d) => d.status || (d.note && d.note.length > 0), { error: 'Provide a status or a note to update.' });

export const updateEnquirySchema = updateSchema(ENQUIRY_STATUSES);
export const updateVolunteerSchema = updateSchema(VOLUNTEER_STATUSES);
export const updateDonationSchema = updateSchema(DONATION_STATUSES);

export const enquiryListSchema = listQuery(ENQUIRY_STATUSES, { enquiryType: z.enum(ENQUIRY_TYPES).optional() });
export const volunteerListSchema = listQuery(VOLUNTEER_STATUSES, {
  interest: z.enum(VOLUNTEER_INTERESTS).optional(),
  availability: z.enum(VOLUNTEER_AVAILABILITY).optional(),
});
export const donationListSchema = listQuery(DONATION_STATUSES, {
  contributionInterest: z.enum(CONTRIBUTION_INTERESTS).optional(),
  programmePreference: z.enum(PROGRAMME_PREFERENCES).optional(),
});
