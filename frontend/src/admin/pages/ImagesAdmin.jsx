import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, ExternalLink } from 'lucide-react';
import { useFetch } from '../../hooks/useFetch.js';
import { api } from '../../services/api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSiteImages } from '../../context/SiteImagesContext.jsx';
import { Loading, ErrorState, EmptyState } from '../../components/ui/States.jsx';
import Modal, { ConfirmDialog } from '../components/Modal.jsx';
import { AField, aProps } from '../components/FormBits.jsx';
import { ServerError } from '../../components/forms/FormStatus.jsx';
import { useAdminMeta } from '../components/AdminMeta.jsx';

// Mirrors backend/utils/driveImage.js: the same file ID and display URL the server will save.
const ID = '[A-Za-z0-9_-]{20,}';
const DRIVE_PATTERNS = [
  new RegExp(`^(${ID})$`),
  new RegExp(`drive\\.google\\.com/file/d/(${ID})`),
  new RegExp(`drive\\.google\\.com/(?:open|uc|thumbnail)\\?(?:.*&)?id=(${ID})`),
  new RegExp(`drive\\.usercontent\\.google\\.com/.*[?&]id=(${ID})`),
  new RegExp(`lh3\\.googleusercontent\\.com/d/(${ID})`),
];
export function driveFileId(input) {
  const s = String(input || '').trim();
  for (const re of DRIVE_PATTERNS) {
    const m = s.match(re);
    if (m) return m[1];
  }
  return null;
}
export const displayUrl = (id) => `https://drive.google.com/thumbnail?id=${id}&sz=w1600`;
const DELETE_ROLES = ['superadmin', 'admin'];
const RATIOS = ['1 / 1', '4 / 5', '3 / 4', '4 / 3', '3 / 2', '16 / 10', '16 / 9'];
const ALIGN_LABELS = { start: 'Left', center: 'Centre', end: 'Right' };

function useSections(meta) {
  const { data: services } = useFetch('/services', { includeInactive: 'true' });
  const pages = meta?.imagePages || [];
  const fixed = meta?.imageSections || [];
  const serviceSections = (services || []).map((s) => ({ page: 'service', section: s.slug, label: s.title, ratio: meta?.serviceImageRatio || '16 / 10' }));
  const sectionsFor = (page) => (page === 'service' ? serviceSections : fixed.filter((s) => s.page === page));
  const find = (page, section) => sectionsFor(page).find((s) => s.section === section);
  return { pages, sectionsFor, find };
}

function Thumb({ src, alt, size = 72 }) {
  const [bad, setBad] = useState(false);
  if (!src || bad) return <span className="muted" style={{ display: 'inline-grid', placeItems: 'center', width: size, height: size, border: '1px dashed currentColor', borderRadius: 8, fontSize: 11, textAlign: 'center' }}>{src ? 'Not loading' : 'No image'}</span>;
  return <img src={src} alt={alt} width={size} height={size} loading="lazy" referrerPolicy="no-referrer" style={{ objectFit: 'cover', borderRadius: 8, display: 'block' }} onError={() => setBad(true)} />;
}

function ImageForm({ initial, sections, onClose, onSaved }) {
  const isNew = !initial._id;
  const [v, setV] = useState({
    fit: 'cover', align: 'center', ...initial, maxWidth: initial.maxWidth ?? '', ratio: initial.ratio || '', mobileUrl: initial.mobileUrl || '',
    source: initial.driveFileId ? `https://drive.google.com/file/d/${initial.driveFileId}/view` : '',
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [loadState, setLoadState] = useState({ src: '', state: 'loading' }); // result of loading the current preview URL
  const set = (k, val) => setV((s) => ({ ...s, [k]: val, ...(k === 'page' ? { section: '' } : {}) }));

  // Validate the link and preview it once typing pauses (partial URLs are never requested).
  const [fileId, setFileId] = useState(() => driveFileId(v.source));
  useEffect(() => {
    const t = setTimeout(() => setFileId(driveFileId(v.source)), 400);
    return () => clearTimeout(t);
  }, [v.source]);
  // Uploaded images (Media Library) keep their file; only their placement and text are edited here.
  const isUpload = initial.source === 'upload';
  const src = isUpload ? initial.url : fileId ? displayUrl(fileId) : '';
  // Status is tied to the URL it was measured for, so a stale result can never enable Save.
  const preview = !src ? 'idle' : loadState.src === src ? loadState.state : 'loading';
  // Catches images that were already cached (their load event can fire before React attaches onLoad).
  const markLoaded = (img) => {
    if (img?.complete && img.naturalWidth > 0 && preview !== 'ok') setLoadState({ src, state: 'ok' });
  };
  const typed = v.source.trim();
  const linkInvalid = typed && !driveFileId(typed);
  const placement = sections.find(v.page, v.section);
  const designedRatio = placement?.ratio || '4 / 3';
  const ratio = v.ratio || designedRatio;
  const canSave = !busy && preview === 'ok' && (isUpload || fileId === driveFileId(v.source));

  const submit = async (e) => {
    e.preventDefault();
    if (!canSave) return;
    setBusy(true);
    setError(null);
    const body = {
      ...(isUpload ? {} : { url: v.source }), title: v.title, alt: v.alt, description: v.description || '', page: v.page || null, section: v.section || null,
      position: v.position || '50% 50%', order: Number(v.order) || 0, isActive: v.isActive,
      fit: v.fit, align: v.align, maxWidth: v.maxWidth === '' ? null : v.maxWidth, ratio: v.ratio || null, mobileUrl: v.mobileUrl.trim() || null,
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

  const status = linkInvalid
    ? <p className="field-error" role="alert">This is not a Google Drive file link. Open the image in Drive, choose Share → Copy link, and paste it here.</p>
    : preview === 'loading' ? <p className="hint" role="status">Checking the image…</p>
    : preview === 'error' ? <p className="field-error" role="alert">This image cannot be displayed. In Google Drive, set sharing to “Anyone with the link – Viewer”, or check the link.</p>
    : preview === 'ok' ? <p className="hint" role="status">✓ Image is accessible and ready to save.</p> : null;

  return (
    <Modal title={isNew ? 'Add website image' : `Edit: ${initial.title}`} onClose={onClose} wide
      footer={<><button type="button" className="btn btn--outline btn--sm" onClick={onClose}>Cancel</button><button type="submit" form="image-form" className="btn btn--sm" disabled={!canSave}>{busy ? 'Saving…' : 'Save image'}</button></>}>
      <form id="image-form" className="form" onSubmit={submit} noValidate>
        <ServerError error={error} />
        {isUpload ? (
          <p className="hint" style={{ margin: 0 }}>Uploaded image ({initial.fileName || 'file'}). To change the file, use Replace file in the Media Library.</p>
        ) : (
          <AField label="Google Drive image link" name="url" errors={errors}
            hint="Paste the Drive share link (or file ID). The image is not uploaded or copied – only its link is saved.">
            <input className="input" {...aProps('source', v.source, set, errors)} id="a-url" aria-invalid={errors.url || linkInvalid ? 'true' : undefined} aria-describedby={errors.url ? 'a-url-error' : undefined} maxLength={500} placeholder="https://drive.google.com/file/d/…/view" />
          </AField>
        )}
        {status}
        {fileId && (
          <dl className="mono" style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '0.25rem 0.75rem', fontSize: 13, margin: 0 }}>
            <dt>Drive file ID</dt><dd style={{ margin: 0, wordBreak: 'break-all' }} data-testid="file-id">{fileId}</dd>
            <dt>Display URL</dt><dd style={{ margin: 0, wordBreak: 'break-all' }}>{src}</dd>
          </dl>
        )}
        {src && (
          <figure className={`photo${v.fit === 'contain' ? ' photo--contain' : ''}`} style={{ '--ratio': ratio, maxWidth: 380, margin: 0 }}>
            <img key={src} ref={markLoaded} src={src} alt={v.alt || 'Preview'} referrerPolicy="no-referrer" style={{ objectPosition: v.position || '50% 50%', objectFit: v.fit }} onLoad={() => setLoadState({ src, state: 'ok' })} onError={() => setLoadState({ src, state: 'error' })} />
          </figure>
        )}
        {src && <span className="hint">Preview cropped as it will appear{placement ? ` (${placement.label})` : ''}.</span>}

        <AField label="Image title" name="title" errors={errors}><input className="input" {...aProps('title', v.title, set, errors)} maxLength={120} /></AField>
        <AField label="Alt text" name="alt" errors={errors} hint="Describe what the photo shows, for people using screen readers. Do not start with “Image of”.">
          <input className="input" {...aProps('alt', v.alt, set, errors)} maxLength={250} />
        </AField>
        <AField label="Description / notes" name="description" errors={errors}><textarea className="textarea" style={{ minHeight: 70 }} {...aProps('description', v.description, set, errors)} maxLength={600} /></AField>
        <div className="form-row form-row--2">
          <AField label="Website page" name="page" errors={errors}>
            <select className="select" {...aProps('page', v.page || '', set, errors)}>
              <option value="">Not placed (library)</option>
              {sections.pages.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
            </select>
          </AField>
          <AField label="Website section" name="section" errors={errors}>
            <select className="select" {...aProps('section', v.section || '', set, errors)} disabled={!v.page}>
              <option value="">{v.page ? 'Choose a section…' : '—'}</option>
              {sections.sectionsFor(v.page).map((s) => <option key={s.section} value={s.section}>{s.label}</option>)}
            </select>
          </AField>
        </div>
        <div className="form-row form-row--2">
          <AField label="Focal point (crop position)" name="position" errors={errors} hint='Horizontal and vertical, e.g. "50% 60%" keeps faces in view.'><input className="input" {...aProps('position', v.position, set, errors)} maxLength={9} /></AField>
          <AField label="Display order" name="order" errors={errors}><input className="input" type="number" min={0} max={1000} {...aProps('order', v.order, set, errors)} /></AField>
        </div>
        <fieldset className="fieldset" style={{ border: 0, padding: 0, margin: 0, display: 'grid', gap: '0.75rem' }}>
          <legend style={{ fontWeight: 600, marginBottom: '0.25rem' }}>Display on the page</legend>
          <span className="hint">Leave these at their defaults to show the photo exactly as the page was designed.{initial.width ? ` File size: ${initial.width} × ${initial.height} px.` : ''}</span>
          <div className="form-row form-row--2">
            <AField label="Fit" name="fit" errors={errors} hint="Cover fills the frame (may crop). Contain shows the whole photo.">
              <select className="select" {...aProps('fit', v.fit, set, errors)}><option value="cover">Cover (fill the frame)</option><option value="contain">Contain (whole photo)</option></select>
            </AField>
            <AField label="Frame shape (width / height)" name="ratio" errors={errors}>
              <select className="select" {...aProps('ratio', v.ratio, set, errors)}>
                <option value="">Designed default ({designedRatio})</option>
                {RATIOS.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </AField>
          </div>
          <div className="form-row form-row--2">
            <AField label="Maximum width (px)" name="maxWidth" errors={errors} hint="Empty = full width of its column (120–2000).">
              <input className="input" type="number" min={120} max={2000} placeholder="Full width" {...aProps('maxWidth', v.maxWidth, set, errors)} />
            </AField>
            <AField label="Alignment" name="align" errors={errors} hint="Applies when a maximum width is set.">
              <select className="select" {...aProps('align', v.align, set, errors)}>{Object.entries(ALIGN_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
            </AField>
          </div>
          <AField label="Mobile image (optional)" name="mobileUrl" errors={errors} hint="A different photo for phones (Google Drive link or Media Library image URL). Empty = the same photo.">
            <input className="input" {...aProps('mobileUrl', v.mobileUrl, set, errors)} maxLength={500} placeholder="https://drive.google.com/file/d/…/view" />
          </AField>
        </fieldset>
        <label className="switch"><input type="checkbox" checked={v.isActive} onChange={(e) => set('isActive', e.target.checked)} /> Published (visible on the website)</label>
      </form>
    </Modal>
  );
}

export default function ImagesAdmin() {
  const meta = useAdminMeta();
  const toast = useToast();
  const { admin } = useAuth();
  const { refresh } = useSiteImages();
  const sections = useSections(meta);
  const { data, loading, error, reload } = useFetch('/images', { includeInactive: 'true' });
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);
  const canDelete = DELETE_ROLES.includes(admin?.role);
  const changed = () => { reload(); refresh(); };
  const where = (img) => {
    if (!img.page) return 'Not placed (library)';
    const page = sections.pages.find((p) => p.key === img.page)?.label || img.page;
    return `${page} – ${sections.find(img.page, img.section)?.label || img.section}`;
  };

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

  const groups = [...sections.pages.map((p) => ({ key: p.key, label: p.label })), { key: null, label: 'Not placed (library)' }];

  return (
    <>
      <div className="page-head">
        <div><h1>Website Images</h1><p>Photos shown on the public website. Images stay in Google Drive – only their links and descriptions are stored.</p></div>
        <button type="button" className="btn btn--sm" onClick={() => setEditing({ title: '', alt: '', description: '', page: '', section: '', position: '50% 50%', order: 0, isActive: true })} disabled={!sections.pages.length}><Plus aria-hidden="true" /> Add image</button>
      </div>
      {loading && !data && <Loading />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {data && data.length === 0 && <EmptyState title="No images yet" message="Add a Google Drive image link, or run the seed script to load the foundation's photos." />}
      {data && data.length > 0 && groups.map((g) => {
        const items = data.filter((i) => (i.page || null) === g.key);
        if (!items.length) return null;
        return (
          <section key={g.key || 'library'} className="panel" style={{ marginBottom: '1.5rem' }} aria-label={g.label}>
            <div className="panel__head"><h2>{g.label} <span className="muted" style={{ fontWeight: 400 }}>({items.length})</span></h2></div>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th scope="col">Image</th><th scope="col">Details</th><th scope="col">Section</th><th scope="col">Order</th><th scope="col">Published</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead>
                <tbody>
                  {items.map((img) => (
                    <tr key={img._id}>
                      <td><Thumb src={img.url} alt={img.alt} /></td>
                      <td><strong>{img.title}</strong><small className="muted" style={{ display: 'block' }}>{img.alt}</small><small className="mono">{img.driveFileId ? `Drive ID: ${img.driveFileId}` : img.fileName}</small>{img.width ? <small className="muted" style={{ display: 'block' }}>{img.width} × {img.height} px · {img.fit === 'contain' ? 'contain' : 'cover'}{img.ratio ? ` · ${img.ratio}` : ''}{img.maxWidth ? ` · max ${img.maxWidth}px` : ''}{img.mobileUrl ? ' · mobile image' : ''}</small> : null}</td>
                      <td>{img.page ? where(img).split(' – ').slice(1).join(' – ') : '—'}</td>
                      <td>{img.order}</td>
                      <td><label className="switch"><input type="checkbox" checked={img.isActive} onChange={() => toggle(img)} aria-label={`Published: ${img.title}`} /> {img.isActive ? 'Yes' : 'Hidden'}</label></td>
                      <td className="nowrap">
                        <a className="icon-btn" href={img.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${img.title}`}><ExternalLink /></a>{' '}
                        <button type="button" className="icon-btn" onClick={() => setEditing(img)} aria-label={`Edit ${img.title}`}><Pencil /></button>{' '}
                        {canDelete && <button type="button" className="icon-btn icon-btn--danger" onClick={() => setToDelete(img)} aria-label={`Delete ${img.title}`}><Trash2 /></button>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}
      {editing && <ImageForm initial={editing} sections={sections} onClose={() => setEditing(null)} onSaved={(msg) => { toast(msg); setEditing(null); changed(); }} />}
      {toDelete && <ConfirmDialog title="Remove image?" message={`“${toDelete.title}” (${where(toDelete)}) will be removed from the website and the CMS. The file in Google Drive is not affected.`} confirmLabel="Remove" busyLabel="Removing…" busy={busy} onConfirm={remove} onCancel={() => setToDelete(null)} />}
    </>
  );
}
