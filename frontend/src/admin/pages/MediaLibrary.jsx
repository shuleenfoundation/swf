import { useMemo, useRef, useState } from 'react';
import { Upload, Link2, Pencil, Trash2, ExternalLink, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useFetch } from '../../hooks/useFetch.js';
import { api } from '../../services/api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSiteImages } from '../../context/SiteImagesContext.jsx';
import { Loading, ErrorState, EmptyState } from '../../components/ui/States.jsx';
import Modal, { ConfirmDialog } from '../components/Modal.jsx';
import { AField, aProps } from '../components/FormBits.jsx';
import { ServerError } from '../../components/forms/FormStatus.jsx';
import { ACCEPT, formatBytes, formatDate, uploadFiles } from '../components/mediaUtils.js';

const DELETE_ROLES = ['superadmin', 'admin'];

function MediaThumb({ item, size = '100%' }) {
  const [bad, setBad] = useState(false);
  return (
    <div className="media-thumb" style={{ width: size }}>
      {bad ? <span className="media-thumb__bad">Image not loading</span> : <img src={item.url} alt={item.alt || ''} loading="lazy" referrerPolicy="no-referrer" onError={() => setBad(true)} />}
    </div>
  );
}

function EditMedia({ item, folders, onClose, onSaved }) {
  const toast = useToast();
  const [v, setV] = useState({ title: item.title || '', alt: item.alt || '', description: item.description || '', folder: item.folder || 'General', link: item.driveFileId ? `https://drive.google.com/file/d/${item.driveFileId}/view` : '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(item.url);
  const fileRef = useRef(null);
  const set = (k, val) => setV((s) => ({ ...s, [k]: val }));

  const replace = async (file) => {
    if (!file) return;
    setBusy(true);
    try {
      const res = await api.upload(`/cms/media/${item._id}/file`, file, { method: 'PUT' });
      setPreview(res.data.url);
      toast('Image replaced. Every section using it now shows the new file.');
    } catch (err) { setError(err); } finally { setBusy(false); }
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const body = { title: v.title, alt: v.alt, description: v.description, folder: v.folder || 'General' };
    if (item.source !== 'upload' && v.link && !v.link.includes(item.driveFileId)) body.url = v.link;
    try {
      const res = await api.patch(`/images/${item._id}`, body);
      onSaved(res.message);
    } catch (err) {
      setErrors(err.fieldErrors || {});
      setError(err);
      setBusy(false);
    }
  };

  return (
    <Modal title={`Edit image: ${item.title}`} onClose={onClose} wide
      footer={<><button type="button" className="btn btn--outline btn--sm" onClick={onClose}>Cancel</button><button type="submit" form="media-form" className="btn btn--sm" disabled={busy}>{busy ? 'Saving…' : 'Save details'}</button></>}>
      <form id="media-form" className="form" onSubmit={submit} noValidate>
        <ServerError error={error} />
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 220px) 1fr', gap: '1.25rem', alignItems: 'start' }} className="media-edit">
          <div>
            <MediaThumb item={{ ...item, url: preview }} />
            {item.source === 'upload' && (
              <>
                <input ref={fileRef} type="file" accept={ACCEPT} hidden onChange={(e) => replace(e.target.files?.[0])} />
                <button type="button" className="btn btn--outline btn--sm" style={{ marginTop: '0.75rem', width: '100%' }} onClick={() => fileRef.current?.click()} disabled={busy}><Upload aria-hidden="true" /> Replace file</button>
              </>
            )}
            <p className="hint" style={{ marginTop: '0.5rem' }}>{item.source === 'upload' ? `${item.fileName || 'Uploaded file'} · ${formatBytes(item.fileSize)}` : 'Google Drive image'} · added {formatDate(item.createdAt)}</p>
          </div>
          <div style={{ display: 'grid', gap: '0.25rem' }}>
            <AField label="Title" name="title" errors={errors}><input className="input" {...aProps('title', v.title, set, errors)} maxLength={120} /></AField>
            <AField label="Alt text" name="alt" errors={errors} hint="Describe what the photo shows, for people using screen readers."><input className="input" {...aProps('alt', v.alt, set, errors)} maxLength={250} /></AField>
            <AField label="Folder / category" name="folder" errors={errors}>
              <input className="input" list="media-folders" {...aProps('folder', v.folder, set, errors)} maxLength={40} />
              <datalist id="media-folders">{folders.map((f) => <option key={f} value={f} />)}</datalist>
            </AField>
            <AField label="Description / notes" name="description" errors={errors}><textarea className="textarea" style={{ minHeight: 70 }} {...aProps('description', v.description, set, errors)} maxLength={600} /></AField>
            {item.source !== 'upload' && <AField label="Google Drive link" name="url" errors={errors} hint="Paste a new Drive link to replace this image."><input className="input" {...aProps('link', v.link, set, errors)} id="a-url" maxLength={500} /></AField>}
          </div>
        </div>
      </form>
    </Modal>
  );
}

function AddDrive({ folders, onClose, onSaved }) {
  const [v, setV] = useState({ link: '', title: '', alt: '', folder: 'General' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k, val) => setV((s) => ({ ...s, [k]: val }));
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await api.post('/images', { url: v.link, title: v.title, alt: v.alt, folder: v.folder || 'General', isActive: true });
      onSaved(res.message);
    } catch (err) { setErrors(err.fieldErrors || {}); setError(err); setBusy(false); }
  };
  return (
    <Modal title="Add image from Google Drive" onClose={onClose}
      footer={<><button type="button" className="btn btn--outline btn--sm" onClick={onClose}>Cancel</button><button type="submit" form="drive-form" className="btn btn--sm" disabled={busy}>{busy ? 'Adding…' : 'Add image'}</button></>}>
      <form id="drive-form" className="form" onSubmit={submit} noValidate>
        <ServerError error={error} />
        <AField label="Google Drive link" name="url" errors={errors} hint="The file must be shared as “Anyone with the link – Viewer”. Only the link is saved."><input className="input" {...aProps('link', v.link, set, errors)} id="a-url" maxLength={500} /></AField>
        <AField label="Title" name="title" errors={errors}><input className="input" {...aProps('title', v.title, set, errors)} maxLength={120} /></AField>
        <AField label="Alt text" name="alt" errors={errors}><input className="input" {...aProps('alt', v.alt, set, errors)} maxLength={250} /></AField>
        <AField label="Folder / category" name="folder" errors={errors}>
          <input className="input" list="media-folders-add" {...aProps('folder', v.folder, set, errors)} maxLength={40} />
          <datalist id="media-folders-add">{folders.map((f) => <option key={f} value={f} />)}</datalist>
        </AField>
      </form>
    </Modal>
  );
}

export default function MediaLibrary() {
  const toast = useToast();
  const { admin } = useAuth();
  const { refresh } = useSiteImages();
  const { data, meta, loading, error, reload } = useFetch('/images', { includeInactive: 'true' });
  const [folder, setFolder] = useState('All');
  const [q, setQ] = useState('');
  const [uploadFolder, setUploadFolder] = useState('General');
  const [progress, setProgress] = useState(null);
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);
  const canDelete = DELETE_ROLES.includes(admin?.role);
  const folders = meta?.folders || [];
  const changed = () => { reload(); refresh(); };

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    return (data || [])
      .filter((m) => folder === 'All' || (m.folder || 'General') === folder)
      .filter((m) => !term || [m.title, m.alt, m.fileName, m.folder].some((x) => String(x || '').toLowerCase().includes(term)))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [data, folder, q]);

  const onFiles = async (files) => {
    if (!files?.length) return;
    const { done, failed } = await uploadFiles(api, [...files], { folder: uploadFolder, onProgress: (i, n, name) => setProgress(`Uploading ${i} of ${n}: ${name}`) });
    setProgress(null);
    if (fileRef.current) fileRef.current.value = '';
    if (done.length) toast(`${done.length} image${done.length > 1 ? 's' : ''} uploaded.`);
    failed.forEach((f) => toast(f, 'error'));
    changed();
  };

  const remove = async () => {
    setBusy(true);
    try {
      const res = await api.del(`/images/${toDelete._id}`);
      toast(res.message || 'Image deleted.');
      setToDelete(null);
      changed();
    } catch (err) { toast(err.message, 'error'); setToDelete(null); } finally { setBusy(false); }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Media Library</h1>
          <p>All website images in one place: uploaded files and Google Drive photos. Use them in any page section. <Link to="/admin/images">Manage fixed page photo positions</Link>.</p>
        </div>
        <div className="btn-row">
          <button type="button" className="btn btn--outline btn--sm" onClick={() => setAdding(true)}><Link2 aria-hidden="true" /> Add from Google Drive</button>
          <button type="button" className="btn btn--sm" onClick={() => fileRef.current?.click()} disabled={Boolean(progress)}><Upload aria-hidden="true" /> Upload images</button>
          <input ref={fileRef} type="file" accept={ACCEPT} multiple hidden onChange={(e) => onFiles(e.target.files)} data-testid="media-upload-input" />
        </div>
      </div>

      <section className="panel" style={{ marginBottom: '1.25rem' }} aria-label="Upload settings and filters">
        <div className="panel__body media-toolbar">
          <label className="media-toolbar__field">
            <span className="hint">Upload into folder</span>
            <input className="input" list="media-folder-list" value={uploadFolder} onChange={(e) => setUploadFolder(e.target.value)} maxLength={40} aria-label="Upload into folder" />
            <datalist id="media-folder-list">{folders.map((f) => <option key={f} value={f} />)}</datalist>
          </label>
          <label className="media-toolbar__field media-toolbar__search">
            <span className="hint">Search</span>
            <span style={{ position: 'relative', display: 'block' }}>
              <Search aria-hidden="true" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', width: 18, color: 'var(--muted)' }} />
              <input className="input" style={{ paddingLeft: 38 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Title, alt text or file name" aria-label="Search images" />
            </span>
          </label>
          <p className="hint" style={{ margin: 0 }}>JPG, PNG or WebP · up to 5 MB each</p>
        </div>
        {progress && <p className="panel__body hint" role="status" style={{ paddingTop: 0 }}>{progress}</p>}
      </section>

      <nav className="pill-nav" aria-label="Folders" style={{ marginBottom: '1.25rem' }}>
        {['All', ...folders].map((f) => (
          <button key={f} type="button" className={`pill ${folder === f ? 'is-active' : ''}`} aria-pressed={folder === f} onClick={() => setFolder(f)}>
            {f} <span className="muted">({f === 'All' ? data?.length || 0 : (data || []).filter((m) => (m.folder || 'General') === f).length})</span>
          </button>
        ))}
      </nav>

      {loading && !data && <Loading />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {data && shown.length === 0 && <EmptyState title="No images here yet" message="Upload images or add them from Google Drive." />}
      {shown.length > 0 && (
        <ul className="media-grid" aria-label="Images">
          {shown.map((m) => (
            <li key={m._id} className="media-card">
              <MediaThumb item={m} />
              <div className="media-card__body">
                <strong title={m.title}>{m.title}</strong>
                <small className="muted">{m.folder || 'General'} · {m.source === 'upload' ? `Upload · ${formatBytes(m.fileSize)}` : 'Google Drive'} · {formatDate(m.createdAt)}</small>
                {m.alt === m.title && <small className="media-card__warn">Alt text same as title – review</small>}
              </div>
              <div className="media-card__actions">
                <a className="icon-btn" href={m.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${m.title}`}><ExternalLink /></a>
                <button type="button" className="icon-btn" onClick={() => setEditing(m)} aria-label={`Edit ${m.title}`}><Pencil /></button>
                {canDelete && <button type="button" className="icon-btn icon-btn--danger" onClick={() => setToDelete(m)} aria-label={`Delete ${m.title}`}><Trash2 /></button>}
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && <EditMedia item={editing} folders={folders} onClose={() => { setEditing(null); changed(); }} onSaved={(msg) => { toast(msg); setEditing(null); changed(); }} />}
      {adding && <AddDrive folders={folders} onClose={() => setAdding(false)} onSaved={(msg) => { toast(msg); setAdding(false); changed(); }} />}
      {toDelete && (
        <ConfirmDialog title="Delete image?" busy={busy} onConfirm={remove} onCancel={() => setToDelete(null)}
          message={toDelete.source === 'upload' ? `“${toDelete.title}” will be permanently deleted from the media library and the server.` : `“${toDelete.title}” will be removed from the media library. The file in Google Drive is not affected.`}>
          <p className="hint" style={{ marginTop: '0.5rem' }}>Images used in page sections cannot be deleted until they are removed from those sections.</p>
        </ConfirmDialog>
      )}
    </>
  );
}
