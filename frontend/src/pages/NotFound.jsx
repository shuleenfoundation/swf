import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import Seo from '../components/Seo.jsx';

export default function NotFound() {
  return (
    <>
      <Seo title="Page Not Found" noindex />
      <section className="section">
        <div className="container container--narrow" style={{ textAlign: 'center' }}>
          <span className="icon-badge icon-badge--gold" style={{ margin: '0 auto 1.5rem', width: 72, height: 72, borderRadius: '50%' }}><Compass aria-hidden="true" /></span>
          <p className="eyebrow" style={{ justifyContent: 'center' }}>Error 404</p>
          <h1>We couldn&apos;t find that page</h1>
          <p className="lead">The page you are looking for may have been moved or no longer exists.</p>
          <div className="btn-row" style={{ justifyContent: 'center', marginTop: '2rem' }}>
            <Link to="/" className="btn">Go to Home</Link>
            <Link to="/our-services" className="btn btn--outline">Explore Our Services</Link>
            <Link to="/contact-us" className="btn btn--outline">Contact Us</Link>
          </div>
        </div>
      </section>
    </>
  );
}
