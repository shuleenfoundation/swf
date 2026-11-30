// Seeds services, FAQs, website-content defaults and website image URLs from the official document.
// Idempotent: existing records (matched by slug / question / key) are left untouched unless --force is passed.
import { assertEnv } from '../config/env.js';
import { connectDB, disconnectDB } from '../config/db.js';
import { Service, FAQ, WebsiteContent, SiteImage } from '../models/index.js';
import { services, faqs, defaultContent, siteImages } from '../data/seedData.js';

const force = process.argv.includes('--force');

async function upsert(Model, filter, doc) {
  if (force) return Model.updateOne(filter, { $set: doc }, { upsert: true });
  return Model.updateOne(filter, { $setOnInsert: doc }, { upsert: true });
}

async function run() {
  assertEnv();
  await connectDB();
  let n = 0;
  for (const svc of services) n += (await upsert(Service, { slug: svc.slug }, svc)).upsertedCount;
  console.log(`[seed] services: ${services.length} defined, ${n} inserted`);
  n = 0;
  for (const f of faqs) n += (await upsert(FAQ, { question: f.question }, f)).upsertedCount;
  console.log(`[seed] faqs: ${faqs.length} defined, ${n} inserted`);
  n = 0;
  for (const [key, value] of Object.entries(defaultContent)) n += (await upsert(WebsiteContent, { key }, { key, value })).upsertedCount;
  console.log(`[seed] content blocks: ${Object.keys(defaultContent).length} defined, ${n} inserted`);
  n = 0;
  for (const img of siteImages) n += (await upsert(SiteImage, { driveFileId: img.driveFileId }, img)).upsertedCount;
  console.log(`[seed] images: ${siteImages.length} defined, ${n} inserted (URLs only – files stay in Google Drive)`);
  if (force) console.log('[seed] --force: existing records were overwritten with document defaults');
  await disconnectDB();
}

run().catch(async (e) => {
  console.error('[seed] failed:', e.message);
  await disconnectDB().catch(() => {});
  process.exit(1);
});
