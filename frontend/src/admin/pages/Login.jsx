import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Loader2 } from 'lucide-react';
import Brand from '../../components/ui/Logo.jsx';
import Seo from '../../components/Seo.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { FieldError } from '../../components/forms/Fields.jsx';
import { ServerError } from '../../components/forms/FormStatus.jsx';

export default function Login() {
  const { login, status } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  if (status === 'authenticated') return <Navigate to={location.state?.from?.pathname || '/admin'} replace />;

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errs.email = 'Please enter a valid email address.';
    if (!password) errs.password = 'Please enter your password.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    setError(null);
    try {
      const admin = await login(email.trim(), password);
      const dest = location.state?.from?.pathname || (admin.role === 'editor' ? '/admin/services' : '/admin');
      navigate(dest, { replace: true });
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  };

  return (
    <div className="login-page">
      <Seo title="Admin Sign In" noindex />
      <main className="login-card">
        <div className="brand brand--full"><Brand variant="full" /></div>
        <h1 style={{ fontSize: '1.6rem' }}>Admin sign in</h1>
        <p className="muted" style={{ marginBottom: '1.5rem' }}>Authorised Foundation staff only.</p>
        <form className="form" onSubmit={submit} noValidate>
          <ServerError error={error} />
          <div className={`field ${errors.email ? 'field--error' : ''}`}>
            <label htmlFor="email">Email address</label>
            <input id="email" className="input" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={errors.email ? 'true' : undefined} aria-describedby={errors.email ? 'email-error' : undefined} />
            <FieldError id="email-error" message={errors.email} />
          </div>
          <div className={`field ${errors.password ? 'field--error' : ''}`}>
            <label htmlFor="password">Password</label>
            <div className="pw-wrap">
              <input id="password" className="input" type={show ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={errors.password ? 'true' : undefined} aria-describedby={errors.password ? 'password-error' : undefined} />
              <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff /> : <Eye />}</button>
            </div>
            <FieldError id="password-error" message={errors.password} />
          </div>
          <button type="submit" className="btn btn--block" disabled={busy}>
            {busy ? <Loader2 className="spinner" aria-hidden="true" /> : <Lock aria-hidden="true" />} {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </main>
    </div>
  );
}
