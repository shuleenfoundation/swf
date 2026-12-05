import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Seo from '../components/Seo.jsx';
import PageHero from '../components/ui/PageHero.jsx';
import Icon from '../components/ui/Icon.jsx';
import CtaBand from '../components/ui/CtaBand.jsx';
import { SkeletonGrid, ErrorState, EmptyState } from '../components/ui/States.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { programmeCategories } from '../content/pages.js';
import { serviceImages } from '../content/serviceImages.js';
import PageBuilder from '../components/cms/PageBuilder.jsx';

const categoryPage = { healthcare: '/healthcare', agecare: '/agecare', livelihoods: '/agecare#livelihoods', awareness: '/awareness-advocacy', animals: '/our-services/animal-welfare' };

// Section text comes from MongoDB (Admin → Services Page); the services themselves from Services Management.
export default function Services() {
  const { data, meta, loading, error, reload } = useFetch('/services');
  const categories = meta?.categories || programmeCategories.map((c) => ({ key: c.key, label: c.title }));

  return (
    <>
      <Seo title="Our Services" description="Healthcare, agecare, livelihoods and resilience, and awareness and advocacy programmes for disadvantaged senior citizens." />

      <PageBuilder
        page="services"
        builtins={{
          banner: (f) => (
            <PageHero eyebrow={f.eyebrow} title={f.title} intro={f.intro} crumbs={[{ label: 'Our Services' }]}>
              <nav aria-label="Programme categories" className="pill-nav" style={{ marginTop: '1.75rem' }}>
                {categories.map((c, i) => <a key={c.key} href={`#${c.key}`}>{i + 1}. {c.label}</a>)}
              </nav>
            </PageHero>
          ),
          categories: (f) => (
            <div className="section">
              <div className="container">
                {loading && !data && <SkeletonGrid count={6} />}
                {error && <ErrorState title="We could not load our services" error={error} onRetry={reload} />}
                {data && data.length === 0 && <EmptyState title="No services published yet" message="Please check back soon or contact us for information." />}
                {data && data.length > 0 &&
                  categories.map((cat, ci) => {
                    const items = data.filter((s) => s.category === cat.key);
                    if (!items.length) return null;
                    return (
                      <section key={cat.key} id={cat.key} aria-labelledby={`h-${cat.key}`} style={{ marginBottom: 'clamp(3rem, 6vw, 5rem)' }}>
                        <div className="section-head" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'end', justifyContent: 'space-between', gap: '1rem', maxWidth: 'none' }}>
                          <div>
                            <p className="eyebrow">{f.programmeLabel} {ci + 1}</p>
                            <h2 id={`h-${cat.key}`} style={{ margin: 0 }}>{cat.label}</h2>
                          </div>
                          <Link to={categoryPage[cat.key]} className="link-arrow">{f.detailsLinkText} <ArrowRight aria-hidden="true" /></Link>
                        </div>
                        <div className="grid grid-3">
                          {items.map((s) => (
                            <article key={s._id} id={s.slug} className="card card--hover" style={{ display: 'flex', flexDirection: 'column' }}>
                              {serviceImages[s.slug] ? (
                                <div className="service-card__head">
                                  <img className="service-card__thumb" src={serviceImages[s.slug].src} alt={serviceImages[s.slug].alt} width="80" height="80" loading="lazy" decoding="async" />
                                  <h3><Link to={`/our-services/${s.slug}`} style={{ color: 'inherit', textDecoration: 'none' }}>{s.title}</Link></h3>
                                </div>
                              ) : (
                                <>
                                  <span className="icon-badge"><Icon name={s.icon} /></span>
                                  <h3><Link to={`/our-services/${s.slug}`} style={{ color: 'inherit', textDecoration: 'none' }}>{s.title}</Link></h3>
                                </>
                              )}
                              <p className="muted">{s.summary}</p>
                              {s.activities?.length > 0 && (
                                <ul className="dot-list" style={{ marginBottom: '1rem' }}>
                                  {s.activities.map((a) => <li key={a}>{a}</li>)}
                                </ul>
                              )}
                              <Link to={`/our-services/${s.slug}`} className="link-arrow" style={{ marginTop: 'auto' }} aria-label={`${f.readMoreText} about ${s.title}`}>
                                {f.readMoreText} <ArrowRight aria-hidden="true" />
                              </Link>
                            </article>
                          ))}
                        </div>
                      </section>
                    );
                  })}

                {f.commitmentText && (
                  <div className="statement reveal" style={{ textAlign: 'center' }}>
                    <p className="eyebrow" style={{ justifyContent: 'center' }}>{f.commitmentEyebrow}</p>
                    <p style={{ fontSize: 'var(--fs-lg)' }}>{f.commitmentText}</p>
                  </div>
                )}
              </div>
            </div>
          ),
          cta: (f) => (
            <section className="section" style={{ paddingTop: 0 }}>
              <div className="container">
                <CtaBand title={f.title} text={f.text} actions={f.buttons.map((b) => ({ label: b.text, to: b.url }))} />
              </div>
            </section>
          ),
        }}
      />
    </>
  );
}
