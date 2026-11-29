import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useFetch } from '../../hooks/useFetch.js';
import { api } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { Loading, ErrorState } from '../../components/ui/States.jsx';
import { ServerError } from '../../components/forms/FormStatus.jsx';
import Modal, { ConfirmDialog } from '../components/Modal.jsx';
import { AField, aProps } from '../components/FormBits.jsx';
import { useAdminMeta } from '../components/AdminMeta.jsx';
import { fmtDate } from '../format.js';

const ROLE_HELP = {
  superadmin: 'Full access including administrator management',
  admin: 'Submissions (enquiries, volunteers, donations) and website content',
  editor: 'Website content only (services, FAQs, site content)',
};

function NewAdmin({ roles, onClose, onSaved }) {
  const [v, setV] = useState({ name: '', email: '', password: '', role: 'admin' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k, val) => setV((s) => ({ ...s, [k]: val }));
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post('/admin/users', v);
      onSaved();
    } catch (err) {
      setErrors(err.fieldErrors || {});
      setError(err);
      setBusy(false);
    }
  };
  return (
    <Modal title="Add administrator" onClose={onClose}
      footer={<><button type="button" className="btn btn--outline btn--sm" onClick={onClose}>Cancel</button><button type="submit" form="admin-form" className="btn btn--sm" disabled={busy}>{busy ? 'Creating…' : 'Create'}</button></>}>
      <form id="admin-form" className="form" onSubmit={submit} noValidate>
        <ServerError error={error} />
        <AField label="Full name" name="name" errors={errors}><input className="input" {...aProps('name', v.name, set, errors)} /></AField>
        <AField label="Email" name="email" errors={errors}><input className="input" type="email" autoComplete="off" {...aProps('email', v.email, set, errors)} /></AField>
        <AField label="Temporary password" name="password" errors={errors} hint="At least 10 characters with upper- and lowercase letters and a number. Ask the user to change it after first sign-in."><input className="input" type="password" autoComplete="new-password" {...aProps('password', v.password, set, errors)} /></AField>
        <AField label="Role" name="role" errors={errors} hint={ROLE_HELP[v.role]}>
          <select className="select" {...aProps('role', v.role, set, errors)}>{roles.map((r) => <option key={r} value={r}>{r}</option>)}</select>
        </AField>
      </form>
    </Modal>
  );
}

export default function Users() {
  const { admin: me } = useAuth();
  const meta = useAdminMeta();
  const toast = useToast();
  const { data, loading, error, reload } = useFetch('/admin/users');
  const [adding, setAdding] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const patch = async (u, body, msg) => {
    try {
      await api.patch(`/admin/users/${u._id}`, body);
      toast(msg);
      reload();
    } catch (err) { toast(err.message, 'error'); }
  };
  const remove = async () => {
    setBusy(true);
    try {
      await api.del(`/admin/users/${toDelete._id}`);
      toast('Administrator deleted.');
      setToDelete(null);
      reload();
    } catch (err) { toast(err.message, 'error'); } finally { setBusy(false); }
  };

  return (
    <>
      <div className="page-head">
        <div><h1>Administrators</h1><p>Manage who can access the admin panel and what they can do.</p></div>
        <button type="button" className="btn btn--sm" onClick={() => setAdding(true)}><Plus aria-hidden="true" /> Add administrator</button>
      </div>
      <section className="panel">
        {loading && !data && <div className="panel__body"><Loading /></div>}
        {error && <div className="panel__body"><ErrorState error={error} onRetry={reload} /></div>}
        {data && (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th scope="col">Name</th><th scope="col">Role</th><th scope="col">Status</th><th scope="col">Last sign-in</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead>
              <tbody>
                {data.map((u) => {
                  const self = u._id === me._id;
                  return (
                    <tr key={u._id}>
                      <td><strong>{u.name}</strong>{self && <span className="badge badge--new" style={{ marginLeft: 8 }}>You</span>}<small>{u.email}</small></td>
                      <td>
                        <select className="select" style={{ minHeight: 38, padding: '0.3rem 2.2rem 0.3rem 0.7rem', width: 'auto' }} value={u.role} disabled={self} aria-label={`Role for ${u.name}`} onChange={(e) => patch(u, { role: e.target.value }, 'Role updated.')}>
                          {(meta?.roles || [u.role]).map((r) => <option key={r} value={r}>{r}</option>)}
                        </select>
                      </td>
                      <td>
                        <label className="switch"><input type="checkbox" checked={u.isActive} disabled={self} onChange={() => patch(u, { isActive: !u.isActive }, u.isActive ? 'Account deactivated.' : 'Account activated.')} aria-label={`Active: ${u.name}`} /> {u.isActive ? 'Active' : 'Inactive'}</label>
                      </td>
                      <td className="nowrap">{fmtDate(u.lastLoginAt)}</td>
                      <td><button type="button" className="icon-btn icon-btn--danger" disabled={self} onClick={() => setToDelete(u)} aria-label={`Delete ${u.name}`}><Trash2 /></button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
      {adding && <NewAdmin roles={meta?.roles || ['admin']} onClose={() => setAdding(false)} onSaved={() => { toast('Administrator created.'); setAdding(false); reload(); }} />}
      {toDelete && <ConfirmDialog title="Delete administrator?" message={`${toDelete.name} (${toDelete.email}) will lose access immediately.`} busy={busy} onConfirm={remove} onCancel={() => setToDelete(null)} />}
    </>
  );
}
