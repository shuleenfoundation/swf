import mongoose from 'mongoose';
import { nextPublicId } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { escapeRegex } from '../utils/sanitize.js';
import { hashIp } from '../utils/hash.js';

/**
 * Generic CRUD/listing logic shared by Enquiries, Volunteers and Donation enquiries.
 *
 * @param {object} cfg
 * @param {mongoose.Model} cfg.Model
 * @param {string} cfg.idField      human-readable id field, e.g. "enquiryId"
 * @param {string} cfg.prefix       id prefix, e.g. "ENQ"
 * @param {string[]} cfg.searchFields
 * @param {string[]} cfg.filterFields  query keys mapped 1:1 to document fields
 * @param {object} [cfg.filterAliases] query key -> document field
 * @param {(data) => object} cfg.duplicateFilter  query used to detect a recent duplicate
 * @param {number} cfg.duplicateWindowMinutes
 * @param {string} cfg.duplicateMessage
 * @param {(data) => Promise<object>} [cfg.beforeCreate]  extra checks; returns fields merged into the new record
 * @param {(doc, from, to, admin) => void} [cfg.onStatusChange]  extra bookkeeping when an admin changes status
 */
export function createSubmissionService(cfg) {
  const { Model, idField, prefix } = cfg;

  async function create(data, req) {
    const { website, ...clean } = data;

    // Honeypot tripped: respond as if successful but store nothing.
    if (website) return { spam: true };

    const since = new Date(Date.now() - cfg.duplicateWindowMinutes * 60 * 1000);
    // Operator objects built server-side are explicitly marked as trusted (global sanitizeFilter is on).
    const dup = await Model.exists({ ...cfg.duplicateFilter(clean), createdAt: mongoose.trusted({ $gte: since }) });
    if (dup) throw ApiError.conflict(cfg.duplicateMessage);

    const extra = cfg.beforeCreate ? await cfg.beforeCreate(clean) : {};
    const doc = await Model.create({
      ...clean,
      ...extra,
      [idField]: await nextPublicId(prefix),
      consentAt: new Date(),
      ipHash: hashIp(req.ip),
      userAgent: (req.get('user-agent') || '').slice(0, 300),
    });
    return { doc };
  }

  function buildFilter(q) {
    const filter = {};
    if (q.status) filter.status = q.status;
    for (const key of cfg.filterFields || []) if (q[key]) filter[key] = q[key];
    for (const [key, field] of Object.entries(cfg.filterAliases || {})) if (q[key]) filter[field] = q[key];
    if (q.from || q.to) {
      const range = {};
      if (q.from) range.$gte = new Date(`${q.from}T00:00:00.000Z`);
      if (q.to) range.$lte = new Date(`${q.to}T23:59:59.999Z`);
      filter.createdAt = mongoose.trusted(range);
    }
    if (q.search) {
      const rx = new RegExp(escapeRegex(q.search), 'i');
      const digits = q.search.replace(/\D/g, '');
      filter.$or = [...cfg.searchFields, idField].map((f) => ({ [f]: rx }));
      if (digits.length >= 4) filter.$or.push({ [cfg.phoneField || 'mobile']: new RegExp(escapeRegex(digits)) });
    }
    return filter;
  }

  async function list(q) {
    const filter = buildFilter(q);
    const sort = { createdAt: q.sort === 'oldest' ? 1 : -1 };
    const [items, total] = await Promise.all([
      Model.find(filter).sort(sort).skip((q.page - 1) * q.limit).limit(q.limit).select('-notes -statusHistory -__v').lean(),
      Model.countDocuments(filter),
    ]);
    return { items, meta: { page: q.page, limit: q.limit, total, totalPages: Math.max(1, Math.ceil(total / q.limit)) } };
  }

  async function exportAll(q) {
    return Model.find(buildFilter(q)).sort({ createdAt: q.sort === 'oldest' ? 1 : -1 }).limit(10000).lean();
  }

  function idQuery(id) {
    return mongoose.isValidObjectId(id) && /^[a-f0-9]{24}$/i.test(id) ? { _id: id } : { [idField]: String(id).toUpperCase() };
  }

  async function get(id) {
    const doc = await Model.findOne(idQuery(id));
    if (!doc) throw ApiError.notFound(`${cfg.label} not found.`);
    return doc;
  }

  async function update(id, { status, note }, admin) {
    const doc = await get(id);
    if (status && status !== doc.status) {
      const from = doc.status;
      doc.statusHistory.push({ from, to: status, by: admin._id, byName: admin.name });
      doc.status = status;
      cfg.onStatusChange?.(doc, from, status, admin);
    }
    if (note) doc.notes.push({ text: note, author: admin._id, authorName: admin.name });
    await doc.save();
    return doc;
  }

  async function remove(id) {
    const doc = await Model.findOneAndDelete(idQuery(id));
    if (!doc) throw ApiError.notFound(`${cfg.label} not found.`);
    return doc;
  }

  return { create, list, exportAll, get, update, remove };
}
