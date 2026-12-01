import mongoose from 'mongoose';
import { CMS_PAGE_KEYS, SECTION_LAYOUT_KEYS } from '../config/constants.js';

const { ObjectId } = mongoose.Schema.Types;
const link = new mongoose.Schema({ text: { type: String, trim: true, maxlength: 60 }, url: { type: String, trim: true, maxlength: 500 } }, { _id: false });
const item = new mongoose.Schema(
  {
    title: { type: String, trim: true, maxlength: 120, default: '' }, // card title / name / statistic label / milestone
    subtitle: { type: String, trim: true, maxlength: 120, default: '' }, // designation / role / year
    text: { type: String, trim: true, maxlength: 1200, default: '' },
    value: { type: String, trim: true, maxlength: 30, default: '' }, // statistic value, e.g. "500+"
    image: { type: ObjectId, ref: 'SiteImage', default: null },
    link: { type: link, default: null },
  },
  { _id: false }
);

// Everything a visitor sees in one section. Text is plain text (no HTML); paragraphs are separated by blank lines.
const content = new mongoose.Schema(
  {
    layout: { type: String, enum: SECTION_LAYOUT_KEYS, required: true },
    title: { type: String, trim: true, maxlength: 160, default: '' },
    subtitle: { type: String, trim: true, maxlength: 160, default: '' },
    description: { type: String, trim: true, maxlength: 4000, default: '' },
    images: { type: [{ type: ObjectId, ref: 'SiteImage' }], default: [] },
    imagePosition: { type: String, enum: ['left', 'right'], default: 'right' },
    items: { type: [item], default: [] },
    buttons: { type: [link], default: [] },
    videoUrl: { type: String, trim: true, maxlength: 300, default: '' },
    backgroundColor: { type: String, trim: true, default: '' }, // '' = page default
    textColor: { type: String, trim: true, default: '' },
    backgroundImage: { type: ObjectId, ref: 'SiteImage', default: null },
  },
  { _id: false }
);

// A page section. Two kinds share this collection:
//  • custom sections (key = null) built in the admin page builder – `draft` / `published` content;
//  • built-in sections (key = e.g. "hero", seeded on first start) – the site's own designs whose text is stored in
//    `fieldsDraft` / `fieldsPublished` (shape per BUILTIN_SECTIONS in config/constants.js).
// What admins edit is the draft; visitors see the published copy. Placement on the page is stored in PageLayout.
const pageSectionSchema = new mongoose.Schema(
  {
    page: { type: String, enum: CMS_PAGE_KEYS, required: true, index: true },
    key: { type: String, trim: true, default: null, match: /^[a-z-]{2,40}$/ },
    draft: { type: content, required() { return !this.key; } },
    published: { type: content, default: null },
    fieldsDraft: { type: mongoose.Schema.Types.Mixed, default: undefined },
    fieldsPublished: { type: mongoose.Schema.Types.Mixed, default: undefined },
    publishedAt: { type: Date, default: null },
    updatedBy: { type: ObjectId, ref: 'Admin' },
  },
  { timestamps: true, toJSON: { versionKey: false }, minimize: false }
);

// One document per built-in section of a page (stable identity; makes concurrent seeding duplicate-proof).
pageSectionSchema.index({ page: 1, key: 1 }, { unique: true, partialFilterExpression: { key: { $type: 'string' } } });

export const PageSection = mongoose.model('PageSection', pageSectionSchema);
