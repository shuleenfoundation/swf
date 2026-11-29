import mongoose from 'mongoose';

export const noteSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, maxlength: 2000 },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
    authorName: String,
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const statusChangeSchema = new mongoose.Schema(
  {
    from: String,
    to: String,
    by: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
    byName: String,
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

export const submissionMeta = {
  ipHash: { type: String, select: false },
  userAgent: { type: String, maxlength: 300, select: false },
};

/** Removes internal fields from JSON output. */
export const toJSONOptions = {
  virtuals: false,
  versionKey: false,
  transform: (_doc, ret) => {
    delete ret.ipHash;
    delete ret.userAgent;
    return ret;
  },
};
