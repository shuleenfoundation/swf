import { useState } from 'react';
import { Plus, Pencil, Trash2, Eye, EyeOff } from 'lucide-react';
import { useFetch } from '../../hooks/useFetch.js';
import { api } from '../../services/api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { Loading, ErrorState, EmptyState } from '../../components/ui/States.jsx';
import Modal, { ConfirmDialog } from '../components/Modal.jsx';
import { AField, aProps } from '../components/FormBits.jsx';
import ImageField from '../components/ImageField.jsx';
import { ServerError } from '../../components/forms/FormStatus.jsx';

const formatDate = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '—');

function ActivityForm({ initial, onClose, onSaved }) {
  const isNew = !initial._id;
  const [v, setV] = useState(initial);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k, val) => setV((s) => ({ ...s, [k]: val }));
  const submit = async (e) => {
    e.preventDefault();
    if (!v.image) { setErrors({ image: 'Please choose an image.' }); return; }
    setBusy(true);
    const body = { title: v.title, description: v.description, date: v.date || '', image: v.image.id, isActive: v.isActive };
    try {
      const res = isNew ? await api.post('/activities', body) : await api.patch(`/activities/${initial._id}`, body);
      onSaved(res.message);
    } catch (err) {
      setErrors(err.fieldErrors || {});
      setError(err);
      setBusy(false);
    }
  };
  return (
    <Modal title={isNew ? 'Add activity or event' : `Edit: ${initial.title}`} onClose={onClose} wide
      footer={<><button type="button" className="btn btn--outline btn--sm" onClick={onClose}>Cancel</button><button type="submit" form="activity-form" className="btn btn--sm" disabled={busy}>{busy ? 'Saving…' : 'Save activity'}</button></>}>
      <form id="activity-form" className="form" onSubmit={submit} noValidate>
        <ServerError error={error} />
        <div className="form-row form-row--2">
          <AField label="Title" name="title" errors={errors}><input className="input" {...aProps('title', v.title, set, errors)} maxLength={120} /></AField>
          <AField label="Date (optional)" name="date" errors={errors}><input className="input" type="date" {...aProps('date', v.date, set, errors)} /></AField>
        </div>
        <AField label="Short description" name="description" errors={errors} hint="A sentence or two about the activity or event."><textarea className="textarea" style={{ minHeight: 110 }} {...aProps('description', v.description, set, errors)} maxLength={1000} /></AField>
        <ImageField label="Image" required value={v.image} onChange={(img) => { set('image', img); setErrors((x) => ({ ...x, image: undefined })); }} error={errors.image} ratio="16 / 10" pickerTitle="Choose an image for this activity" />
        <label className="switch"><input type="checkbox" checked={v.isActive} onChange={(e) => set('isActive', e.target.checked)} /> Published (visible on the Our Team page)</label>
      </form>
    </Modal>
  );
}

export default function ActivitiesAdmin() {
  const toast = useToast();
  const { data, loading, error, reload } = useFetch('/activities', { includeInactive: 'true' });
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const toggle = async (a) => {
    try {
      await api.patch(`/activities/${a._id}`, { isActive: !a.isActive });
      toast(`“${a.title}” ${a.isActive ? 'hidden' : 'published'}.`);
      reload();
    } catch (err) { toast(err.message, 'error'); }
  };
  const remove = async () => {
    setBusy(true);
    try {
      const res = await api.del(`/activities/${toDelete._id}`);
      toast(res.message || 'Activity deleted.');
      setToDelete(null);
      reload();
    } catch (err) { toast(err.message, 'error'); } finally { setBusy(false); }
  };

  return (
    <>
      <div className="page-head">
        <div><h1>Activities &amp; Events</h1><p>Shown below the team on the <a href="/our-team" target="_blank" rel="noopener noreferrer">Our Team</a> page, newest first.</p></div>
        <button type="button" className="btn btn--sm" onClick={() => setEditing({ title: '', description: '', date: '', image: null, isActive: true })}><Plus aria-hidden="true" /> Add activity</button>
      </div>
      <section className="panel">
        {loading && !data && <div className="panel__body"><Loading /></div>}
        {error && <div className="panel__body"><ErrorState error={error} onRetry={reload} /></div>}
        {data && data.length === 0 && <div className="panel__body"><EmptyState title="No activities yet" message="Add an activity or event with a photo to show it on the Our Team page." /></div>}
        {data && data.length > 0 && (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th scope="col">Image</th><th scope="col">Activity</th><th scope="col">Date</th><th scope="col">Status</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead>
              <tbody>
                {data.map((a) => (
                  <tr key={a._id}>
                    <td>{a.image ? <span className="admin-thumb admin-thumb--wide"><img src={a.image.url} alt="" loading="lazy" referrerPolicy="no-referrer" /></span> : <span className="muted">Missing</span>}</td>
                    <td><strong>{a.title}</strong>{a.description && <small style={{ marginTop: '0.25rem' }}>{a.description.length > 140 ? `${a.description.slice(0, 140)}…` : a.description}</small>}</td>
                    <td className="nowrap">{formatDate(a.date)}</td>
                    <td><span className={`badge ${a.isActive ? 'badge--done' : 'badge--muted'}`}>{a.isActive ? 'Published' : 'Hidden'}</span></td>
                    <td className="nowrap">
                      <button type="button" className="icon-btn" onClick={() => toggle(a)} aria-label={`${a.isActive ? 'Hide' : 'Publish'} ${a.title}`}>{a.isActive ? <EyeOff /> : <Eye />}</button>{' '}
                      <button type="button" className="icon-btn" onClick={() => setEditing({ ...a, date: a.date ? a.date.slice(0, 10) : '', image: a.image ? { id: a.imageId, url: a.image.url, alt: a.image.alt } : null })} aria-label={`Edit ${a.title}`}><Pencil /></button>{' '}
                      <button type="button" className="icon-btn icon-btn--danger" onClick={() => setToDelete(a)} aria-label={`Delete ${a.title}`}><Trash2 /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      {editing && <ActivityForm initial={editing} onClose={() => setEditing(null)} onSaved={(msg) => { toast(msg); setEditing(null); reload(); }} />}
      {toDelete && <ConfirmDialog title="Delete activity?" message={`“${toDelete.title}” will be removed from the Our Team page. Its image stays in the Media Library.`} busy={busy} onConfirm={remove} onCancel={() => setToDelete(null)} />}
    </>
  );
}
