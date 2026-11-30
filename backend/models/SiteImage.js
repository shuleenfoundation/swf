import mongoose from 'mongoose';
import { IMAGE_PAGE_KEYS, IMAGE_FITS, IMAGE_ALIGNS } from '../config/constants.js';

// A media-library image: either a Google Drive file (source "drive") or a file uploaded through the admin
// (source "upload", stored on disk under UPLOAD_DIR and served from /api/uploads). Only the URL and descriptive
// metadata are stored in MongoDB – never image files, binary or base64 data.
const siteImageSchema = new mongoose.Schema(
  {
    source: { type: String, enum: ['drive', 'upload'], default: 'drive' },
    url: { type: String, required: true, trim: true, maxlength: 500, match: /^(https:\/\/drive\.google\.com\/thumbnail\?id=[A-Za-z0-9_-]{20,}&sz=w\d{2,4}|\/api\/uploads\/[a-f0-9]{32}\.(jpg|png|webp))$/ },
    driveFileId: { type: String, trim: true, default: null, match: /^[A-Za-z0-9_-]{20,}$/ },
    // Upload details (source "upload" only)
    fileName: { type: String, trim: true, maxlength: 200, default: '' },
    fileSize: { type: Number, default: 0 },
    mimeType: { type: String, trim: true, default: '' },
    // Media-library folder / category, e.g. "Events", "Healthcare"
    folder: { type: String, trim: true, maxlength: 40, default: 'General' },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    alt: { type: String, required: true, trim: true, maxlength: 250 },
    description: { type: String, trim: true, maxlength: 600, default: '' },
    // Where the photo appears. Both null = kept in the library without being displayed.
    page: { type: String, enum: [...IMAGE_PAGE_KEYS, null], default: null },
    section: { type: String, trim: true, default: null, match: /^[a-z0-9-]{2,80}$/ },
    // CSS object-position used when the photo is cropped to its frame, e.g. "50% 60%".
    position: { type: String, trim: true, default: '50% 50%', match: /^\d{1,3}% \d{1,3}%$/ },
    // Display settings for its page position (null = the section's designed default).
    fit: { type: String, enum: IMAGE_FITS, default: 'cover' },
    align: { type: String, enum: IMAGE_ALIGNS, default: 'center' },
    maxWidth: { type: Number, min: 120, max: 2000, default: null }, // px
    ratio: { type: String, trim: true, default: null, match: /^\d{1,2} \/ \d{1,2}$/ }, // frame aspect ratio, i.e. height
    // Optional different image for small screens (Drive thumbnail or uploaded file URL).
    mobileUrl: { type: String, trim: true, default: null, match: /^(https:\/\/drive\.google\.com\/thumbnail\?id=[A-Za-z0-9_-]{20,}&sz=w\d{2,4}|\/api\/uploads\/[a-f0-9]{32}\.(jpg|png|webp))$/ },
    // Pixel size of the (desktop) image file as served – lets browsers reserve its space before it loads.
    // Null when unknown (e.g. after the Drive link is changed).
    width: { type: Number, min: 1, max: 20000, default: null },
    height: { type: Number, min: 1, max: 20000, default: null },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  },
  { timestamps: true, toJSON: { versionKey: false } }
);

// No duplicate image records: each Drive file can only be added once.
siteImageSchema.index({ url: 1 }, { unique: true });
siteImageSchema.index({ driveFileId: 1 }, { unique: true, partialFilterExpression: { driveFileId: { $type: 'string' } } });
siteImageSchema.index({ folder: 1, createdAt: -1 });
// At most one published image per page section (keeps pages uncluttered and predictable).
siteImageSchema.index({ page: 1, section: 1 }, { unique: true, partialFilterExpression: { isActive: true, section: { $type: 'string' } } });

export const SiteImage = mongoose.model('SiteImage', siteImageSchema);
