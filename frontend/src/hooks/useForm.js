import { useRef, useState } from 'react';
import { ApiError } from '../services/api.js';

/**
 * Minimal form state manager: client validation, server-error mapping, focus management.
 * `validate(values)` returns { field: message }.
 */
export function useForm({ initial, validate, onSubmit }) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error
  const [serverError, setServerError] = useState(null);
  const [result, setResult] = useState(null);
  const formRef = useRef(null);

  const focusFirstError = (errs) => {
    const first = Object.keys(errs)[0];
    if (!first || !formRef.current) return;
    const el = formRef.current.querySelector(`[name="${first}"]`);
    el?.focus();
  };

  const setField = (name, value) => {
    setValues((v) => {
      const next = { ...v, [name]: value };
      if (touched[name] || errors[name]) {
        const e = validate(next);
        setErrors((prev) => ({ ...prev, [name]: e[name] }));
      }
      return next;
    });
  };

  const onBlur = (name) => {
    setTouched((t) => ({ ...t, [name]: true }));
    const e = validate(values);
    setErrors((prev) => ({ ...prev, [name]: e[name] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError(null);
    const errs = Object.fromEntries(Object.entries(validate(values)).filter(([, m]) => m));
    setErrors(errs);
    if (Object.keys(errs).length) {
      focusFirstError(errs);
      return;
    }
    setStatus('submitting');
    try {
      const res = await onSubmit(values);
      setResult(res);
      setStatus('success');
    } catch (err) {
      setStatus('error');
      if (err instanceof ApiError && Object.keys(err.fieldErrors).length) {
        setErrors(err.fieldErrors);
        focusFirstError(err.fieldErrors);
      }
      setServerError(err);
    }
  };

  const reset = () => {
    setValues(initial);
    setErrors({});
    setTouched({});
    setStatus('idle');
    setServerError(null);
    setResult(null);
  };

  const bind = (name) => ({
    name,
    id: `f-${name}`,
    value: values[name],
    onChange: (e) => setField(name, e.target.value),
    onBlur: () => onBlur(name),
    'aria-invalid': errors[name] ? 'true' : undefined,
    'aria-describedby': errors[name] ? `f-${name}-error` : undefined,
  });

  return { values, errors, status, serverError, result, formRef, setField, handleSubmit, reset, bind };
}

// ---- Shared validators (mirror server rules) ----
export const rules = {
  name: (v) => {
    const s = (v || '').trim();
    if (s.length < 2) return 'Please enter your full name.';
    if (!/^[\p{L}\p{M}][\p{L}\p{M}\s.'-]*$/u.test(s)) return 'Name may contain letters, spaces, dots, apostrophes and hyphens only.';
    return undefined;
  },
  phone: (v) => (/^\+?\d{10,15}$/.test((v || '').replace(/[\s()-]/g, '')) ? undefined : 'Please enter a valid mobile number (10–15 digits).'),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((v || '').trim()) ? undefined : 'Please enter a valid email address.'),
  required: (label) => (v) => ((v || '').toString().trim() ? undefined : `${label} is required.`),
  minLen: (label, n) => (v) => ((v || '').trim().length >= n ? undefined : `${label} must be at least ${n} characters.`),
  select: (label) => (v) => (v ? undefined : `Please select ${label}.`),
  consent: (v) => (v === true ? undefined : 'Your consent is required to submit this form.'),
};
