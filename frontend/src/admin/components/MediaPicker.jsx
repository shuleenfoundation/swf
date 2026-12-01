import { useMemo, useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { useFetch } from '../../hooks/useFetch.js';
import { api } from '../../services/api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { Loading, ErrorState } from '../../components/ui/States.jsx';
import Modal from './Modal.jsx';
import { ACCEPT, uploadFiles } from './mediaUtils.js';

/** Choose one or more images from the Media Library (with inline upload). Calls onSelect(selectedMediaItems). */
export default function MediaPicker({ multiple = false, value = [], onSelect, onClose, title }) {
  const toast = useToast();
  const { data, meta, loading, error, reload } = useFetch('/images', { includeInactive: 'true' });
  const [picked, setPicked] = useState(value);
  const [folder, setFolder] = useState('All');
  const [q, setQ] = useState('');
  const [progress, setProgress] = useState(null);
  const fileRef = useRef(null);
  const folders = meta?.folders || [];

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    return (data || [])
      .filter((m) => folder === 'All' || (m.folder || 'General') === folder)
      .filter((m) => !term || [m.title, m.alt, m.fileName].some((x) => String(x || '').toLowerCase().includes(term)))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [data, folder, q]);

  const toggle = (id) => setPicked((p) => (multiple ? (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]) : [id]));

  const onFiles = async (files) => {
    const { done, failed } = await uploadFiles(api, [...files], { folder: folder === 'All' ? 'General' : folder, onProgress: (i, n) => setProgress(`Uploading ${i} of ${n}…`) });
    setProgress(null);
    if (fileRef.current) fileRef.current.value = '';
    failed.forEach((f) => toast(f, 'error'));
    if (done.length) {
      toast(`${done.length} image${done.length > 1 ? 's' : ''} uploaded.`);
      setPicked((p) => (multiple ? [...p, ...done.map((d) => d._id)] : [done[0]._id]));
      reload();
    }
  };

  const confirm = () => {
    const byId = new Map((data || []).map((m) => [m._id, m]));
    onSelect(picked.map((id) => byId.get(id)).filter(Boolean));
  };

  return (
    <Modal title={title || (multiple ? 'Choose images' : 'Choose an image')} onClose={onClose} wide
      footer={<>
        <span className="hint" style={{ marginRight: 'auto' }}>{picked.length} selected</span>
        <button type="button" className="btn btn--outline btn--sm" onClick={onClose}>Cancel</button>
        <button type="button" className="btn btn--sm" onClick={confirm} disabled={!picked.length && !value.length}>Use {multiple ? 'selected images' : 'this image'}</button>
      </>}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center', marginBottom: '1rem' }}>
        <select className="select" style={{ maxWidth: 200 }} value={folder} onChange={(e) => setFolder(e.target.value)} aria-label="Folder">
          {['All', ...folders].map((f) => <option key={f} value={f}>{f === 'All' ? 'All folders' : f}</option>)}
        </select>
        <input className="input" style={{ flex: 1, minWidth: 180 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search images" aria-label="Search images" />
        <button type="button" className="btn btn--outline btn--sm" onClick={() => fileRef.current?.click()} disabled={Boolean(progress)}><Upload aria-hidden="true" /> Upload new</button>
        <input ref={fileRef} type="file" accept={ACCEPT} multiple={multiple} hidden onChange={(e) => onFiles(e.target.files)} data-testid="picker-upload-input" />
      </div>
      {progress && <p className="hint" role="status">{progress}</p>}
      {loading && !data && <Loading />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {data && (
        <ul className="picker-grid" aria-label="Media library images">
          {shown.map((m) => {
            const n = picked.indexOf(m._id);
            return (
              <li key={m._id}>
                <button type="button" className="picker-item" aria-pressed={n >= 0} onClick={() => toggle(m._id)} title={m.title}>
                  <img src={m.url} alt={m.alt || ''} loading="lazy" referrerPolicy="no-referrer" />
                  <span>{m.title}</span>
                  {n >= 0 && <span className="picker-item__check" aria-hidden="true">{multiple ? n + 1 : '✓'}</span>}
                </button>
              </li>
            );
          })}
          {!shown.length && <li className="muted">No images in this folder yet – upload one.</li>}
        </ul>
      )}
    </Modal>
  );
}
