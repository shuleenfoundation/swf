import mongoose from 'mongoose';

// Records the database seeder: which versioned steps have run, and a lock so that only one app instance seeds at
// a time (simultaneous deployments / several instances starting together).
const step = new mongoose.Schema({ name: String, version: Number, at: Date, inserted: Number, instance: String }, { _id: false });

const seedTrackerSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true }, // "website"
    version: { type: Number, default: 0 }, // highest completed seed version
    status: { type: String, enum: ['running', 'completed', 'failed'], default: 'running' },
    lockedBy: { type: String, default: null }, // instance holding the lock
    lockedAt: { type: Date, default: null },
    steps: { type: [step], default: [] }, // execution history (append-only)
    lastError: { type: String, default: null },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true, toJSON: { versionKey: false } }
);

export const SeedTracker = mongoose.model('SeedTracker', seedTrackerSchema);
