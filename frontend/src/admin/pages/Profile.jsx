import { useState } from 'react';
import { api } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { ServerError } from '../../components/forms/FormStatus.jsx';
import { AField, aProps } from '../components/FormBits.jsx';
import { fmtDate } from '../format.js';

export default function Profile() {
  const { admin, setAdmin } = useAuth();
  const toast = useToast();
  const [name, setName] = useState(admin.name);
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState('');

  const saveName = async (e) => {
    e.preventDefault();
    setBusy('name');
    try {
      const res = await api.patch('/auth/profile', { name });
      setAdmin(res.data.admin);
      toast('Profile updated.');
    } catch (err) { toast(err.message, 'error'); } finally { setBusy(''); }
  };

  const savePw = async (e) => {
    e.preventDefault();
    setError(null);
    if (pw.newPassword !== pw.confirm) {
      setErrors({ confirm: 'Passwords do not match.' });
      return;
    }
    setErrors({});
    setBusy('pw');
    try {
      const res = await api.post('/auth/change-password', { currentPassword: pw.currentPassword, newPassword: pw.newPassword });
      setPw({ currentPassword: '', newPassword: '', confirm: '' });
      toast(res.message);
    } catch (err) {
      setErrors(err.fieldErrors || {});
      setError(err);
    } finally { setBusy(''); }
  };
  const setP = (k, v) => setPw((s) => ({ ...s, [k]: v }));

  return (
    <>
      <div className="page-head"><div><h1>My Profile</h1><p>{admin.email} · <span style={{ textTransform: 'capitalize' }}>{admin.role}</span> · Last sign-in {fmtDate(admin.lastLoginAt)}</p></div></div>
      <div className="grid grid-2" style={{ alignItems: 'start' }}>
        <section className="panel" aria-labelledby="p-name">
          <div className="panel__head"><h2 id="p-name">Profile</h2></div>
          <form className="panel__body form" onSubmit={saveName}>
            <AField label="Full name" name="name"><input className="input" {...aProps('name', name, (_k, v) => setName(v))} maxLength={100} /></AField>
            <div><button type="submit" className="btn btn--sm" disabled={busy === 'name' || name.trim() === admin.name}>Save</button></div>
          </form>
        </section>
        <section className="panel" aria-labelledby="p-pw">
          <div className="panel__head"><h2 id="p-pw">Change password</h2></div>
          <form className="panel__body form" onSubmit={savePw} noValidate>
            <ServerError error={error} />
            <AField label="Current password" name="currentPassword" errors={errors}><input className="input" type="password" autoComplete="current-password" {...aProps('currentPassword', pw.currentPassword, setP, errors)} /></AField>
            <AField label="New password" name="newPassword" errors={errors} hint="At least 10 characters with upper- and lowercase letters and a number."><input className="input" type="password" autoComplete="new-password" {...aProps('newPassword', pw.newPassword, setP, errors)} /></AField>
            <AField label="Confirm new password" name="confirm" errors={errors}><input className="input" type="password" autoComplete="new-password" {...aProps('confirm', pw.confirm, setP, errors)} /></AField>
            <div><button type="submit" className="btn btn--sm" disabled={busy === 'pw' || !pw.currentPassword || !pw.newPassword}>Change password</button></div>
          </form>
        </section>
      </div>
    </>
  );
}
