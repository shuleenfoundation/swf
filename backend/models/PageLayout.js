import mongoose from 'mongoose';
import { CMS_PAGE_KEYS } from '../config/constants.js';

// One entry per section on the page, in display order: either a built-in section (key) or a custom PageSection.
const entry = new mongoose.Schema(
  {
    kind: { type: String, enum: ['builtin', 'section'], required: true },
    key: { type: String, trim: true, maxlength: 40, default: null },
    section: { type: mongoose.Schema.Types.ObjectId, ref: 'PageSection', default: null },
    visible: { type: Boolean, default: true },
  },
  { _id: false }
);

// Order and visibility of a page's sections. `draft` is edited in the admin; `published` is what visitors see
// (null = never published, so the page shows its built-in sections in their default order).
const pageLayoutSchema = new mongoose.Schema(
  {
    page: { type: String, enum: CMS_PAGE_KEYS, required: true, unique: true },
    draft: { type: [entry], default: [] },
    published: { type: [entry], default: null },
    publishedAt: { type: Date, default: null },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  },
  { timestamps: true, toJSON: { versionKey: false } }
);

export const PageLayout = mongoose.model('PageLayout', pageLayoutSchema);
