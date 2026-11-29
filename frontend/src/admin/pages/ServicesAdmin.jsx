import { useState } from 'react';
import { Plus, Pencil, Trash2, ExternalLink } from 'lucide-react';
import { useFetch } from '../../hooks/useFetch.js';
import { api } from '../../services/api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { Loading, ErrorState, EmptyState } from '../../components/ui/States.jsx';
import Icon, { ICONS } from '../../components/ui/Icon.jsx';
import Modal, { ConfirmDialog } from '../components/Modal.jsx';
import { AField, aProps } from '../components/FormBits.jsx';
import { ServerError } from '../../components/forms/FormStatus.jsx';
import { useAdminMeta } from '../components/AdminMeta.jsx';

const slugify = (s) => s.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-').slice(0, 80);

function ServiceForm({ initial, categories, onClose, onSaved }) {
  const isNew = !initial._id;
  const [v, setV] = useState({ ...initial, activitiesText: (initial.activities || []).join('\n') });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k, val) => setV((s) => ({ ...s, [k]: val, ...(k === 'title' && isNew && !s.slugTouched ? { slug: slugify(val) } : {}), ...(k === 'slug' ? { slugTouched: true } : {}) }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const body = {
      slug: v.slug, category: v.category, title: v.title, summary: v.summary, icon: v.icon,
      order: Number(v.order) || 0, isActive: v.isActive,
      activities: v.activitiesText.split('\n').map((x) => x.trim()).filter(Boolean),
    };
    try {
      const res = isNew ? await api.post('/services', body) : await api.patch(`/services/${initial._id}`, body);
      onSaved(res.message);
    } catch (err) {
      setErrors(err.fieldErrors || {});
      setError(err);
      setBusy(false);
    }
  };

  return (
    <Modal title={isNew ? 'Add service' : `Edit: ${initial.title}`} onClose={onClose} wide
      footer={<><button type="button" className="btn btn--outline btn--sm" onClick={onClose}>Cancel</button><button type="submit" form="service-form" className="btn btn--sm" disabled={busy}>{busy ? 'Saving…' : 'Save service'}</button></>}>
      <form id="service-form" className="form" onSubmit={submit} noValidate>
        <ServerError error={error} />
        <AField label="Title" name="title" errors={errors}><input className="input" {...aProps('title', v.title, set, errors)} maxLength={120} /></AField>
        <div className="form-row form-row--2">
          <AField label="URL slug" name="slug" errors={errors} hint="Lowercase letters, numbers and hyphens."><input className="input" {...aProps('slug', v.slug, set, errors)} maxLength={80} /></AField>
          <AField label="Category" name="category" errors={errors}>
            <select className="select" {...aProps('category', v.category, set, errors)}>
              {categories.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
            </select>
          </AField>
        </div>
        <AField label="Summary" name="summary" errors={errors}><textarea className="textarea" style={{ minHeight: 90 }} {...aProps('summary', v.summary, set, errors)} maxLength={600} /></AField>
        <AField label="Activities (one per line)" name="activities" errors={errors}><textarea className="textarea" {...aProps('activitiesText', v.activitiesText, set, errors)} /></AField>
        <div className="form-row form-row--2">
          <AField label="Icon" name="icon" errors={errors}>
            <select className="select" {...aProps('icon', v.icon, set, errors)}>
              {Object.keys(ICONS).map((k) => <option key={k} value={k}>{k}</option>)}
            </select>
          </AField>
          <AField label="Display order" name="order" errors={errors}><input className="input" type="number" min={0} max={1000} {...aProps('order', v.order, set, errors)} /></AField>
        </div>
        <label className="switch"><input type="checkbox" checked={v.isActive} onChange={(e) => set('isActive', e.target.checked)} /> Published (visible on the website)</label>
      </form>
    </Modal>
  );
}

export default function ServicesAdmin() {
  const meta = useAdminMeta();
  const toast = useToast();
  const { data, loading, error, reload } = useFetch('/services', { includeInactive: 'true' });
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);
  const categories = meta?.serviceCategories || [];

  const toggle = async (s) => {
    try {
      await api.patch(`/services/${s._id}`, { isActive: !s.isActive });
      toast(`${s.title} ${s.isActive ? 'hidden' : 'published'}.`);
      reload();
    } catch (err) { toast(err.message, 'error'); }
  };
  const remove = async () => {
    setBusy(true);
    try {
      await api.del(`/services/${toDelete._id}`);
      toast('Service deleted.');
      setToDelete(null);
      reload();
    } catch (err) { toast(err.message, 'error'); } finally { setBusy(false); }
  };

  return (
    <>
      <div className="page-head">
        <div><h1>Services</h1><p>Programmes shown on the Our Services page and individual service pages.</p></div>
        <button type="button" className="btn btn--sm" onClick={() => setEditing({ title: '', slug: '', category: categories[0]?.key || 'healthcare', summary: '', activities: [], icon: 'heart-handshake', order: 0, isActive: true })} disabled={!categories.length}><Plus aria-hidden="true" /> Add service</button>
      </div>
      {loading && !data && <Loading />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {data && data.length === 0 && <EmptyState title="No services yet" message="Add a service or run the seed script to load the official programme list." />}
      {data && categories.map((cat) => {
        const items = data.filter((s) => s.category === cat.key);
        return (
          <section key={cat.key} className="panel" style={{ marginBottom: '1.5rem' }} aria-labelledby={`c-${cat.key}`}>
            <div className="panel__head"><h2 id={`c-${cat.key}`}>{cat.label} <span className="muted" style={{ fontWeight: 400 }}>({items.length})</span></h2></div>
            {items.length === 0 ? <div className="panel__body muted">No services in this category.</div> : (
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th scope="col">Service</th><th scope="col">Activities</th><th scope="col">Order</th><th scope="col">Published</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead>
                  <tbody>
                    {items.map((s) => (
                      <tr key={s._id}>
                        <td style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                          <span className="icon-badge icon-badge--sm"><Icon name={s.icon} /></span>
                          <span><strong>{s.title}</strong><small className="mono">/{s.slug}</small></span>
                        </td>
                        <td>{s.activities.length}</td>
                        <td>{s.order}</td>
                        <td><label className="switch"><input type="checkbox" checked={s.isActive} onChange={() => toggle(s)} aria-label={`Published: ${s.title}`} /> {s.isActive ? 'Yes' : 'Hidden'}</label></td>
                        <td className="nowrap">
                          <a className="icon-btn" href={`/our-services/${s.slug}`} target="_blank" rel="noopener noreferrer" aria-label={`View ${s.title} on website`}><ExternalLink /></a>{' '}
                          <button type="button" className="icon-btn" onClick={() => setEditing(s)} aria-label={`Edit ${s.title}`}><Pencil /></button>{' '}
                          <button type="button" className="icon-btn icon-btn--danger" onClick={() => setToDelete(s)} aria-label={`Delete ${s.title}`}><Trash2 /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        );
      })}
      {editing && <ServiceForm initial={editing} categories={categories} onClose={() => setEditing(null)} onSaved={(msg) => { toast(msg); setEditing(null); reload(); }} />}
      {toDelete && <ConfirmDialog title="Delete service?" message={`“${toDelete.title}” will be removed from the website permanently. Consider hiding it instead.`} busy={busy} onConfirm={remove} onCancel={() => setToDelete(null)} />}
    </>
  );
}
