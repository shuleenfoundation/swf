import mongoose from 'mongoose';

// A member of the foundation's leadership team (Our Team page). The photo is a Media Library image; `photoUrl` is only
// used by the members seeded from the original static page, whose photos ship with the website
// (frontend/public/images) – picking a Media Library image replaces it.
const teamMemberSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    role: { type: String, required: true, trim: true, maxlength: 100 }, // designation / position
    image: { type: mongoose.Schema.Types.ObjectId, ref: 'SiteImage', default: null },
    photoUrl: { type: String, trim: true, maxlength: 300, default: null, match: /^\/images\/[\w ./%-]+\.(jpe?g|png|webp)$/i },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  },
  { timestamps: true, toJSON: { versionKey: false } }
);

teamMemberSchema.index({ order: 1, createdAt: 1 });

export const TeamMember = mongoose.model('TeamMember', teamMemberSchema);
