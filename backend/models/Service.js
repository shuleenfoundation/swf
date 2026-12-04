import mongoose from 'mongoose';
import { SERVICE_CATEGORY_KEYS } from '../config/constants.js';

// Optional extra content for a service's detail page (heading, introduction, initiatives, ways to help, closing
// message). Services without it show the standard summary + activities page.
const detailsSchema = new mongoose.Schema(
  {
    heading: { type: String, trim: true, maxlength: 160, default: '' },
    intro: { type: [{ type: String, trim: true, maxlength: 1200 }], default: [] },
    initiativesTitle: { type: String, trim: true, maxlength: 120, default: '' },
    initiatives: {
      type: [new mongoose.Schema({ icon: { type: String, trim: true, maxlength: 40, default: '' }, title: { type: String, trim: true, maxlength: 120 }, text: { type: String, trim: true, maxlength: 600, default: '' } }, { _id: false })],
      default: [],
    },
    helpTitle: { type: String, trim: true, maxlength: 120, default: '' },
    help: { type: [{ type: String, trim: true, maxlength: 300 }], default: [] },
    closingTitle: { type: String, trim: true, maxlength: 160, default: '' },
    closingText: { type: String, trim: true, maxlength: 600, default: '' },
    tagline: { type: String, trim: true, maxlength: 120, default: '' },
  },
  { _id: false }
);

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
    details: { type: detailsSchema, default: undefined },
  },
  { timestamps: true, toJSON: { versionKey: false } }
);

serviceSchema.index({ category: 1, order: 1 });

export const Service = mongoose.model('Service', serviceSchema);
