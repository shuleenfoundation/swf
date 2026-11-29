import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Trash2, Loader2, CircleCheck, CircleX } from 'lucide-react';
import { useFetch } from '../../hooks/useFetch.js';
import { api } from '../../services/api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { Loading, ErrorState } from '../../components/ui/States.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { ConfirmDialog } from '../components/Modal.jsx';
import { useAdminMeta } from '../components/AdminMeta.jsx';
import { SUBMISSIONS } from '../submissionConfigs.jsx';
import { fmtDate } from '../format.js';

function Value({ value, kind }) {
  if (value === undefined || value === null || value === '' || (Array.isArray(value) && !value.length)) return <span className="muted">—</span>;
  if (kind === 'tel') return <a href={`tel:${value}`}>{value}</a>;
  if (kind === 'mail') return <a href={`mailto:${value}`}>{value}</a>;
  if (kind === 'mono') return <span className="mono">{value}</span>;
  if (kind === 'list') return <ul className="dot-list">{value.map((v) => <li key={v}>{v}</li>)}</ul>;
  return value;
}

export default function SubmissionDetail({ type }) {
  const cfg = SUBMISSIONS[type];
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const meta = useAdminMeta();
  const { data: rec, loading, error, reload, setData } = useFetch(`/${cfg.resource}/${encodeURIComponent(id)}`);
  const [status, setStatus] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [decision, setDecision] = useState(null);
  const [decisionNote, setDecisionNote] = useState('');

  if (loading && !rec) return <Loading />;
  if (error) {
    return (
      <>
        <Link to={`/admin/${cfg.resource}`} className="link-arrow"><ArrowLeft aria-hidden="true" /> Back to {cfg.title}</Link>
        <div style={{ marginTop: '1rem' }}><ErrorState title={error.status === 404 ? `${cfg.singular} not found` : undefined} error={error} onRetry={error.status === 404 ? undefined : reload} /></div>
      </>
    );
  }

  const currentStatus = status || rec.status;

  const save = async (body, msg) => {
    setSaving(true);
    try {
      const res = await api.patch(`/${cfg.resource}/${rec[cfg.idField]}`, body);
      setData(res.data);
      setStatus('');
      toast(msg);
      return true;
    } catch (err) {
      toast(err.message, 'error');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    setDeleting(true);
    try {
      await api.del(`/${cfg.resource}/${rec[cfg.idField]}`);
      toast(`${rec[cfg.idField]} deleted.`);
      navigate(`/admin/${cfg.resource}`, { replace: true });
    } catch (err) {
      toast(err.message, 'error');
      setDeleting(false);
    }
  };

  return (
    <>
      <Link to={`/admin/${cfg.resource}`} className="link-arrow" style={{ marginBottom: '1rem' }}><ArrowLeft aria-hidden="true" /> Back to {cfg.title}</Link>
      <div className="page-head">
        <div>
          <h1>{rec[cfg.nameField]}</h1>
          <p><span className="mono">{rec[cfg.idField]}</span> · Received {fmtDate(rec.createdAt)} · <StatusBadge status={rec.status} /></p>
        </div>
        {cfg.allowDelete !== false && (
          <button type="button" className="btn btn--danger btn--sm" onClick={() => setConfirm(true)}><Trash2 aria-hidden="true" /> Delete</button>
        )}
      </div>

      <div className="detail-grid">
        <section className="panel" aria-labelledby="details">
          <div className="panel__head"><h2 id="details">{cfg.singular} details</h2></div>
          <div className="panel__body">
            <dl className="dl">
              {cfg.fields.map(([label, key, kind]) => (
                <div key={label} style={{ display: 'contents' }}>
                  <dt>{label}</dt>
                  <dd><Value value={typeof key === 'function' ? key(rec) : rec[key]} kind={kind} /></dd>
                </div>
              ))}
              <dt>Consent given</dt>
              <dd>{rec.consent ? `Yes – ${fmtDate(rec.consentAt)}` : 'No'}</dd>
              <dt>Last updated</dt>
              <dd>{fmtDate(rec.updatedAt)}</dd>
            </dl>
          </div>
        </section>

        <div style={{ display: 'grid', gap: '1.5rem' }}>
          <section className="panel" aria-labelledby="status-h">
            <div className="panel__head"><h2 id="status-h">Status</h2></div>
            <form className="panel__body form" onSubmit={(e) => { e.preventDefault(); save({ status: currentStatus }, 'Status updated.'); }}>
              {cfg.decisions && (
                <div className="decision-row">
                  {cfg.decisions.map((d) => (
                    <button key={d.status} type="button" className={`btn btn--sm ${d.tone === 'danger' ? 'btn--danger' : ''}`} disabled={saving || rec.status === d.status} onClick={() => { setDecisionNote(''); setDecision(d); }}>
                      {d.tone === 'danger' ? <CircleX aria-hidden="true" /> : <CircleCheck aria-hidden="true" />} {d.label}
                    </button>
                  ))}
                </div>
              )}
              <div className="field">
                <label htmlFor="status">Update status</label>
                <select id="status" className="select" value={currentStatus} onChange={(e) => setStatus(e.target.value)}>
                  {(meta?.[cfg.statusesKey] || [rec.status]).map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <button type="submit" className="btn btn--sm" disabled={saving || currentStatus === rec.status}>
                {saving && <Loader2 className="spinner" aria-hidden="true" />} Save status
              </button>
              {rec.statusHistory?.length > 0 && (
                <ul className="timeline" aria-label="Status history">
                  {[...rec.statusHistory].reverse().map((h, i) => (
                    <li key={i}>{h.from} → <strong>{h.to}</strong><small style={{ display: 'block' }}>{h.byName} · {fmtDate(h.at)}</small></li>
                  ))}
                </ul>
              )}
            </form>
          </section>

          <section className="panel" aria-labelledby="notes-h">
            <div className="panel__head"><h2 id="notes-h">Internal notes</h2></div>
            <div className="panel__body form">
              {rec.notes?.length ? (
                <ul className="notes">
                  {[...rec.notes].reverse().map((n) => (
                    <li key={n._id} className="note"><p>{n.text}</p><small>{n.authorName} · {fmtDate(n.createdAt)}</small></li>
                  ))}
                </ul>
              ) : <p className="muted" style={{ margin: 0 }}>No notes yet. Notes are visible to administrators only.</p>}
              <form className="form" onSubmit={async (e) => { e.preventDefault(); if (note.trim() && (await save({ note: note.trim() }, 'Note added.'))) setNote(''); }}>
                <div className="field">
                  <label htmlFor="note">Add a note</label>
                  <textarea id="note" className="textarea" style={{ minHeight: 100 }} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Called on 12 March, shared information about the next eye camp." />
                </div>
                <button type="submit" className="btn btn--outline btn--sm" disabled={saving || !note.trim()}>Add note</button>
              </form>
            </div>
          </section>
        </div>
      </div>

      {decision && (
        <ConfirmDialog
          title={`${decision.label}?`}
          message={`Mark ${rec[cfg.idField]} (${rec[cfg.nameField]}) as “${decision.status}”. This is recorded with your name and the time.`}
          confirmLabel={decision.label}
          busyLabel="Saving…"
          confirmClass={decision.tone === 'danger' ? 'btn--danger' : ''}
          busy={saving}
          onConfirm={async () => {
            const body = { status: decision.status, ...(decisionNote.trim() && { note: decisionNote.trim() }) };
            if (await save(body, `Marked ${decision.status}.`)) setDecision(null);
          }}
          onCancel={() => setDecision(null)}
        >
          {decision.help && <p className="muted" style={{ margin: '0.75rem 0 0', fontSize: '0.88rem' }}>{decision.help}</p>}
          <div className="field" style={{ marginTop: '1rem' }}>
            <label htmlFor="decision-note">Internal note (optional)</label>
            <textarea id="decision-note" className="textarea" style={{ minHeight: 80 }} maxLength={2000} value={decisionNote} onChange={(e) => setDecisionNote(e.target.value)} placeholder="e.g. Matched in HDFC statement of 12 March." />
          </div>
        </ConfirmDialog>
      )}

      {confirm && (
        <ConfirmDialog
          title={`Delete ${cfg.singular.toLowerCase()}?`}
          message={`This will permanently delete ${rec[cfg.idField]} and its notes. This cannot be undone.`}
          busy={deleting}
          onConfirm={remove}
          onCancel={() => setConfirm(false)}
        />
      )}
    </>
  );
}
