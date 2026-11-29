import mongoose from 'mongoose';
import { SERVICE_CATEGORY_KEYS } from '../config/constants.js';

const serviceSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, match: /^[a-z0-9-]+$/ },
    category: { type: String, required: true, enum: SERVICE_CATEGORY_KEYS },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    summary: { type: String, required: true, trim: true, maxlength: 600 },
    activities: { type: [{ type: String, trim: true, maxlength: 300 }], default: [] },
    icon: { type: String, trim: true, maxlength: 40, default: 'heart-handshake' },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, toJSON: { versionKey: false } }
);

serviceSchema.index({ category: 1, order: 1 });

export const Service = mongoose.model('Service', serviceSchema);
