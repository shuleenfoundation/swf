import mongoose from 'mongoose';
import { env } from './env.js';

// Treat user-supplied values in filters as literals (blocks `$` operator injection).
mongoose.set('sanitizeFilter', true);
mongoose.set('strictQuery', true);

export async function connectDB(uri = env.MONGODB_URI) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000, autoIndex: true });
  return mongoose.connection;
}

export async function disconnectDB() {
  await mongoose.disconnect();
}
