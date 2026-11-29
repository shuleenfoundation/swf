import mongoose from 'mongoose';
import { VOLUNTEER_INTERESTS, VOLUNTEER_AVAILABILITY, VOLUNTEER_STATUSES } from '../config/constants.js';
import { noteSchema, statusChangeSchema, submissionMeta, toJSONOptions } from './shared.js';

const volunteerSchema = new mongoose.Schema(
  {
    volunteerId: { type: String, required: true, unique: true },
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    mobile: { type: String, required: true, trim: true, maxlength: 20 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
    location: { type: String, required: true, trim: true, maxlength: 150 },
    areasOfInterest: {
      type: [{ type: String, enum: VOLUNTEER_INTERESTS }],
      validate: (v) => Array.isArray(v) && v.length > 0,
    },
    skills: { type: String, trim: true, maxlength: 500, default: '' },
    availability: { type: String, required: true, enum: VOLUNTEER_AVAILABILITY },
    message: { type: String, trim: true, maxlength: 2000, default: '' },
    consent: { type: Boolean, required: true, validate: (v) => v === true },
    consentAt: { type: Date, required: true },
    status: { type: String, enum: VOLUNTEER_STATUSES, default: 'New' },
    notes: [noteSchema],
    statusHistory: [statusChangeSchema],
    ...submissionMeta,
  },
  { timestamps: true, toJSON: toJSONOptions }
);

volunteerSchema.index({ createdAt: -1 });
volunteerSchema.index({ status: 1, createdAt: -1 });
volunteerSchema.index({ email: 1 });

export const Volunteer = mongoose.model('Volunteer', volunteerSchema);
