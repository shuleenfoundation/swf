import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, ExternalLink } from 'lucide-react';
import { useFetch } from '../../hooks/useFetch.js';
import { api } from '../../services/api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { useSiteImages } from '../../context/SiteImagesContext.jsx';
import { Loading, ErrorState, EmptyState } from '../../components/ui/States.jsx';
import Modal, { ConfirmDialog } from '../components/Modal.jsx';
import { AField, aProps } from '../components/FormBits.jsx';
import { ServerError } from '../../components/forms/FormStatus.jsx';
import { useAdminMeta } from '../components/AdminMeta.jsx';

// Mirrors backend/utils/driveImage.js so the preview shows exactly what will be saved.
const DRIVE_ID = /(?:^|\/file\/d\/|[?&]id=|lh3\.googleusercontent\.com\/d\/)([A-Za-z0-9_-]{20,})/;
export function previewUrl(input) {
  const s = String(input || '').trim();
  const m = s.match(DRIVE_ID);
  if (m && (/^[A-Za-z0-9_-]{20,}$/.test(s) || /google(usercontent)?\.com/.test(s))) return `https://drive.google.com/thumbnail?id=${m[1]}&sz=w1600`;
  return /^https:\/\//.test(s) ? s : '';
}

const slotLabel = (slots, key) => {
  const s = slots.find((x) => x.key === key);
  return s ? `${s.page} – ${s.section}` : 'Library (not shown on the website)';
};

function Thumb({ src, alt, size = 72 }) {
  const [bad, setBad] = useState(false);
  if (!src || bad) return <span className="muted" style={{ display: 'inline-grid', placeItems: 'center', width: size, height: size, border: '1px dashed currentColor', borderRadius: 8, fontSize: 11, textAlign: 'center' }}>{src ? 'Not loading' : 'No image'}</span>;
  return <img src={src} alt={alt} width={size} height={size} referrerPolicy="no-referrer" style={{ objectFit: 'cover', borderRadius: 8, display: 'block' }} onError={() => setBad(true)} />;
}

function ImageForm({ initial, slots, onClose, onSaved }) {
  const isNew = !initial._id;
  const [v, setV] = useState({ ...initial, source: initial.driveFileId || initial.url || '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState('idle'); // idle | ok | error
  const set = (k, val) => {
    setV((s) => ({ ...s, [k]: val }));
    if (k === 'source') setPreview('idle');
  };
  // Preview only once typing pauses, so partial URLs are not requested.
  const [src, setSrc] = useState(() => previewUrl(v.source));
  useEffect(() => {
    const t = setTimeout(() => setSrc(previewUrl(v.source)), 500);
    return () => clearTimeout(t);
  }, [v.source]);
  const ratio = slots.find((s) => s.key === v.slot)?.ratio || '4 / 3';

  const submit = async (e) => {
    e.preventDefault();
    if (src && preview === 'error') {
      setErrors({ url: 'This image could not be loaded. For Google Drive files, check that sharing is set to "Anyone with the link".' });
      return;
    }
    setBusy(true);
    setError(null);
    const body = {
      url: v.source, title: v.title, alt: v.alt, description: v.description || '', slot: v.slot || null,
      position: v.position || '50% 50%', order: Number(v.order) || 0, isActive: v.isActive,
    };
    try {
      const res = isNew ? await api.post('/images', body) : await api.patch(`/images/${initial._id}`, body);
      onSaved(res.message);
    } catch (err) {
      setErrors(err.fieldErrors || {});
      setError(err);
      setBusy(false);
    }
  };

  return (
    <Modal title={isNew ? 'Add image' : `Edit: ${initial.title}`} onClose={onClose} wide
      footer={<><button type="button" className="btn btn--outline btn--sm" onClick={onClose}>Cancel</button><button type="submit" form="image-form" className="btn btn--sm" disabled={busy}>{busy ? 'Saving…' : 'Save image'}</button></>}>
      <form id="image-form" className="form" onSubmit={submit} noValidate>
        <ServerError error={error} />
        <AField label="Google Drive link, file ID or https image URL" name="url" errors={errors}
          hint="The file is not uploaded or copied – only its link is saved. Drive files must be shared as “Anyone with the link”.">
          <input className="input" {...aProps('source', v.source, set, errors)} id="a-url" aria-invalid={errors.url ? 'true' : undefined} aria-describedby={errors.url ? 'a-url-error' : undefined} maxLength={500} />
        </AField>
        <div style={{ display: 'grid', gap: '0.5rem' }}>
          <span className="hint">Preview ({ratio.replace(/ /g, '')} crop as shown on the website)</span>
          {src ? (
            <figure className="photo" style={{ '--ratio': ratio, maxWidth: 360, margin: 0 }}>
              <img key={src} src={src} alt="" referrerPolicy="no-referrer" style={{ objectPosition: v.position || '50% 50%' }} onLoad={() => setPreview('ok')} onError={() => setPreview('error')} />
            </figure>
          ) : <p className="muted">Enter a link to see a preview.</p>}
          {preview === 'error' && <p className="field-error" role="alert">This image could not be loaded. Check the link and its sharing permissions.</p>}
        </div>
        <div className="form-row form-row--2">
          <AField label="Title" name="title" errors={errors}><input className="input" {...aProps('title', v.title, set, errors)} maxLength={120} /></AField>
          <AField label="Website section" name="slot" errors={errors}>
            <select className="select" {...aProps('slot', v.slot || '', set, errors)}>
              <option value="">Library (not shown on the website)</option>
              {slots.map((s) => <option key={s.key} value={s.key}>{s.page} – {s.section}</option>)}
            </select>
          </AField>
        </div>
        <AField label="Alt text" name="alt" errors={errors} hint="Describe what the photo shows, for screen-reader users."><input className="input" {...aProps('alt', v.alt, set, errors)} maxLength={250} /></AField>
        <AField label="Description / notes" name="description" errors={errors}><textarea className="textarea" style={{ minHeight: 70 }} {...aProps('description', v.description, set, errors)} maxLength={600} /></AField>
        <div className="form-row form-row--2">
          <AField label="Focal point (crop position)" name="position" errors={errors} hint='Horizontal and vertical, e.g. "50% 60%".'><input className="input" {...aProps('position', v.position, set, errors)} maxLength={9} /></AField>
          <AField label="Display order" name="order" errors={errors}><input className="input" type="number" min={0} max={1000} {...aProps('order', v.order, set, errors)} /></AField>
        </div>
        <label className="switch"><input type="checkbox" checked={v.isActive} onChange={(e) => set('isActive', e.target.checked)} /> Published (shown in the selected section)</label>
      </form>
    </Modal>
  );
}

export default function ImagesAdmin() {
  const meta = useAdminMeta();
  const toast = useToast();
  const { refresh } = useSiteImages();
  const { data, loading, error, reload } = useFetch('/images', { includeInactive: 'true' });
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);
  const slots = meta?.imageSlots || [];
  const changed = () => { reload(); refresh(); };

  const toggle = async (img) => {
    try {
      await api.patch(`/images/${img._id}`, { isActive: !img.isActive });
      toast(`${img.title} ${img.isActive ? 'hidden' : 'published'}.`);
      changed();
    } catch (err) { toast(err.message, 'error'); }
  };
  const remove = async () => {
    setBusy(true);
    try {
      const res = await api.del(`/images/${toDelete._id}`);
      toast(res.message || 'Image removed.');
      setToDelete(null);
      changed();
    } catch (err) { toast(err.message, 'error'); } finally { setBusy(false); }
  };

  const groups = [...slots.map((s) => ({ key: s.key, label: `${s.page} – ${s.section}` })), { key: null, label: 'Library (not shown on the website)' }];

  return (
    <>
      <div className="page-head">
        <div><h1>Images</h1><p>Photos shown on the public website. Images stay in Google Drive – only their links are stored.</p></div>
        <button type="button" className="btn btn--sm" onClick={() => setEditing({ title: '', alt: '', description: '', slot: null, position: '50% 50%', order: 0, isActive: true })} disabled={!slots.length}><Plus aria-hidden="true" /> Add image</button>
      </div>
      {loading && !data && <Loading />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {data && data.length === 0 && <EmptyState title="No images yet" message="Add a Google Drive image link, or run the seed script to load the foundation's photos." />}
      {data && data.length > 0 && groups.map((g) => {
        const items = data.filter((i) => (i.slot || null) === g.key);
        if (g.key && !items.length) {
          return (
            <section key={g.key} className="panel" style={{ marginBottom: '1rem' }} aria-label={g.label}>
              <div className="panel__head"><h2>{g.label}</h2></div>
              <div className="panel__body muted">No image – the designed placeholder panel is shown.</div>
            </section>
          );
        }
        if (!items.length) return null;
        return (
          <section key={g.key || 'library'} className="panel" style={{ marginBottom: '1.5rem' }} aria-label={g.label}>
            <div className="panel__head"><h2>{g.label} <span className="muted" style={{ fontWeight: 400 }}>({items.length})</span></h2></div>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th scope="col">Image</th><th scope="col">Details</th><th scope="col">Published</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead>
                <tbody>
                  {items.map((img) => (
                    <tr key={img._id}>
                      <td><Thumb src={img.url} alt={img.alt} /></td>
                      <td><strong>{img.title}</strong><small className="muted" style={{ display: 'block' }}>{img.alt}</small>{img.driveFileId && <small className="mono">Drive ID: {img.driveFileId}</small>}</td>
                      <td><label className="switch"><input type="checkbox" checked={img.isActive} onChange={() => toggle(img)} aria-label={`Published: ${img.title}`} /> {img.isActive ? 'Yes' : 'Hidden'}</label></td>
                      <td className="nowrap">
                        <a className="icon-btn" href={img.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${img.title}`}><ExternalLink /></a>{' '}
                        <button type="button" className="icon-btn" onClick={() => setEditing(img)} aria-label={`Edit ${img.title}`}><Pencil /></button>{' '}
                        <button type="button" className="icon-btn icon-btn--danger" onClick={() => setToDelete(img)} aria-label={`Delete ${img.title}`}><Trash2 /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}
      {editing && <ImageForm initial={editing} slots={slots} onClose={() => setEditing(null)} onSaved={(msg) => { toast(msg); setEditing(null); changed(); }} />}
      {toDelete && <ConfirmDialog title="Remove image?" message={`“${toDelete.title}” will be removed from the website and the CMS (${slotLabel(slots, toDelete.slot)}). The file in Google Drive is not affected.`} confirmLabel="Remove" busyLabel="Removing…" busy={busy} onConfirm={remove} onCancel={() => setToDelete(null)} />}
    </>
  );
}
