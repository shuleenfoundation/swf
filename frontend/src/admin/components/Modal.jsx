import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export default function Modal({ title, onClose, children, footer, wide = false }) {
  const ref = useRef(null);
  // Keep the latest onClose without re-running the mount effect: callers often pass an inline
  // function, and re-running would steal focus back to the first control on every re-render.
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const prev = document.activeElement;
    const el = ref.current;
    (el.querySelector('[data-autofocus]') || el.querySelector('input, select, textarea, button'))?.focus();
    const onKey = (e) => {
      // With stacked dialogs (e.g. image picker over the section editor) only the topmost one reacts.
      const open = document.querySelectorAll('.modal');
      if (open.length > 1 && open[open.length - 1] !== el) return;
      if (e.key === 'Escape') closeRef.current();
      if (e.key === 'Tab') {
        const f = [...el.querySelectorAll('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])')];
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, []);

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} className={`modal ${wide ? 'modal--wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal__head">
          <h2 id="modal-title">{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close dialog"><X /></button>
        </div>
        <div className="modal__body">{children}</div>
        {footer && <div className="modal__foot">{footer}</div>}
      </div>
    </div>
  );
}

export function ConfirmDialog({ title = 'Are you sure?', message, confirmLabel = 'Delete', busyLabel = 'Deleting…', confirmClass = 'btn--danger', busy, onConfirm, onCancel, children }) {
  return (
    <Modal
      title={title}
      onClose={onCancel}
      footer={
        <>
          <button type="button" className="btn btn--outline btn--sm" onClick={onCancel} data-autofocus>Cancel</button>
          <button type="button" className={`btn ${confirmClass} btn--sm`} onClick={onConfirm} disabled={busy}>{busy ? busyLabel : confirmLabel}</button>
        </>
      }
    >
      <p style={{ margin: 0 }}>{message}</p>
      {children}
    </Modal>
  );
}
