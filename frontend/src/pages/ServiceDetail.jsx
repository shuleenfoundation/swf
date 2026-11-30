import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import Seo from '../components/Seo.jsx';
import PageHero from '../components/ui/PageHero.jsx';
import Icon from '../components/ui/Icon.jsx';
import PhotoFrame from '../components/ui/PhotoFrame.jsx';
import { Loading, ErrorState } from '../components/ui/States.jsx';
import { useFetch } from '../hooks/useFetch.js';
import NotFound from './NotFound.jsx';

const CATEGORY = {
  healthcare: { label: 'Healthcare Programmes', to: '/healthcare', enquiry: 'Healthcare Support' },
  agecare: { label: 'Agecare Programmes', to: '/agecare', enquiry: 'Elderly Care Assistance' },
  livelihoods: { label: 'Livelihoods and Resilience', to: '/agecare#livelihoods', enquiry: 'General Enquiry' },
  awareness: { label: 'Awareness and Advocacy', to: '/awareness-advocacy', enquiry: 'General Enquiry' },
};

export default function ServiceDetail() {
  const { slug } = useParams();
  const { data: s, loading, error, reload } = useFetch(`/services/${encodeURIComponent(slug)}`);
  const { data: all } = useFetch('/services');

  if (error?.status === 404) return <NotFound />;
  if (loading && !s) return <div className="container section"><Loading label="Loading service…" /></div>;
  if (error) return <div className="container section"><ErrorState error={error} onRetry={reload} /></div>;
  if (!s) return null;

  const cat = CATEGORY[s.category];
  const related = (all || []).filter((x) => x.category === s.category && x.slug !== s.slug);

  return (
    <>
      <Seo title={s.title} description={`${s.title} – ${s.summary}`.slice(0, 160)} />
      <PageHero eyebrow={cat.label} title={s.title} crumbs={[{ label: 'Our Services', to: '/our-services' }, { label: s.title }]} />
      <section className="section section--white">
        <div className="container split split--top">
          <div>
            <span className="icon-badge"><Icon name={s.icon} /></span>
            <p className="lead">{s.summary}</p>
            {s.activities?.length > 0 && <ul className="check-list" style={{ marginTop: '1.5rem' }}>{s.activities.map((a) => <li key={a}>{a}</li>)}</ul>}
            <PhotoFrame page="service" section={s.slug} optional ratio="16 / 10" className="photo--spaced" />
            <div className="btn-row" style={{ marginTop: '2.25rem' }}>
              <Link to={`/contact-us?type=${encodeURIComponent(cat.enquiry)}#enquiry`} className="btn">Enquire About This Service</Link>
              <Link to={cat.to} className="btn btn--outline">{cat.label}</Link>
            </div>
          </div>
          <aside className="card card--cream" aria-labelledby="related">
            <h2 id="related" style={{ fontSize: 'var(--fs-lg)' }}>More in {cat.label}</h2>
            {related.length ? (
              <ul className="footer-links" style={{ listStyle: 'none', display: 'grid', gap: '0.25rem' }}>
                {related.map((r) => (
                  <li key={r.slug}>
                    <Link to={`/our-services/${r.slug}`} className="link-arrow" style={{ padding: '0.4rem 0' }}>{r.title} <ArrowRight aria-hidden="true" /></Link>
                  </li>
                ))}
              </ul>
            ) : <p className="muted">Explore all our programmes on the services page.</p>}
            <Link to="/our-services" className="link-arrow" style={{ marginTop: '1.25rem' }}><ArrowLeft aria-hidden="true" /> All services</Link>
          </aside>
        </div>
      </section>
    </>
  );
}
