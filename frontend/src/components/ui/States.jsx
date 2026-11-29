import { Loader2, CircleAlert, Inbox } from 'lucide-react';

export function Loading({ label = 'Loading…', inline = false }) {
  if (inline) {
    return (
      <span className="inline-loading" role="status">
        <Loader2 className="spinner" aria-hidden="true" /> {label}
      </span>
    );
  }
  return (
    <div className="state" role="status" aria-live="polite">
      <Loader2 className="spinner" aria-hidden="true" />
      <p>{label}</p>
    </div>
  );
}

export function SkeletonGrid({ count = 3, height = 220 }) {
  return (
    <div className="grid grid-3" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => <div key={i} className="skeleton" style={{ height }} />)}
    </div>
  );
}

export function ErrorState({ title = 'Something went wrong', error, onRetry }) {
  return (
    <div className="state state--error" role="alert">
      <CircleAlert aria-hidden="true" />
      <h3>{title}</h3>
      <p>{error?.message || 'Please try again in a moment.'}</p>
      {onRetry && <button type="button" className="btn btn--outline btn--sm" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export function EmptyState({ title = 'Nothing here yet', message, children }) {
  return (
    <div className="state">
      <Inbox aria-hidden="true" />
      <h3>{title}</h3>
      {message && <p>{message}</p>}
      {children}
    </div>
  );
}
