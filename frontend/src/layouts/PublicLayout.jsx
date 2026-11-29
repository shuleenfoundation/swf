import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from '../components/layout/Header.jsx';
import Footer from '../components/layout/Footer.jsx';
import { Loading } from '../components/ui/States.jsx';
import { useReveal } from '../hooks/useReveal.js';
import { DonateProvider } from '../context/DonateContext.jsx';

function ScrollManager() {
  const { pathname, hash, search } = useLocation();
  useEffect(() => {
    if (hash) {
      // Wait a frame for the target to render, then scroll to the anchor.
      const id = decodeURIComponent(hash.slice(1));
      const t = setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }), 60);
      return () => clearTimeout(t);
    }
    window.scrollTo(0, 0);
    return undefined;
  }, [pathname, hash, search]);
  return null;
}

function RevealManager() {
  useReveal();
  return null;
}

export default function PublicLayout() {
  return (
    <DonateProvider>
      <a href="#main" className="skip-link">Skip to main content</a>
      <ScrollManager />
      <Header />
      <main id="main" tabIndex={-1}>
        <Suspense fallback={<div className="container section"><Loading /></div>}>
          <Outlet />
          <RevealManager />
        </Suspense>
      </main>
      <Footer />
    </DonateProvider>
  );
}
