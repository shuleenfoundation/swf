import mongoose from 'mongoose';
import { PageLayout, PageSection, SiteImage } from '../models/index.js';
import { CMS_PAGE_KEYS, ADMIN_CMS_PAGES, ADMIN_CMS_PAGE_KEYS, BUILTIN_SECTIONS, SECTION_LAYOUTS } from '../config/constants.js';
import { videoEmbedUrl, builtinFieldsSchema } from '../validators/pageValidators.js';
import { formatZodIssues } from '../middleware/validate.js';
import { ApiError } from '../utils/ApiError.js';
import { ok } from '../utils/respond.js';

const plain = (v) => JSON.parse(JSON.stringify(v ?? null));
const sameContent = (a, b) => JSON.stringify(plain(a)) === JSON.stringify(plain(b));

function pageKey(req) {
  const { page } = req.params;
  if (!CMS_PAGE_KEYS.includes(page)) throw ApiError.notFound('Unknown page.');
  return page;
}

/** Admin page-builder APIs only accept pages that are still managed from the admin panel. */
function adminPageKey(req) {
  const page = pageKey(req);
  assertAdminPage(page);
  return page;
}
function assertAdminPage(page) {
  if (!ADMIN_CMS_PAGE_KEYS.includes(page)) throw ApiError.forbidden('This page can no longer be managed from the admin panel.');
}

const defaultEntries = (page) => BUILTIN_SECTIONS[page].map((b) => ({ kind: 'builtin', key: b.key, section: null, visible: true }));

/**
 * Makes a layout safe to store or render: every built-in section appears exactly once (missing ones are appended
 * in their default order), every existing section of the page appears exactly once (missing ones are appended, so a
 * section can only leave its page by being deleted), unknown keys and foreign sections are dropped, and pinned
 * built-ins stay first and visible.
 */
function normalise(page, entries, sectionIds) {
  const builtins = BUILTIN_SECTIONS[page];
  const known = new Set(builtins.map((b) => b.key));
  const ids = new Set(sectionIds.map(String));
  const seen = new Set();
  const out = [];
  for (const e of entries || []) {
    if (e.kind === 'builtin' && known.has(e.key) && !seen.has(`b:${e.key}`)) {
      seen.add(`b:${e.key}`);
      out.push({ kind: 'builtin', key: e.key, section: null, visible: e.visible !== false });
    } else if (e.kind === 'section' && e.section && ids.has(String(e.section)) && !seen.has(`s:${e.section}`)) {
      seen.add(`s:${e.section}`);
      out.push({ kind: 'section', key: null, section: String(e.section), visible: e.visible !== false });
    }
  }
  for (const b of builtins) if (!seen.has(`b:${b.key}`)) out.push({ kind: 'builtin', key: b.key, section: null, visible: true });
  for (const id of ids) if (!seen.has(`s:${id}`)) out.push({ kind: 'section', key: null, section: id, visible: true });
  const pinned = builtins.filter((b) => b.pinned).map((b) => b.key);
  const head = pinned.map((k) => ({ ...out.find((e) => e.kind === 'builtin' && e.key === k), visible: true }));
  return [...head, ...out.filter((e) => !(e.kind === 'builtin' && pinned.includes(e.key)))];
}

const sameLayout = (a, b) => JSON.stringify(plain(a).map(({ kind, key, section, visible }) => [kind, key, section, visible])) === JSON.stringify(plain(b).map(({ kind, key, section, visible }) => [kind, key, section, visible]));

/** All media ids referenced by section contents. */
function mediaIds(contents) {
  const ids = new Set();
  for (const c of contents) {
    if (!c) continue;
    (c.images || []).forEach((id) => ids.add(String(id)));
    (c.items || []).forEach((i) => i.image && ids.add(String(i.image)));
    if (c.backgroundImage) ids.add(String(c.backgroundImage));
  }
  return [...ids];
}

async function mediaMap(contents) {
  const ids = mediaIds(contents);
  if (!ids.length) return new Map();
  const docs = await SiteImage.find({ _id: mongoose.trusted({ $in: ids }) }).select('url alt title').lean();
  return new Map(docs.map((d) => [String(d._id), { id: String(d._id), url: d.url, alt: d.alt, title: d.title }]));
}

/** Section content as served to the website: media resolved to { url, alt }, missing media skipped, video embed URL. */
function resolve(content, media) {
  const c = plain(content);
  const m = (id) => (id ? media.get(String(id)) || null : null);
  return {
    ...c,
    images: (c.images || []).map(m).filter(Boolean),
    items: (c.items || []).map((i) => ({ ...i, image: m(i.image) })),
    backgroundImage: m(c.backgroundImage),
    videoEmbed: c.videoUrl ? videoEmbedUrl(c.videoUrl) : null,
  };
}

/** Visible sections of a page in order, from either the published or the draft state. */
async function renderPage(page, state) {
  const layout = await PageLayout.findOne({ page }).lean();
  const stored = state === 'draft' ? layout?.draft : layout?.published;
  const all = await PageSection.find({ page }).lean();
  const sections = all.filter((s) => !s.key);
  const builtinFields = new Map(all.filter((s) => s.key).map((s) => [s.key, state === 'draft' ? s.fieldsDraft : s.fieldsPublished]));
  const byId = new Map(sections.map((s) => [String(s._id), s]));
  const entries = normalise(page, stored?.length ? stored : defaultEntries(page), [...byId.keys()]);
  const visible = entries.filter((e) => e.visible && (e.kind === 'builtin' || byId.get(e.section)?.[state === 'draft' ? 'draft' : 'published']));
  const contents = visible.filter((e) => e.kind === 'section').map((e) => byId.get(e.section)[state === 'draft' ? 'draft' : 'published']);
  const media = await mediaMap(contents);
  return visible.map((e, i) => (e.kind === 'builtin'
    ? { kind: 'builtin', key: e.key, position: i + 1, fields: builtinFields.get(e.key) || null }
    : { kind: 'section', id: e.section, position: i + 1, content: resolve(byId.get(e.section)[state === 'draft' ? 'draft' : 'published'], media) }));
}

/** Public: the published page structure. Pages never published render their built-in sections in default order. */
export async function publicPage(req, res) {
  const page = pageKey(req);
  ok(res, { page, entries: await renderPage(page, 'published') });
}

/** Admin preview: the same structure built from drafts (never cached, admin-only). */
export async function previewPage(req, res) {
  const page = adminPageKey(req);
  ok(res, { page, preview: true, entries: await renderPage(page, 'draft') });
}

async function pageState(page) {
  const layout = await PageLayout.findOne({ page }).lean();
  const all = await PageSection.find({ page }).sort({ createdAt: 1 }).lean();
  const sections = all.filter((s) => !s.key);
  const builtinDocs = new Map(all.filter((s) => s.key).map((s) => [s.key, s]));
  const builtinInfo = BUILTIN_SECTIONS[page].map((b) => {
    const d = builtinDocs.get(b.key);
    const status = !d ? 'default' : sameContent(d.fieldsDraft, d.fieldsPublished) ? 'published' : 'changed';
    return { ...b, fields: b.fields, values: d?.fieldsDraft || null, status, seeded: Boolean(d) };
  });
  const ids = sections.map((s) => String(s._id));
  const draft = normalise(page, layout?.draft?.length ? layout.draft : defaultEntries(page), ids);
  const published = layout?.published ? normalise(page, layout.published, ids) : null;
  const sectionInfo = sections.map((s) => ({ ...plain(s), id: String(s._id), status: !s.published ? 'unpublished' : sameContent(s.draft, s.published) ? 'published' : 'changed' }));
  const hasDraftChanges = (published ? !sameLayout(draft, published) : !sameLayout(draft, defaultEntries(page)))
    || sectionInfo.some((s) => s.status !== 'published') || builtinInfo.some((b) => b.status === 'changed');
  return { draft, published, sections: sectionInfo, builtins: builtinInfo, hasDraftChanges, publishedAt: layout?.publishedAt || null };
}

export async function adminListPages(_req, res) {
  const out = [];
  for (const p of ADMIN_CMS_PAGES) {
    const s = await pageState(p.key);
    out.push({ ...p, hasDraftChanges: s.hasDraftChanges, publishedAt: s.publishedAt, customSections: s.sections.length });
  }
  ok(res, out);
}

export async function adminGetPage(req, res) {
  const page = adminPageKey(req);
  const s = await pageState(page);
  const media = await mediaMap(s.sections.map((x) => x.draft));
  ok(res, {
    ...ADMIN_CMS_PAGES.find((p) => p.key === page),
    builtins: s.builtins,
    layouts: SECTION_LAYOUTS,
    entries: s.draft,
    sections: s.sections.map((x) => ({ ...x, draftResolved: resolve(x.draft, media) })),
    hasDraftChanges: s.hasDraftChanges,
    publishedAt: s.publishedAt,
  });
}

async function ensureLayout(page) {
  return (await PageLayout.findOne({ page })) || new PageLayout({ page, draft: defaultEntries(page), published: null });
}

/** Saves the draft order / visibility. */
const customIds = async (page) => (await PageSection.find({ page, key: null }).select('_id').lean()).map((s) => String(s._id));

export async function saveLayout(req, res) {
  const page = adminPageKey(req);
  const ids = await customIds(page);
  const layout = await ensureLayout(page);
  layout.draft = normalise(page, req.valid.body.entries, ids); // sections missing from the list (e.g. created meanwhile) are kept
  layout.updatedBy = req.admin._id;
  await layout.save();
  ok(res, { entries: plain(layout.draft) }, { message: 'Draft saved. Publish to show the changes on the website.' });
}

/** Publishes the page: the draft layout and every section's draft become visible to visitors. */
export async function publishPage(req, res) {
  const page = adminPageKey(req);
  const sections = await PageSection.find({ page });
  const ids = sections.filter((s) => !s.key).map((s) => String(s._id));
  const layout = await ensureLayout(page);
  const now = new Date();
  layout.draft = normalise(page, layout.draft, ids);
  layout.published = plain(layout.draft);
  layout.publishedAt = now;
  layout.updatedBy = req.admin._id;
  for (const s of sections) {
    if (s.key) {
      s.fieldsPublished = plain(s.fieldsDraft);
      s.markModified('fieldsPublished');
    } else {
      s.published = plain(s.draft);
    }
    s.publishedAt = now;
    await s.save();
  }
  await layout.save();
  ok(res, { publishedAt: now }, { message: 'Page published. The changes are now live on the website.' });
}

async function assertMediaExists(content) {
  const ids = mediaIds([content]);
  if (!ids.length) return;
  const n = await SiteImage.countDocuments({ _id: mongoose.trusted({ $in: ids }) });
  if (n !== ids.length) throw ApiError.badRequest('One of the selected images no longer exists in the media library.', [{ field: 'images', message: 'Please choose the image again.' }]);
}

export async function createSection(req, res) {
  const { page, content } = req.valid.body;
  assertAdminPage(page);
  await assertMediaExists(content);
  const section = await PageSection.create({ page, draft: content, updatedBy: req.admin._id });
  const ids = await customIds(page);
  const layout = await ensureLayout(page);
  layout.draft = normalise(page, layout.draft, ids); // the new section is appended at the end
  await layout.save();
  ok(res, { ...plain(section), id: String(section._id) }, { status: 201, message: 'Section saved as a draft. Publish the page to show it on the website.' });
}

const byId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw ApiError.notFound('Section not found.');
  return { _id: id };
};

export async function updateSection(req, res) {
  const section = await PageSection.findOne(byId(req.params.id));
  if (!section) throw ApiError.notFound('Section not found.');
  assertAdminPage(section.page);
  await assertMediaExists(req.valid.body.content);
  section.draft = req.valid.body.content;
  section.updatedBy = req.admin._id;
  await section.save();
  ok(res, { ...plain(section), id: String(section._id) }, { message: 'Draft saved. Publish the page to show the changes on the website.' });
}

/** Deleting removes the section from the draft and the live page immediately (the admin confirms first). */
export async function deleteSection(req, res) {
  const existing = await PageSection.findOne(byId(req.params.id)).select('key page').lean();
  if (existing) assertAdminPage(existing.page);
  if (existing?.key) throw ApiError.badRequest('Built-in sections cannot be deleted. Hide them on the page instead.');
  const section = await PageSection.findOneAndDelete(byId(req.params.id));
  if (!section) throw ApiError.notFound('Section not found.');
  const layout = await PageLayout.findOne({ page: section.page });
  if (layout) {
    const keep = (e) => !(e.kind === 'section' && String(e.section) === String(section._id));
    layout.draft = layout.draft.filter(keep);
    if (layout.published) layout.published = layout.published.filter(keep);
    await layout.save();
  }
  ok(res, null, { message: 'Section deleted from the page.' });
}

/** Where a media item is used by custom sections (draft or published). */
export async function mediaUsage(id) {
  const oid = new mongoose.Types.ObjectId(String(id));
  const q = (state) => ({ [`${state}.images`]: oid });
  // Operator objects built server-side are marked as trusted (global sanitizeFilter is on).
  const sections = await PageSection.find(mongoose.trusted({
    $or: [q('draft'), q('published'), { 'draft.items.image': oid }, { 'published.items.image': oid }, { 'draft.backgroundImage': oid }, { 'published.backgroundImage': oid }],
  })).select('page draft.title draft.layout').lean();
  return sections.map((s) => ({ page: s.page, title: s.draft?.title || SECTION_LAYOUTS.find((l) => l.key === s.draft?.layout)?.label || 'Untitled section' }));
}

/** Saves the draft text of a built-in section (validated against its field spec). */
export async function updateBuiltin(req, res) {
  const page = adminPageKey(req);
  const spec = BUILTIN_SECTIONS[page].find((b) => b.key === req.params.key);
  if (!spec) throw ApiError.notFound('Unknown section.');
  const parsed = builtinFieldsSchema(page, spec.key).safeParse(req.body || {});
  if (!parsed.success) throw ApiError.badRequest('Please check the highlighted fields and try again.', formatZodIssues(parsed.error.issues));
  const doc = (await PageSection.findOne({ page, key: spec.key })) || new PageSection({ page, key: spec.key, fieldsDraft: {} });
  doc.fieldsDraft = { ...(doc.fieldsDraft || {}), ...parsed.data.fields };
  doc.markModified('fieldsDraft');
  doc.updatedBy = req.admin._id;
  await doc.save();
  ok(res, { key: spec.key, values: plain(doc.fieldsDraft) }, { message: 'Draft saved. Publish the page to show the changes on the website.' });
}
