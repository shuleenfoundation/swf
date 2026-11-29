import mongoose from 'mongoose';
import { CONTENT_KEYS } from '../config/constants.js';

// Key/value store for editable site content blocks (contact details, social links, hero text …).
// Each key's value shape is enforced by validators/contentValidators.js.
const websiteContentSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, enum: CONTENT_KEYS },
    value: { type: mongoose.Schema.Types.Mixed, required: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  },
  { timestamps: true, minimize: false, toJSON: { versionKey: false } }
);

export const WebsiteContent = mongoose.model('WebsiteContent', websiteContentSchema);
