import { ok } from '../utils/respond.js';
import { toCSV, sendCSV } from '../utils/csv.js';

const fmtDate = (d) => (d ? new Date(d).toISOString().replace('T', ' ').slice(0, 19) : '');

/** Builds REST handlers for a submission service. */
export function makeSubmissionController(service, { idField, successMessage, csvName, csvColumns }) {
  return {
    create: async (req, res) => {
      const { doc, spam } = await service.create(req.valid.body, req);
      if (spam) return ok(res, { received: true }, { status: 201, message: successMessage });
      ok(res, { [idField]: doc[idField], submittedAt: doc.createdAt }, { status: 201, message: successMessage });
    },
    list: async (req, res) => {
      const { items, meta } = await service.list(req.valid.query);
      ok(res, items, { meta });
    },
    get: async (req, res) => ok(res, await service.get(req.params.id)),
    update: async (req, res) => ok(res, await service.update(req.params.id, req.valid.body, req.admin), { message: 'Updated successfully.' }),
    remove: async (req, res) => {
      const doc = await service.remove(req.params.id);
      ok(res, { [idField]: doc[idField] }, { message: 'Deleted successfully.' });
    },
    exportCsv: async (req, res) => {
      const rows = await service.exportAll(req.valid.query);
      const columns = [
        { label: 'ID', value: idField },
        ...csvColumns,
        { label: 'Status', value: 'status' },
        { label: 'Submitted At (UTC)', value: (r) => fmtDate(r.createdAt) },
        { label: 'Internal Notes', value: (r) => (r.notes || []).map((n) => `${n.authorName || 'Admin'}: ${n.text}`).join(' | ') },
      ];
      sendCSV(res, csvName, toCSV(rows, columns));
    },
  };
}
