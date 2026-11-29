import { createContext, lazy, Suspense, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

// The modal (and the QR library it uses) is only downloaded when a visitor opens it.
const DonationModal = lazy(() => import('../components/donate/DonationModal.jsx'));

const DonateContext = createContext({ openDonate: () => {} });

export function DonateProvider({ children }) {
  const [open, setOpen] = useState(false);
  const opener = useRef(null);
  const { pathname, search } = useLocation();

  // Following a link inside the dialog (e.g. "contact us") goes to a new page: close the dialog
  // so it doesn't stay on top of that page with background scrolling still locked.
  useEffect(() => setOpen(false), [pathname, search]);

  const openDonate = useCallback(() => {
    opener.current = document.activeElement;
    setOpen(true);
  }, []);
  const close = useCallback(() => {
    // Return focus to whatever opened the dialog (the header button, usually).
    // If that element is gone (e.g. the mobile menu closed), fall back to the main content.
    const target = opener.current?.isConnected ? opener.current : document.getElementById('main');
    target?.focus?.({ preventScroll: true });
    setOpen(false);
  }, []);

  const value = useMemo(() => ({ openDonate }), [openDonate]);
  return (
    <DonateContext.Provider value={value}>
      {children}
      {open && (
        <Suspense fallback={<div className="dm-backdrop" aria-hidden="true" />}>
          <DonationModal onClose={close} />
        </Suspense>
      )}
    </DonateContext.Provider>
  );
}

export const useDonate = () => useContext(DonateContext);
