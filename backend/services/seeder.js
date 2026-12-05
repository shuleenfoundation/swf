// Database seeder: initialises a new database with the website's default content on first start-up.
//
// • Runs after MongoDB connects (server.js) and from `npm run seed`.
// • Versioned steps; SeedTracker records which have run, so start-ups after the first do nothing but one read.
// • Insert-only: every write is an upsert with $setOnInsert keyed by a stable id (service slug, FAQ question,
//   content key, Drive file id, page, page + section key). Existing records – including anything edited in the
//   admin – are never modified or deleted.
// • Safe for simultaneous start-ups: an atomic lock in SeedTracker lets one instance seed; the others skip.
//   The unique indexes behind every stable id make duplicates impossible even if a lock went stale.
import os from 'node:os';
import mongoose from 'mongoose';
import { Service, FAQ, WebsiteContent, SiteImage, PageLayout, PageSection, SeedTracker, TeamMember } from '../models/index.js';
import { services, faqs, defaultContent, siteImages, animalWelfareDetails, teamMembers } from '../data/seedData.js';
import { PAGE_SECTION_SEED } from '../data/pageSeed.js';
import { BUILTIN_SECTIONS, CMS_PAGE_KEYS } from '../config/constants.js';
import { checkDriveImage } from '../utils/driveImage.js';

const TRACKER_KEY = 'website';
const LOCK_TTL_MS = 10 * 60 * 1000; // a lock older than this is treated as abandoned (crashed instance)
const instanceId = () => `${os.hostname()}:${process.pid}`;

async function insertMissing(Model, filter, doc) {
  const r = await Model.updateOne(filter, { $setOnInsert: doc }, { upsert: true });
  return r.upsertedCount;
}

// A photo position shows one published image. If an admin has already published their own image there, the
// seeded photo is added unpublished (kept in the library with its intended position) instead of failing the seed.
async function insertImage(img) {
  try {
    return await insertMissing(SiteImage, { driveFileId: img.driveFileId }, img);
  } catch (err) {
    if (err.code !== 11000 || !err.keyPattern?.section) throw err;
    return insertMissing(SiteImage, { driveFileId: img.driveFileId }, { ...img, isActive: false });
  }
}

/** Versioned seed steps. Never change a released step – add a new one with the next version. */
export const SEED_STEPS = [
  {
    version: 1,
    name: 'core-content',
    description: 'Services, FAQs, site settings text and the foundation’s Google Drive images',
    async run() {
      let n = 0;
      for (const s of services) n += await insertMissing(Service, { slug: s.slug }, s);
      for (const f of faqs) n += await insertMissing(FAQ, { question: f.question }, f);
      for (const [key, value] of Object.entries(defaultContent)) n += await insertMissing(WebsiteContent, { key }, { key, value });
      await SiteImage.syncIndexes();
      for (const img of siteImages) n += await insertImage(img);
      return n;
    },
  },
  {
    version: 2,
    name: 'pages',
    description: 'Page layouts (section order) and built-in section content for Home, About, Services, Get Involved and Contact',
    async run() {
      let n = 0;
      const now = new Date();
      for (const page of CMS_PAGE_KEYS) {
        const entries = BUILTIN_SECTIONS[page].map((b) => ({ kind: 'builtin', key: b.key, section: null, visible: true }));
        n += await insertMissing(PageLayout, { page }, { page, draft: entries, published: entries, publishedAt: now });
        for (const b of BUILTIN_SECTIONS[page]) {
          const fields = PAGE_SECTION_SEED[page]?.[b.key];
          if (!fields) throw new Error(`No seed content for ${page}/${b.key}`);
          n += await insertMissing(PageSection, { page, key: b.key }, { page, key: b.key, fieldsDraft: fields, fieldsPublished: fields, publishedAt: now });
        }
      }
      return n;
    },
  },
  {
    version: 3,
    name: 'image-display',
    description: 'Display settings (fit, alignment, size) for images that do not have them yet; Drive accessibility check',
    async run(log) {
      let n = 0;
      // Only fills fields that are missing – values set in the admin are untouched.
      const fill = async (field, value) => (await SiteImage.updateMany({ [field]: mongoose.trusted({ $exists: false }) }, { $set: { [field]: value } })).modifiedCount;
      n += await fill('fit', 'cover');
      n += await fill('align', 'center');
      n += await fill('maxWidth', null);
      n += await fill('ratio', null);
      n += await fill('mobileUrl', null);
      n += await fill('source', 'drive');
      n += await fill('folder', 'General');
      // Report (never fail start-up on) placed Drive images that visitors could not see. Skipped in automated tests (no network).
      if (process.env.NODE_ENV === 'test') return n;
      const placed = await SiteImage.find({ isActive: true, section: mongoose.trusted({ $type: 'string' }), source: mongoose.trusted({ $ne: 'upload' }) }).select('title driveFileId page section').lean();
      const results = await Promise.all(placed.map(async (i) => ({ i, r: await checkDriveImage(i.driveFileId, { timeoutMs: 6000 }) })));
      const broken = results.filter(({ r }) => !r.ok);
      if (broken.length) broken.forEach(({ i, r }) => log.warn(`[seed] image not publicly viewable (${r.reason}): ${i.page}/${i.section} – ${i.title}`));
      else log.info(`[seed] all ${placed.length} placed Google Drive images are publicly viewable`);
      return n;
    },
  },
  {
    version: 4,
    name: 'image-details',
    description: 'Pixel size and display order of the foundation’s seeded images, where not set yet',
    async run() {
      let n = 0;
      for (const img of siteImages) {
        // Pixel size describes the file itself: filled only while the record still points at the same file and has none.
        if (img.width) n += (await SiteImage.updateOne({ driveFileId: img.driveFileId, url: img.url, width: null }, { $set: { width: img.width, height: img.height } })).modifiedCount;
        // Display order: only for records an admin has never saved and that are still in their seeded position.
        if (img.order) n += (await SiteImage.updateOne({ driveFileId: img.driveFileId, page: img.page, section: img.section, order: 0, updatedBy: mongoose.trusted({ $exists: false }) }, { $set: { order: img.order } })).modifiedCount;
      }
      return n;
    },
  },
  {
    version: 5,
    name: 'animal-welfare-service',
    description: 'The Animal Welfare service (added to databases seeded before it existed)',
    async run() {
      // Only this service: re-running the full service list would bring back services an admin has deleted.
      const s = services.find((x) => x.slug === 'animal-welfare');
      return insertMissing(Service, { slug: s.slug }, s);
    },
  },
  {
    version: 6,
    name: 'animal-welfare-details',
    description: 'Detail-page content (initiatives, ways to help, closing message) for the Animal Welfare service, where it has none yet',
    async run() {
      // Only fills a record that has no detail content: anything an admin has written is kept.
      const filter = { slug: 'animal-welfare', details: mongoose.trusted({ $in: [null] }) };
      return (await Service.updateOne(filter, { $set: { details: animalWelfareDetails } })).modifiedCount;
    },
  },
  {
    version: 7,
    name: 'team-members',
    description: 'The leadership team shown on the Our Team page, when no team members exist yet',
    async run() {
      // Only into an empty collection: re-running the seed never brings back members an admin has deleted.
      if (await TeamMember.exists({})) return 0;
      return (await TeamMember.insertMany(teamMembers)).length;
    },
  },
];
export const SEED_VERSION = Math.max(...SEED_STEPS.map((s) => s.version));

async function acquireLock(instance) {
  const now = new Date();
  try {
    // Matches only if nobody is seeding (or the lock is abandoned). If another instance holds the lock the
    // upsert tries to insert a second "website" tracker and the unique index rejects it.
    // (Operator objects built server-side are marked as trusted: the global sanitizeFilter is on.)
    return await SeedTracker.findOneAndUpdate(
      { key: TRACKER_KEY, $or: [{ status: mongoose.trusted({ $ne: 'running' }) }, { lockedAt: mongoose.trusted({ $lt: new Date(now - LOCK_TTL_MS) }) }, { lockedBy: null }] },
      { $set: { status: 'running', lockedBy: instance, lockedAt: now } },
      { upsert: true, new: true }
    );
  } catch (err) {
    if (err.code === 11000) return null;
    throw err;
  }
}

/**
 * Runs every seed step newer than the recorded version (or all steps with `all: true` – still insert-only).
 * Returns { status: 'up-to-date' | 'locked' | 'completed', version, inserted }.
 */
export async function runSeeder({ all = false, log = console } = {}) {
  const current = await SeedTracker.findOne({ key: TRACKER_KEY }).lean();
  if (!all && current?.status === 'completed' && current.version >= SEED_VERSION) {
    log.info?.(`[seed] database already initialised (seed version ${current.version}) – nothing to do`);
    return { status: 'up-to-date', version: current.version, inserted: 0 };
  }
  const instance = instanceId();
  const tracker = await acquireLock(instance);
  if (!tracker) {
    log.info?.('[seed] another instance is seeding the database – skipping');
    return { status: 'locked', version: current?.version || 0, inserted: 0 };
  }
  let version = tracker.version || 0;
  let inserted = 0;
  try {
    for (const step of SEED_STEPS) {
      if (!all && step.version <= version) continue;
      const n = await step.run(log);
      inserted += n;
      version = Math.max(version, step.version);
      await SeedTracker.updateOne({ _id: tracker._id }, { $set: { version, lockedAt: new Date() }, $push: { steps: { name: step.name, version: step.version, at: new Date(), inserted: n, instance } } });
      log.info?.(`[seed] step ${step.version} "${step.name}" done – ${n} record${n === 1 ? '' : 's'} inserted/initialised`);
    }
    await SeedTracker.updateOne({ _id: tracker._id }, { $set: { status: 'completed', lockedBy: null, lockedAt: null, completedAt: new Date(), lastError: null } });
    log.info?.(`[seed] database initialised to seed version ${version}${inserted ? '' : ' (no new records needed)'}`);
    return { status: 'completed', version, inserted };
  } catch (err) {
    await SeedTracker.updateOne({ _id: tracker._id }, { $set: { status: 'failed', lockedBy: null, lockedAt: null, lastError: err.message } }).catch(() => {});
    log.error?.(`[seed] failed: ${err.message}`);
    throw err;
  }
}
