import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import Seo from '../components/Seo.jsx';
import PageHero from '../components/ui/PageHero.jsx';
import Icon from '../components/ui/Icon.jsx';
import PhotoFrame from '../components/ui/PhotoFrame.jsx';
import SectionHead from '../components/ui/SectionHead.jsx';
import CtaBand from '../components/ui/CtaBand.jsx';
import { useSiteContent } from '../context/SiteContentContext.jsx';
import { Loading, ErrorState } from '../components/ui/States.jsx';
import { useFetch } from '../hooks/useFetch.js';
import NotFound from './NotFound.jsx';
import { serviceImages, serviceExtraImages, serviceInitiativeImages } from '../content/serviceImages.js';

const CATEGORY = {
  healthcare: { label: 'Healthcare Programmes', to: '/healthcare', enquiry: 'Healthcare Support' },
  agecare: { label: 'Agecare Programmes', to: '/agecare', enquiry: 'Elderly Care Assistance' },
  livelihoods: { label: 'Livelihoods and Resilience', to: '/agecare#livelihoods', enquiry: 'General Enquiry' },
  awareness: { label: 'Awareness and Advocacy', to: '/awareness-advocacy', enquiry: 'General Enquiry' },
  animals: { label: 'Animal Welfare', to: '/our-services#animals', enquiry: 'General Enquiry' },
};

/** Additional photo on a service page (same style as the main service photo), with a short caption. */
function ExtraPhoto({ photo, className = '' }) {
  return (
    <figure className={`service-extra ${className}`}>
      <div className="photo service-photo">
        <img src={photo.src} srcSet={`${photo.srcSmall} 600w, ${photo.src} 1000w`} sizes="(max-width: 899px) 100vw, 520px"
          alt={photo.alt} width="1000" height="625" loading="lazy" decoding="async" />
      </div>
      {photo.caption && <figcaption>{photo.caption}</figcaption>}
    </figure>
  );
}

export default function ServiceDetail() {
  const { slug } = useParams();
  const { data: s, loading, error, reload } = useFetch(`/services/${encodeURIComponent(slug)}`);
  const { data: all } = useFetch('/services');
  const { content } = useSiteContent();

  if (error?.status === 404) return <NotFound />;
  if (loading && !s) return <div className="container section"><Loading label="Loading service…" /></div>;
  if (error) return <div className="container section"><ErrorState error={error} onRetry={reload} /></div>;
  if (!s) return null;

  const cat = CATEGORY[s.category];
  const related = (all || []).filter((x) => x.category === s.category && x.slug !== s.slug);
  // Optional detail-page content (Admin → Services). Without it the page keeps the standard summary + activities layout.
  const d = s.details || {};
  const intro = d.intro?.length ? d.intro : null;
  const initiatives = d.initiatives || [];
  const help = d.help || [];
  const enquiry = `/contact-us?type=${encodeURIComponent(cat.enquiry)}#enquiry`;
  const photo = serviceImages[s.slug]; // the same photo as this service's card on the Our Services page
  const extras = serviceExtraImages[s.slug] || {};
  const initiativePhotos = serviceInitiativeImages[s.slug] || {};

  return (
    <>
      <Seo title={s.title} description={`${s.title} – ${s.summary}`.slice(0, 160)} />
      <PageHero eyebrow={cat.label} title={d.heading || s.title} crumbs={[{ label: 'Our Services', to: '/our-services' }, { label: s.title }]} />
      <section className="section section--white">
        <div className="container split split--top">
          <div>
            {photo && (
              <figure className="photo service-photo">
                <img src={photo.wide} srcSet={`${photo.wideSmall} 600w, ${photo.wide} 1000w`} sizes="(max-width: 899px) 100vw, 560px"
                  alt={photo.alt} width="1000" height="625" decoding="async" fetchPriority="high" />
              </figure>
            )}
            <span className="icon-badge"><Icon name={s.icon} /></span>
            {intro ? intro.map((p, i) => <p key={p} className={i === 0 ? 'lead' : 'muted'}>{p}</p>) : <p className="lead">{s.summary}</p>}
            {!initiatives.length && s.activities?.length > 0 && <ul className="check-list" style={{ marginTop: '1.5rem' }}>{s.activities.map((a) => <li key={a}>{a}</li>)}</ul>}
            <PhotoFrame page="service" section={s.slug} optional ratio="16 / 10" className="photo--spaced" />
            <div className="btn-row" style={{ marginTop: '2.25rem' }}>
              <Link to={enquiry} className="btn">Enquire About This Service</Link>
              <Link to={cat.to} className="btn btn--outline">{cat.label}</Link>
            </div>
          </div>
          <div className="service-side">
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
          {extras.side && <ExtraPhoto photo={extras.side} className="reveal" />}
          </div>
        </div>
      </section>

      {initiatives.length > 0 && (
        <section className="section" aria-labelledby="initiatives-title">
          <div className="container">
            <SectionHead eyebrow={s.title} title={d.initiativesTitle || 'Our Initiatives'} id="initiatives-title" />
            <div className="grid grid-3">
              {initiatives.map((it, i) => (
                <article key={it.title} className="card reveal">
                  {initiativePhotos[it.title] ? (
                    <div className="service-card__head">
                      <img className="service-card__thumb" src={initiativePhotos[it.title].src} alt={initiativePhotos[it.title].alt} width="80" height="80" loading="lazy" decoding="async" />
                      <div>
                        <span className="programme__index">{String(i + 1).padStart(2, '0')}</span>
                        <h3>{it.title}</h3>
                      </div>
                    </div>
                  ) : (
                    <>
                      <span className="icon-badge"><Icon name={it.icon || s.icon} /></span>
                      <span className="programme__index">{String(i + 1).padStart(2, '0')}</span>
                      <h3>{it.title}</h3>
                    </>
                  )}
                  {it.text && <p className="muted" style={{ margin: 0 }}>{it.text}</p>}
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {help.length > 0 && (
        <section className="section section--white" aria-labelledby="help-title">
          {extras.help ? (
            // With a photo: text, ways to help and buttons on one side, the photo on the other (stacked on phones).
            <div className="container split help-split">
              <div>
                <SectionHead eyebrow="Get Involved" title={d.helpTitle || 'How You Can Help'} id="help-title">
                  {extras.help.caption && <p className="lead">{extras.help.caption}</p>}
                </SectionHead>
                <ul className="check-list reveal">{help.map((h) => <li key={h}>{h}</li>)}</ul>
                <div className="btn-row help-actions">
                  <Link to="/get-involved#volunteer-form" className="btn">Become a Volunteer</Link>
                  <Link to="/get-involved#donate" className="btn btn--outline">Support Our Cause</Link>
                </div>
              </div>
              <figure className="photo service-photo help-photo reveal">
                <img src={extras.help.src} srcSet={`${extras.help.srcSmall} 600w, ${extras.help.src} 1000w`} sizes="(max-width: 899px) 100vw, 560px"
                  alt={extras.help.alt} width="1000" height="625" loading="lazy" decoding="async" />
              </figure>
            </div>
          ) : (
            <div className="container split split--top">
              <SectionHead eyebrow="Get Involved" title={d.helpTitle || 'How You Can Help'} id="help-title">
                <div className="btn-row" style={{ marginTop: '1.5rem' }}>
                  <Link to="/get-involved#volunteer-form" className="btn">Become a Volunteer</Link>
                  <Link to="/get-involved#donate" className="btn btn--outline">Support Our Cause</Link>
                </div>
              </SectionHead>
              <ul className="check-list reveal">{help.map((h) => <li key={h}>{h}</li>)}</ul>
            </div>
          )}
        </section>
      )}

      {d.closingTitle && (
        <section className="section" aria-label={d.closingTitle}>
          <div className="container">
            <CtaBand title={d.closingTitle} text={d.closingText} actions={[{ label: 'Get Involved', to: '/get-involved' }, { label: 'Enquire Now', to: enquiry }]}>
              {d.tagline && (
                <p className="cta-band__sign">
                  <strong>{content?.contact?.organisationName || 'Shuleen Welfare Foundation'}</strong>
                  <span>{d.tagline}</span>
                </p>
              )}
            </CtaBand>
          </div>
        </section>
      )}
    </>
  );
}
