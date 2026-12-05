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

// Optional detail-page content <-> editable text (initiatives: one per line as "Title | Description | icon").
const detailsToForm = (d = {}) => ({
  dHeading: d.heading || '',
  dIntro: (d.intro || []).join('\n\n'),
  dInitiativesTitle: d.initiativesTitle || '',
  dInitiatives: (d.initiatives || []).map((i) => [i.title, i.text, i.icon].filter((x, n) => x || n < 2).join(' | ').replace(/ \| $/, '')).join('\n'),
  dHelpTitle: d.helpTitle || '',
  dHelp: (d.help || []).join('\n'),
  dClosingTitle: d.closingTitle || '',
  dClosingText: d.closingText || '',
  dTagline: d.tagline || '',
});
const lines = (t) => t.split('\n').map((x) => x.trim()).filter(Boolean);
function formToDetails(v) {
  const details = {
    heading: v.dHeading.trim(),
    intro: v.dIntro.split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean),
    initiativesTitle: v.dInitiativesTitle.trim(),
    initiatives: lines(v.dInitiatives).map((l) => {
      const [title = '', text = '', icon = ''] = l.split('|').map((x) => x.trim());
      return { title, text, icon };
    }),
    helpTitle: v.dHelpTitle.trim(),
    help: lines(v.dHelp),
    closingTitle: v.dClosingTitle.trim(),
    closingText: v.dClosingText.trim(),
    tagline: v.dTagline.trim(),
  };
  const empty = Object.values(details).every((x) => (Array.isArray(x) ? !x.length : !x));
  return empty ? null : details;
}

const slugify = (s) => s.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-').slice(0, 80);

function ServiceForm({ initial, categories, onClose, onSaved }) {
  const isNew = !initial._id;
  const [v, setV] = useState({ ...initial, activitiesText: (initial.activities || []).join('\n'), ...detailsToForm(initial.details || {}) });
  const [fieldErrors, setErrors] = useState({});
  // Errors inside the detail lists (e.g. "details.initiatives.2.title") are shown on the list's field.
  const errors = { ...fieldErrors };
  for (const [k, msg] of Object.entries(fieldErrors)) {
    const m = k.match(/^details\.(\w)(\w*)/);
    const key = m && `d${m[1].toUpperCase()}${m[2]}`; // details.helpTitle -> dHelpTitle (the form field)
    if (key && !errors[key]) errors[key] = msg;
  }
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
    const details = formToDetails(v);
    if (details || initial.details) body.details = details; // null removes previously saved detail content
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
        <fieldset className="pb-fieldset">
          <legend>Detail page content (optional)</legend>
          <p className="hint" style={{ marginTop: 0 }}>Extra sections for this service&apos;s own page. Leave empty to show the standard summary and activities.</p>
          <AField label="Page heading" name="dHeading" errors={errors} hint="Shown instead of the title at the top of the page."><input className="input" {...aProps('dHeading', v.dHeading, set, errors)} maxLength={160} /></AField>
          <AField label="Introduction" name="dIntro" errors={errors} hint="Separate paragraphs with an empty line. Replaces the summary on the service page."><textarea className="textarea" {...aProps('dIntro', v.dIntro, set, errors)} /></AField>
          <AField label="Initiatives heading" name="dInitiativesTitle" errors={errors}><input className="input" {...aProps('dInitiativesTitle', v.dInitiativesTitle, set, errors)} maxLength={120} placeholder="Our Initiatives" /></AField>
          <AField label="Initiatives (one per line)" name="dInitiatives" errors={errors} hint="Title | Description | icon (optional, from the icon list above). Replaces the activities list on the service page."><textarea className="textarea" style={{ minHeight: 140 }} {...aProps('dInitiatives', v.dInitiatives, set, errors)} /></AField>
          <AField label="“How you can help” heading" name="dHelpTitle" errors={errors}><input className="input" {...aProps('dHelpTitle', v.dHelpTitle, set, errors)} maxLength={120} placeholder="How You Can Help" /></AField>
          <AField label="Ways to help (one per line)" name="dHelp" errors={errors}><textarea className="textarea" {...aProps('dHelp', v.dHelp, set, errors)} /></AField>
          <div className="form-row form-row--2">
            <AField label="Closing heading" name="dClosingTitle" errors={errors}><input className="input" {...aProps('dClosingTitle', v.dClosingTitle, set, errors)} maxLength={160} /></AField>
            <AField label="Tagline" name="dTagline" errors={errors} hint="Shown under the foundation name."><input className="input" {...aProps('dTagline', v.dTagline, set, errors)} maxLength={120} /></AField>
          </div>
          <AField label="Closing message" name="dClosingText" errors={errors}><textarea className="textarea" style={{ minHeight: 70 }} {...aProps('dClosingText', v.dClosingText, set, errors)} maxLength={600} /></AField>
        </fieldset>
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
