import mongoose from 'mongoose';
import { IMAGE_SLOT_KEYS } from '../config/constants.js';

// A website photo. Only the image URL and descriptive metadata are stored – never image data.
const siteImageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true, maxlength: 500, match: /^https:\/\// },
    driveFileId: { type: String, trim: true, default: null, match: /^[A-Za-z0-9_-]{20,}$/ },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    alt: { type: String, required: true, trim: true, maxlength: 250 },
    description: { type: String, trim: true, maxlength: 600, default: '' },
    // Photo position on the website; null keeps the image in the library without displaying it.
    slot: { type: String, enum: [...IMAGE_SLOT_KEYS, null], default: null },
    // CSS object-position used when the photo is cropped to the frame, e.g. "50% 60%".
    position: { type: String, trim: true, default: '50% 50%', match: /^\d{1,3}% \d{1,3}%$/ },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  },
  { timestamps: true, toJSON: { versionKey: false } }
);

// No duplicate image records: the same URL / Drive file can only be added once.
siteImageSchema.index({ url: 1 }, { unique: true });
siteImageSchema.index({ driveFileId: 1 }, { unique: true, partialFilterExpression: { driveFileId: { $type: 'string' } } });
// At most one published image per website slot.
siteImageSchema.index({ slot: 1 }, { unique: true, partialFilterExpression: { isActive: true, slot: { $type: 'string' } } });

export const SiteImage = mongoose.model('SiteImage', siteImageSchema);
