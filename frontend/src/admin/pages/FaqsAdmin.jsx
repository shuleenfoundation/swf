import { useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useFetch } from '../../hooks/useFetch.js';
import { api } from '../../services/api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { Loading, ErrorState, EmptyState } from '../../components/ui/States.jsx';
import Modal, { ConfirmDialog } from '../components/Modal.jsx';
import { AField, aProps } from '../components/FormBits.jsx';
import { ServerError } from '../../components/forms/FormStatus.jsx';

function FaqForm({ initial, onClose, onSaved }) {
  const isNew = !initial._id;
  const [v, setV] = useState(initial);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k, val) => setV((s) => ({ ...s, [k]: val }));
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const body = { question: v.question, answer: v.answer, order: Number(v.order) || 0, isActive: v.isActive };
    try {
      const res = isNew ? await api.post('/faqs', body) : await api.patch(`/faqs/${initial._id}`, body);
      onSaved(res.message);
    } catch (err) {
      setErrors(err.fieldErrors || {});
      setError(err);
      setBusy(false);
    }
  };
  return (
    <Modal title={isNew ? 'Add FAQ' : 'Edit FAQ'} onClose={onClose}
      footer={<><button type="button" className="btn btn--outline btn--sm" onClick={onClose}>Cancel</button><button type="submit" form="faq-form" className="btn btn--sm" disabled={busy}>{busy ? 'Saving…' : 'Save FAQ'}</button></>}>
      <form id="faq-form" className="form" onSubmit={submit} noValidate>
        <ServerError error={error} />
        <AField label="Question" name="question" errors={errors}><input className="input" {...aProps('question', v.question, set, errors)} maxLength={300} /></AField>
        <AField label="Answer" name="answer" errors={errors}><textarea className="textarea" {...aProps('answer', v.answer, set, errors)} maxLength={2000} /></AField>
        <AField label="Display order" name="order" errors={errors}><input className="input" type="number" min={0} {...aProps('order', v.order, set, errors)} /></AField>
        <label className="switch"><input type="checkbox" checked={v.isActive} onChange={(e) => set('isActive', e.target.checked)} /> Published</label>
      </form>
    </Modal>
  );
}

export default function FaqsAdmin() {
  const toast = useToast();
  const { data, loading, error, reload } = useFetch('/faqs', { includeInactive: 'true' });
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const remove = async () => {
    setBusy(true);
    try {
      await api.del(`/faqs/${toDelete._id}`);
      toast('FAQ deleted.');
      setToDelete(null);
      reload();
    } catch (err) { toast(err.message, 'error'); } finally { setBusy(false); }
  };

  return (
    <>
      <div className="page-head">
        <div><h1>Frequently Asked Questions</h1><p>Shown on the Contact Us page.</p></div>
        <button type="button" className="btn btn--sm" onClick={() => setEditing({ question: '', answer: '', order: (data?.length || 0) + 1, isActive: true })}><Plus aria-hidden="true" /> Add FAQ</button>
      </div>
      <section className="panel">
        {loading && !data && <div className="panel__body"><Loading /></div>}
        {error && <div className="panel__body"><ErrorState error={error} onRetry={reload} /></div>}
        {data && data.length === 0 && <div className="panel__body"><EmptyState title="No FAQs yet" /></div>}
        {data && data.length > 0 && (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th scope="col">#</th><th scope="col">Question &amp; answer</th><th scope="col">Status</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead>
              <tbody>
                {data.map((f) => (
                  <tr key={f._id}>
                    <td>{f.order}</td>
                    <td><strong>{f.question}</strong><small style={{ marginTop: '0.25rem' }}>{f.answer}</small></td>
                    <td><span className={`badge ${f.isActive ? 'badge--done' : 'badge--muted'}`}>{f.isActive ? 'Published' : 'Hidden'}</span></td>
                    <td className="nowrap">
                      <button type="button" className="icon-btn" onClick={() => setEditing(f)} aria-label={`Edit FAQ: ${f.question}`}><Pencil /></button>{' '}
                      <button type="button" className="icon-btn icon-btn--danger" onClick={() => setToDelete(f)} aria-label={`Delete FAQ: ${f.question}`}><Trash2 /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      {editing && <FaqForm initial={editing} onClose={() => setEditing(null)} onSaved={(m) => { toast(m); setEditing(null); reload(); }} />}
      {toDelete && <ConfirmDialog title="Delete FAQ?" message={`“${toDelete.question}” will be permanently deleted.`} busy={busy} onConfirm={remove} onCancel={() => setToDelete(null)} />}
    </>
  );
}
