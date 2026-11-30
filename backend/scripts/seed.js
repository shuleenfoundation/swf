// Manual seeding: `npm run seed` (re)runs every seed step – insert-only, so existing and admin-edited records are
// never changed. The server also runs the seeder automatically on start-up (see services/seeder.js).
// `npm run seed -- --force` additionally resets services, FAQs and site-content text to the official document
// wording (overwriting edits to those – use with care). Page sections and images are never overwritten.
import { assertEnv } from '../config/env.js';
import { connectDB, disconnectDB } from '../config/db.js';
import { Service, FAQ, WebsiteContent } from '../models/index.js';
import { services, faqs, defaultContent } from '../data/seedData.js';
import { runSeeder } from '../services/seeder.js';

const force = process.argv.includes('--force');

async function run() {
  assertEnv();
  await connectDB();
  if (force) {
    for (const s of services) await Service.updateOne({ slug: s.slug }, { $set: s }, { upsert: true });
    for (const f of faqs) await FAQ.updateOne({ question: f.question }, { $set: f }, { upsert: true });
    for (const [key, value] of Object.entries(defaultContent)) await WebsiteContent.updateOne({ key }, { $set: { key, value } }, { upsert: true });
    console.log('[seed] --force: services, FAQs and site content reset to the official document text');
  }
  const result = await runSeeder({ all: true });
  console.log(`[seed] ${result.status} – seed version ${result.version}, ${result.inserted} record(s) inserted`);
  await disconnectDB();
}

run().catch(async (e) => {
  console.error('[seed] failed:', e.message);
  await disconnectDB().catch(() => {});
  process.exit(1);
});
