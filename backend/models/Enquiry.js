import mongoose from 'mongoose';
import { ENQUIRY_TYPES, ENQUIRY_STATUSES, CONTACT_METHODS } from '../config/constants.js';
import { noteSchema, statusChangeSchema, submissionMeta, toJSONOptions } from './shared.js';

const enquirySchema = new mongoose.Schema(
  {
    enquiryId: { type: String, required: true, unique: true },
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    mobile: { type: String, required: true, trim: true, maxlength: 20 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
    city: { type: String, required: true, trim: true, maxlength: 100 },
    state: { type: String, required: true, trim: true, maxlength: 100 },
    enquiryType: { type: String, required: true, enum: ENQUIRY_TYPES },
    subject: { type: String, required: true, trim: true, maxlength: 150 },
    message: { type: String, required: true, trim: true, maxlength: 3000 },
    preferredContact: { type: String, required: true, enum: CONTACT_METHODS },
    consent: { type: Boolean, required: true, validate: (v) => v === true },
    consentAt: { type: Date, required: true },
    status: { type: String, enum: ENQUIRY_STATUSES, default: 'New' },
    notes: [noteSchema],
    statusHistory: [statusChangeSchema],
    ...submissionMeta,
  },
  { timestamps: true, toJSON: toJSONOptions }
);

enquirySchema.index({ createdAt: -1 });
enquirySchema.index({ status: 1, createdAt: -1 });
enquirySchema.index({ enquiryType: 1, createdAt: -1 });
enquirySchema.index({ email: 1 });
enquirySchema.index({ mobile: 1 });

export const Enquiry = mongoose.model('Enquiry', enquirySchema);
