import { CircleAlert, CircleCheck, Loader2, Send } from 'lucide-react';

export function ServerError({ error }) {
  if (!error) return null;
  return (
    <div className="alert alert--error" role="alert">
      <CircleAlert aria-hidden="true" />
      <div>
        <strong>We could not submit your form.</strong>
        <p>{error.message}</p>
      </div>
    </div>
  );
}

export function SubmitButton({ submitting, label, busyLabel = 'Submitting…' }) {
  return (
    <button type="submit" className="btn btn--block" disabled={submitting} aria-busy={submitting}>
      {submitting ? <Loader2 className="spinner" aria-hidden="true" /> : <Send aria-hidden="true" />}
      {submitting ? busyLabel : label}
    </button>
  );
}

export function SuccessPanel({ title, message, refId, onReset, resetLabel = 'Submit another response' }) {
  return (
    <div className="success-panel" role="status" aria-live="polite" tabIndex={-1} ref={(el) => el?.focus()}>
      <span className="icon-badge"><CircleCheck aria-hidden="true" /></span>
      <h3>{title}</h3>
      <p>{message}</p>
      {refId && (
        <p>
          Your reference number: <span className="ref-id">{refId}</span>
        </p>
      )}
      <button type="button" className="btn btn--outline btn--sm" onClick={onReset}>{resetLabel}</button>
    </div>
  );
}
