import mongoose from 'mongoose';
import { IMAGE_PAGE_KEYS } from '../config/constants.js';

// A website photo hosted on Google Drive. Only the image URL and descriptive metadata are stored –
// never image files, binary or base64 data.
const siteImageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true, maxlength: 500, match: /^https:\/\/drive\.google\.com\/thumbnail\?id=[A-Za-z0-9_-]{20,}&sz=w\d{2,4}$/ },
    driveFileId: { type: String, required: true, trim: true, match: /^[A-Za-z0-9_-]{20,}$/ },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    alt: { type: String, required: true, trim: true, maxlength: 250 },
    description: { type: String, trim: true, maxlength: 600, default: '' },
    // Where the photo appears. Both null = kept in the library without being displayed.
    page: { type: String, enum: [...IMAGE_PAGE_KEYS, null], default: null },
    section: { type: String, trim: true, default: null, match: /^[a-z0-9-]{2,80}$/ },
    // CSS object-position used when the photo is cropped to its frame, e.g. "50% 60%".
    position: { type: String, trim: true, default: '50% 50%', match: /^\d{1,3}% \d{1,3}%$/ },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  },
  { timestamps: true, toJSON: { versionKey: false } }
);

// No duplicate image records: each Drive file can only be added once.
siteImageSchema.index({ url: 1 }, { unique: true });
siteImageSchema.index({ driveFileId: 1 }, { unique: true });
// At most one published image per page section (keeps pages uncluttered and predictable).
siteImageSchema.index({ page: 1, section: 1 }, { unique: true, partialFilterExpression: { isActive: true, section: { $type: 'string' } } });

export const SiteImage = mongoose.model('SiteImage', siteImageSchema);
