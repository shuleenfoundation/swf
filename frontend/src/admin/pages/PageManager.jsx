import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { GripVertical, ArrowUp, ArrowDown, Pencil, Trash2, Plus, Eye, Send, Save, Settings, Image as ImageIcon, Users, Landmark } from 'lucide-react';
import { useFetch } from '../../hooks/useFetch.js';
import { api } from '../../services/api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { Loading, ErrorState } from '../../components/ui/States.jsx';
import { ConfirmDialog } from '../components/Modal.jsx';
import SectionEditor from '../components/SectionEditor.jsx';
import NotFound from '../../pages/NotFound.jsx';

const DELETE_ROLES = ['superadmin', 'admin'];
const STAFF = ['superadmin', 'admin'];
const PAGES = ['home', 'about', 'get-involved', 'contact'];
const STATUS = { published: ['Live', 'pb-status--live'], changed: ['Unpublished changes', 'pb-status--draft'], unpublished: ['Draft – not live yet', 'pb-status--draft'] };

/** Shortcuts to the existing admin tools that manage other parts of each page. */
function PageTools({ page, role }) {
  const tools = {
    home: [{ to: '/admin/content', icon: Settings, label: 'Hero text, Vision & Mission', note: 'General Website Settings' }, { to: '/admin/images', icon: ImageIcon, label: 'Fixed page photos', note: 'Hero and introduction photos' }],
    about: [{ to: '/admin/content', icon: Settings, label: 'Vision & Mission text', note: 'General Website Settings' }, { to: '/admin/images', icon: ImageIcon, label: 'Fixed page photos', note: 'Introduction photo' }],
    'get-involved': [
      ...(STAFF.includes(role) ? [{ to: '/admin/volunteers', icon: Users, label: 'Volunteer registrations', note: 'Submissions' }] : []),
      ...(role === 'superadmin' ? [{ to: '/admin/donation-settings', icon: Landmark, label: 'Donation payment details', note: 'UPI / bank transfer' }] : []),
      { to: '/admin/images', icon: ImageIcon, label: 'Fixed page photos', note: 'Volunteer and donation photos' },
    ],
    contact: [{ to: '/admin/content', icon: Settings, label: 'Address, phone, email, hours, map & social links', note: 'General Website Settings' }, { to: '/admin/images', icon: ImageIcon, label: 'Fixed page photos', note: 'Contact page photo' }],
  }[page];
  return (
    <section className="panel" style={{ marginBottom: '1.5rem' }} aria-labelledby="tools-title">
      <div className="panel__head"><h2 id="tools-title">Also on this page</h2></div>
      <div className="panel__body" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
        {tools.map(({ to, icon: I, label, note }) => (
          <Link key={label} to={to} className="btn btn--outline btn--sm pb-tool"><I aria-hidden="true" /> <span>{label} <span className="muted" style={{ fontWeight: 400 }}>· {note}</span></span></Link>
        ))}
      </div>
    </section>
  );
}

export default function PageManager() {
  const { page } = useParams();
  const valid = PAGES.includes(page);
  const toast = useToast();
  const { admin } = useAuth();
  const { data, loading, error, reload } = useFetch(valid ? `/cms/pages/${page}` : null);
  const [entries, setEntries] = useState([]);
  const [dirty, setDirty] = useState(false);
  const [editing, setEditing] = useState(null); // 'new' | section
  const [toDelete, setToDelete] = useState(null);
  const [confirmPublish, setConfirmPublish] = useState(false);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState({ from: null, over: null });

  useEffect(() => { if (data) { setEntries(data.entries); setDirty(false); } }, [data]);
  if (!valid) return <NotFound />;
  if (loading && !data) return <Loading />;
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!data) return null;

  const builtin = (key) => data.builtins.find((b) => b.key === key);
  const sectionOf = (id) => data.sections.find((s) => s.id === id);
  const layoutLabel = (k) => data.layouts.find((l) => l.key === k)?.label || k;
  const pinned = (e) => e.kind === 'builtin' && builtin(e.key)?.pinned;
  const update = (next) => { setEntries(next); setDirty(true); };
  const move = (from, to) => {
    if (to < 0 || to >= entries.length || from === to) return;
    if (pinned(entries[from]) || pinned(entries[to])) return; // pinned sections stay first
    const next = [...entries];
    const [x] = next.splice(from, 1);
    next.splice(to, 0, x);
    update(next);
  };

  const saveLayout = async (quiet) => {
    const res = await api.put(`/cms/pages/${page}/layout`, { entries: entries.map(({ kind, key, section, visible }) => ({ kind, ...(kind === 'builtin' ? { key } : { section }), visible })) });
    if (!quiet) toast(res.message);
    setDirty(false);
    return res;
  };
  const run = async (fn) => {
    setBusy(true);
    try { await fn(); } catch (err) { toast(err.message, 'error'); } finally { setBusy(false); }
  };
  const preview = () => run(async () => {
    if (dirty) { await saveLayout(true); reload(); }
    window.open(`${data.path}?preview=draft`, '_blank', 'noopener');
  });
  const publish = () => run(async () => {
    if (dirty) await saveLayout(true);
    const res = await api.post(`/cms/pages/${page}/publish`);
    toast(res.message);
    setConfirmPublish(false);
    reload();
  });
  const remove = () => run(async () => {
    const res = await api.del(`/cms/sections/${toDelete.id}`);
    toast(res.message);
    setToDelete(null);
    reload();
  });

  const pending = dirty || data.hasDraftChanges;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{data.label}</h1>
          <p>
            Arrange, show or hide sections and add new ones. Changes are saved as a draft until you publish.{' '}
            <span className={`pb-status ${pending ? 'pb-status--draft' : 'pb-status--live'}`} role="status">{pending ? 'Unpublished changes' : 'All changes are live'}</span>
            {data.publishedAt && <span className="muted"> · last published {new Date(data.publishedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>}
          </p>
        </div>
        <div className="btn-row">
          <button type="button" className="btn btn--outline btn--sm" onClick={() => run(() => saveLayout(false))} disabled={!dirty || busy}><Save aria-hidden="true" /> Save draft</button>
          <button type="button" className="btn btn--outline btn--sm" onClick={preview} disabled={busy}><Eye aria-hidden="true" /> Preview</button>
          <button type="button" className="btn btn--gold btn--sm" onClick={() => setConfirmPublish(true)} disabled={!pending || busy}><Send aria-hidden="true" /> Publish changes</button>
        </div>
      </div>

      <PageTools page={page} role={admin?.role} />

      <section className="panel" aria-labelledby="sections-title">
        <div className="panel__head" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
          <h2 id="sections-title">Page sections <span className="muted" style={{ fontWeight: 400 }}>({entries.length})</span></h2>
          <button type="button" className="btn btn--sm" onClick={() => setEditing('new')}><Plus aria-hidden="true" /> Add section</button>
        </div>
        <div className="panel__body">
          <p className="hint" style={{ marginTop: 0 }}>Drag sections (or use the arrows) to change their order. The page banner{page === 'home' ? ' (hero)' : ''} always stays at the top.</p>
          <ol className="pb-list" aria-label={`${data.label} sections in display order`}>
            {entries.map((e, i) => {
              const s = e.kind === 'section' ? sectionOf(e.section) : null;
              const b = e.kind === 'builtin' ? builtin(e.key) : null;
              const title = s ? s.draft.title || s.draft.subtitle || 'Untitled section' : b?.label;
              const isPinned = pinned(e);
              return (
                <li
                  key={e.kind === 'builtin' ? `b-${e.key}` : `s-${e.section}`}
                  className={`pb-row ${e.visible ? '' : 'is-hidden'} ${drag.from === i ? 'is-dragging' : ''} ${drag.over === i && drag.from !== i ? 'is-over' : ''}`}
                  draggable={!isPinned}
                  onDragStart={(ev) => { ev.dataTransfer.effectAllowed = 'move'; ev.dataTransfer.setData('text/plain', String(i)); setDrag({ from: i, over: i }); }}
                  onDragOver={(ev) => { if (drag.from !== null && !isPinned) { ev.preventDefault(); if (drag.over !== i) setDrag((d) => ({ ...d, over: i })); } }}
                  onDrop={(ev) => { ev.preventDefault(); move(drag.from, i); setDrag({ from: null, over: null }); }}
                  onDragEnd={() => setDrag({ from: null, over: null })}
                  data-testid="pb-row"
                >
                  <span className="pb-handle" aria-hidden="true" title={isPinned ? 'Always first' : 'Drag to reorder'}>{isPinned ? '·' : <GripVertical />}</span>
                  <div style={{ minWidth: 0 }}>
                    <span className="pb-row__title">{title}</span>
                    <span className="pb-row__meta">
                      <span className={`pb-tag ${s ? 'pb-tag--custom' : ''}`}>{s ? `Custom · ${layoutLabel(s.draft.layout)}` : 'Built-in section'}</span>
                      {s && <span className={`pb-status ${STATUS[s.status][1]}`}>{STATUS[s.status][0]}</span>}
                      {!e.visible && <span>Hidden</span>}
                      {b?.editIn === 'content' && <Link to="/admin/content">Edit its text in General Website Settings</Link>}
                    </span>
                  </div>
                  <div className="pb-row__actions">
                    <button type="button" className="icon-btn" onClick={() => move(i, i - 1)} disabled={isPinned || i === 0 || pinned(entries[i - 1])} aria-label={`Move ${title} up`}><ArrowUp /></button>
                    <button type="button" className="icon-btn" onClick={() => move(i, i + 1)} disabled={isPinned || i === entries.length - 1} aria-label={`Move ${title} down`}><ArrowDown /></button>
                    <label className="switch" title={isPinned ? 'This section is always shown' : undefined}>
                      <input type="checkbox" checked={e.visible} disabled={isPinned} onChange={() => update(entries.map((x, j) => (j === i ? { ...x, visible: !x.visible } : x)))} aria-label={`Show ${title}`} /> {e.visible ? 'Shown' : 'Hidden'}
                    </label>
                    {s && <button type="button" className="icon-btn" onClick={() => setEditing(s)} aria-label={`Edit ${title}`}><Pencil /></button>}
                    {s && DELETE_ROLES.includes(admin?.role) && <button type="button" className="icon-btn icon-btn--danger" onClick={() => setToDelete({ id: s.id, title })} aria-label={`Delete ${title}`}><Trash2 /></button>}
                  </div>
                </li>
              );
            })}
          </ol>
          {dirty && <p className="hint" role="status" style={{ marginBottom: 0 }}>You have unsaved order/visibility changes – save the draft, preview or publish.</p>}
        </div>
      </section>

      {editing && (
        <SectionEditor page={page} section={editing === 'new' ? null : editing} layouts={data.layouts} onClose={() => setEditing(null)}
          onSaved={async (msg) => { if (dirty) await saveLayout(true).catch(() => {}); toast(msg); setEditing(null); reload(); }} />
      )}
      {toDelete && (
        <ConfirmDialog title="Delete section?" busy={busy} onConfirm={remove} onCancel={() => setToDelete(null)}
          message={`“${toDelete.title}” will be deleted and removed from the live website immediately. This cannot be undone.`} />
      )}
      {confirmPublish && (
        <ConfirmDialog title="Publish changes?" confirmLabel="Publish" busyLabel="Publishing…" confirmClass="btn--gold" busy={busy} onConfirm={publish} onCancel={() => setConfirmPublish(false)}
          message={`All draft changes to the ${data.label.toLowerCase()} (section order, visibility and section content) will go live on the website.`} />
      )}
    </>
  );
}
