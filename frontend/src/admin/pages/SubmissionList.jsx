import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Download, Trash2, Eye, CircleCheck, CircleX } from 'lucide-react';
import { useFetch } from '../../hooks/useFetch.js';
import { api } from '../../services/api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { Loading, ErrorState, EmptyState } from '../../components/ui/States.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import Pagination from '../components/Pagination.jsx';
import { ConfirmDialog } from '../components/Modal.jsx';
import { useAdminMeta } from '../components/AdminMeta.jsx';
import { SUBMISSIONS } from '../submissionConfigs.jsx';
import { fmtDate } from '../format.js';

const FILTER_KEYS = ['search', 'status', 'from', 'to', 'sort', 'page'];

export default function SubmissionList({ type }) {
  const cfg = SUBMISSIONS[type];
  const meta = useAdminMeta();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const [searchText, setSearchText] = useState(params.get('search') || '');
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [decision, setDecision] = useState(null); // { row, d }
  const [deciding, setDeciding] = useState(false);
  const canDelete = cfg.allowDelete !== false;

  const query = Object.fromEntries(
    [...FILTER_KEYS, ...cfg.filters.map((f) => f.name)].map((k) => [k, params.get(k) || undefined])
  );
  const { data, meta: pageMeta, loading, error, reload } = useFetch(`/${cfg.resource}`, { ...query, limit: 15 });

  // Debounce search input into the URL.
  useEffect(() => {
    const t = setTimeout(() => {
      if ((params.get('search') || '') !== searchText) update({ search: searchText });
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText]);

  useEffect(() => setSearchText(params.get('search') || ''), [type]); // eslint-disable-line react-hooks/exhaustive-deps

  function update(patch, keepPage = false) {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) (v ? next.set(k, v) : next.delete(k));
    if (!keepPage) next.delete('page');
    setParams(next, { replace: true });
  }

  const exportQuery = Object.fromEntries(Object.entries(query).filter(([k, v]) => v && k !== 'page'));
  const hasFilters = Object.keys(exportQuery).length > 0;

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await api.del(`/${cfg.resource}/${toDelete[cfg.idField]}`);
      toast(`${toDelete[cfg.idField]} deleted.`);
      setToDelete(null);
      reload();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  const confirmDecision = async () => {
    setDeciding(true);
    try {
      await api.patch(`/${cfg.resource}/${decision.row[cfg.idField]}`, { status: decision.d.status });
      toast(`${decision.row[cfg.idField]} marked ${decision.d.status}.`);
      setDecision(null);
      reload();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setDeciding(false);
    }
  };

  const statuses = meta?.[cfg.statusesKey] || [];

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{cfg.title}</h1>
          <p>{cfg.intro}</p>
        </div>
        <a className="btn btn--outline btn--sm" href={api.url(`/${cfg.resource}/export`, exportQuery)} download>
          <Download aria-hidden="true" /> Export CSV{hasFilters ? ' (filtered)' : ''}
        </a>
      </div>

      <section className="panel">
        <form className="toolbar" role="search" onSubmit={(e) => e.preventDefault()}>
          <div className="field toolbar__search">
            <label htmlFor="q">Search</label>
            <input id="q" className="input" type="search" placeholder={cfg.searchPlaceholder} value={searchText} onChange={(e) => setSearchText(e.target.value)} />
            <Search aria-hidden="true" />
          </div>
          <div className="field">
            <label htmlFor="f-status">Status</label>
            <select id="f-status" className="select" value={params.get('status') || ''} onChange={(e) => update({ status: e.target.value })}>
              <option value="">All statuses</option>
              {statuses.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          {cfg.filters.map((f) => (
            <div className="field" key={f.name}>
              <label htmlFor={`f-${f.name}`}>{f.label}</label>
              <select id={`f-${f.name}`} className="select" value={params.get(f.name) || ''} onChange={(e) => update({ [f.name]: e.target.value })} style={{ maxWidth: 240 }}>
                <option value="">All</option>
                {(meta?.[f.optionsKey] || []).map((o) => <option key={o}>{o}</option>)}
              </select>
            </div>
          ))}
          <div className="field">
            <label htmlFor="f-from">From</label>
            <input id="f-from" className="input" type="date" value={params.get('from') || ''} onChange={(e) => update({ from: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="f-to">To</label>
            <input id="f-to" className="input" type="date" value={params.get('to') || ''} onChange={(e) => update({ to: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="f-sort">Sort</label>
            <select id="f-sort" className="select" value={params.get('sort') || 'newest'} onChange={(e) => update({ sort: e.target.value === 'newest' ? '' : e.target.value })}>
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </div>
          {hasFilters && (
            <button type="button" className="btn btn--outline btn--sm" onClick={() => { setSearchText(''); setParams({}, { replace: true }); }}>Clear filters</button>
          )}
        </form>

        {loading && !data && <div className="panel__body"><Loading /></div>}
        {error && <div className="panel__body"><ErrorState error={error} onRetry={reload} /></div>}
        {data && data.length === 0 && (
          <div className="panel__body">
            <EmptyState title={hasFilters ? 'No matching records' : `No ${cfg.title.toLowerCase()} yet`} message={hasFilters ? 'Try adjusting or clearing the filters.' : 'Submissions from the website will appear here.'} />
          </div>
        )}
        {data && data.length > 0 && (
          <div className="table-wrap" aria-busy={loading}>
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Name / ID</th>
                  <th scope="col">Contact</th>
                  {cfg.columns.map((c) => <th key={c.label} scope="col">{c.label}</th>)}
                  <th scope="col">Status</th>
                  <th scope="col">{cfg.receivedLabel || 'Received'}</th>
                  <th scope="col"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {data.map((r) => (
                  <tr key={r._id}>
                    <td>
                      <Link className="row-link" to={`/admin/${cfg.resource}/${r[cfg.idField]}`}>{r[cfg.nameField]}</Link>
                      <small className="mono">{r[cfg.idField]}</small>
                    </td>
                    <td><span className="nowrap">{r.mobile || r.phone}</span><small>{r.email}</small></td>
                    {cfg.columns.map((c) => <td key={c.label} className={c.className}>{c.render(r)}</td>)}
                    <td><StatusBadge status={r.status} /></td>
                    <td className="nowrap">{fmtDate(r.createdAt)}</td>
                    <td>
                      <div className="row-actions">
                        {cfg.decisions && (
                          <Link className="icon-btn" to={`/admin/${cfg.resource}/${r[cfg.idField]}`} aria-label={`View ${r[cfg.idField]}`} title="View details"><Eye /></Link>
                        )}
                        {cfg.decisions && r.status === cfg.pendingStatus && cfg.decisions.map((d) => (
                          <button key={d.status} type="button" className={`icon-btn icon-btn--${d.tone}`} aria-label={`${d.short} ${r[cfg.idField]}`} title={d.label} onClick={() => setDecision({ row: r, d })}>
                            {d.tone === 'danger' ? <CircleX /> : <CircleCheck />}
                          </button>
                        ))}
                        {canDelete && (
                          <button type="button" className="icon-btn icon-btn--danger" aria-label={`Delete ${r[cfg.idField]}`} onClick={() => setToDelete(r)}><Trash2 /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {data && data.length > 0 && <Pagination meta={pageMeta} onPage={(p) => update({ page: String(p) }, true)} />}
      </section>

      {decision && (
        <ConfirmDialog
          title={`${decision.d.label}?`}
          message={`Mark ${decision.row[cfg.idField]} from ${decision.row[cfg.nameField]} as “${decision.d.status}”. This is recorded with your name and the time.`}
          confirmLabel={decision.d.label}
          busyLabel="Saving…"
          confirmClass={decision.d.tone === 'danger' ? 'btn--danger' : ''}
          busy={deciding}
          onConfirm={confirmDecision}
          onCancel={() => setDecision(null)}
        >
          {decision.d.help && <p className="muted" style={{ margin: '0.75rem 0 0', fontSize: '0.88rem' }}>{decision.d.help}</p>}
        </ConfirmDialog>
      )}

      {toDelete && (
        <ConfirmDialog
          title={`Delete ${cfg.singular.toLowerCase()}?`}
          message={`This will permanently delete ${toDelete[cfg.idField]} from ${toDelete[cfg.nameField]}. This cannot be undone.`}
          busy={deleting}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </>
  );
}
