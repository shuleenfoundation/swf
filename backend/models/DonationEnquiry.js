import mongoose from 'mongoose';
import { CONTRIBUTION_INTERESTS, PROGRAMME_PREFERENCES, DONATION_STATUSES, CONTACT_METHODS } from '../config/constants.js';
import { noteSchema, statusChangeSchema, submissionMeta, toJSONOptions } from './shared.js';

// NOTE: this records an *expression of interest* only. No payment is processed or implied.
const donationSchema = new mongoose.Schema(
  {
    donationId: { type: String, required: true, unique: true },
    donorName: { type: String, required: true, trim: true, maxlength: 100 },
    organisation: { type: String, trim: true, maxlength: 150, default: '' },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
    phone: { type: String, required: true, trim: true, maxlength: 20 },
    contributionInterest: { type: String, required: true, enum: CONTRIBUTION_INTERESTS },
    programmePreference: { type: String, required: true, enum: PROGRAMME_PREFERENCES },
    preferredContact: { type: String, enum: CONTACT_METHODS, default: 'Email' },
    message: { type: String, trim: true, maxlength: 2000, default: '' },
    consent: { type: Boolean, required: true, validate: (v) => v === true },
    consentAt: { type: Date, required: true },
    status: { type: String, enum: DONATION_STATUSES, default: 'New' },
    notes: [noteSchema],
    statusHistory: [statusChangeSchema],
    ...submissionMeta,
  },
  { timestamps: true, toJSON: toJSONOptions }
);

donationSchema.index({ createdAt: -1 });
donationSchema.index({ status: 1, createdAt: -1 });
donationSchema.index({ email: 1 });

export const DonationEnquiry = mongoose.model('DonationEnquiry', donationSchema);
