import mongoose from 'mongoose';

const counterSchema = new mongoose.Schema({ _id: String, seq: { type: Number, default: 0 } }, { versionKey: false });
export const Counter = mongoose.model('Counter', counterSchema);

/** Atomically generates human-friendly IDs such as SWF-ENQ-2026-00042. */
export async function nextPublicId(prefix) {
  const year = new Date().getFullYear();
  const key = `${prefix}-${year}`;
  const doc = await Counter.findOneAndUpdate({ _id: key }, { $inc: { seq: 1 } }, { new: true, upsert: true });
  return `SWF-${prefix}-${year}-${String(doc.seq).padStart(5, '0')}`;
}
