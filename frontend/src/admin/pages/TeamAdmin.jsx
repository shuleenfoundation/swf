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

const photoOf = (m) => m.image?.url || (m.photoUrl ? encodeURI(m.photoUrl) : null);

function MemberForm({ initial, onClose, onSaved }) {
  const isNew = !initial._id;
  const [v, setV] = useState(initial);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k, val) => setV((s) => ({ ...s, [k]: val }));
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const body = { name: v.name, role: v.role, image: v.image?.id || null, order: Number(v.order) || 0, isActive: v.isActive };
    try {
      const res = isNew ? await api.post('/team', body) : await api.patch(`/team/${initial._id}`, body);
      onSaved(res.message);
    } catch (err) {
      setErrors(err.fieldErrors || {});
      setError(err);
      setBusy(false);
    }
  };
  return (
    <Modal title={isNew ? 'Add team member' : `Edit: ${initial.name}`} onClose={onClose} wide
      footer={<><button type="button" className="btn btn--outline btn--sm" onClick={onClose}>Cancel</button><button type="submit" form="member-form" className="btn btn--sm" disabled={busy}>{busy ? 'Saving…' : 'Save team member'}</button></>}>
      <form id="member-form" className="form" onSubmit={submit} noValidate>
        <ServerError error={error} />
        <div className="form-row form-row--2">
          <AField label="Name" name="name" errors={errors} hint="As shown on the website, e.g. Ms. Dipali Mendhe."><input className="input" {...aProps('name', v.name, set, errors)} maxLength={100} /></AField>
          <AField label="Designation" name="role" errors={errors} hint="e.g. Founder & Director."><input className="input" {...aProps('role', v.role, set, errors)} maxLength={100} /></AField>
        </div>
        <ImageField label="Photo" value={v.image} onChange={(img) => set('image', img)} error={errors.image} ratio="4 / 5" pickerTitle="Choose a photo"
          fallbackUrl={v.photoUrl ? encodeURI(v.photoUrl) : null} fallbackNote="This is the photo supplied with the website. Choose or upload a photo to replace it." />
        <AField label="Display order" name="order" errors={errors} hint="Lower numbers appear first."><input className="input" type="number" min={0} max={1000} {...aProps('order', v.order, set, errors)} /></AField>
        <label className="switch"><input type="checkbox" checked={v.isActive} onChange={(e) => set('isActive', e.target.checked)} /> Published (visible on the Our Team page)</label>
      </form>
    </Modal>
  );
}

export default function TeamAdmin() {
  const toast = useToast();
  const { data, loading, error, reload } = useFetch('/team', { includeInactive: 'true' });
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const toggle = async (m) => {
    try {
      await api.patch(`/team/${m._id}`, { isActive: !m.isActive });
      toast(`${m.name} ${m.isActive ? 'hidden' : 'published'}.`);
      reload();
    } catch (err) { toast(err.message, 'error'); }
  };
  const remove = async () => {
    setBusy(true);
    try {
      const res = await api.del(`/team/${toDelete._id}`);
      toast(res.message || 'Team member deleted.');
      setToDelete(null);
      reload();
    } catch (err) { toast(err.message, 'error'); } finally { setBusy(false); }
  };
  const nextOrder = Math.max(0, ...(data || []).map((m) => m.order || 0)) + 1;

  return (
    <>
      <div className="page-head">
        <div><h1>Team Members</h1><p>The leadership team shown on the <a href="/our-team" target="_blank" rel="noopener noreferrer">Our Team</a> page.</p></div>
        <button type="button" className="btn btn--sm" onClick={() => setEditing({ name: '', role: '', image: null, order: nextOrder, isActive: true })}><Plus aria-hidden="true" /> Add team member</button>
      </div>
      <section className="panel">
        {loading && !data && <div className="panel__body"><Loading /></div>}
        {error && <div className="panel__body"><ErrorState error={error} onRetry={reload} /></div>}
        {data && data.length === 0 && <div className="panel__body"><EmptyState title="No team members yet" message="Add the first team member to show them on the Our Team page." /></div>}
        {data && data.length > 0 && (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th scope="col">#</th><th scope="col">Photo</th><th scope="col">Name &amp; designation</th><th scope="col">Status</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead>
              <tbody>
                {data.map((m) => (
                  <tr key={m._id}>
                    <td>{m.order}</td>
                    <td>{photoOf(m) ? <span className="admin-thumb"><img src={photoOf(m)} alt="" loading="lazy" referrerPolicy="no-referrer" /></span> : <span className="muted">No photo</span>}</td>
                    <td><strong>{m.name}</strong><small style={{ marginTop: '0.25rem' }}>{m.role}</small></td>
                    <td><span className={`badge ${m.isActive ? 'badge--done' : 'badge--muted'}`}>{m.isActive ? 'Published' : 'Hidden'}</span></td>
                    <td className="nowrap">
                      <button type="button" className="icon-btn" onClick={() => toggle(m)} aria-label={`${m.isActive ? 'Hide' : 'Publish'} ${m.name}`}>{m.isActive ? <EyeOff /> : <Eye />}</button>{' '}
                      <button type="button" className="icon-btn" onClick={() => setEditing({ ...m, image: m.image ? { id: m.imageId, url: m.image.url, alt: m.image.alt } : null })} aria-label={`Edit ${m.name}`}><Pencil /></button>{' '}
                      <button type="button" className="icon-btn icon-btn--danger" onClick={() => setToDelete(m)} aria-label={`Delete ${m.name}`}><Trash2 /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      {editing && <MemberForm initial={editing} onClose={() => setEditing(null)} onSaved={(msg) => { toast(msg); setEditing(null); reload(); }} />}
      {toDelete && <ConfirmDialog title="Delete team member?" message={`${toDelete.name} will be removed from the Our Team page. Their photo stays in the Media Library.`} busy={busy} onConfirm={remove} onCancel={() => setToDelete(null)} />}
    </>
  );
}
