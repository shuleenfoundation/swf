import mongoose from 'mongoose';

// An activity, event or programme moment shown on the Our Team page. The image is a Media Library image.
const activitySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    date: { type: Date, default: null },
    image: { type: mongoose.Schema.Types.ObjectId, ref: 'SiteImage', required: true },
    isActive: { type: Boolean, default: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  },
  { timestamps: true, toJSON: { versionKey: false } }
);

activitySchema.index({ date: -1, createdAt: -1 });

export const Activity = mongoose.model('Activity', activitySchema);
