import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Eye as EyeIcon, Target, HeartHandshake, ShieldCheck, Users } from 'lucide-react';
import Seo from '../components/Seo.jsx';
import Icon from '../components/ui/Icon.jsx';
import { homeCardThumbs } from '../content/programmeImages.js';
import PhotoFrame from '../components/ui/PhotoFrame.jsx';
import SectionHead from '../components/ui/SectionHead.jsx';
import CtaBand from '../components/ui/CtaBand.jsx';
import { useSiteContent } from '../context/SiteContentContext.jsx';
import PageBuilder from '../components/cms/PageBuilder.jsx';
import CmsLink from '../components/cms/CmsLink.jsx';

const HERO_BUTTONS = ['btn', 'btn btn--outline', 'btn btn--gold'];
const VALUE_ICONS = [HeartHandshake, ShieldCheck, Users];

// Section text comes from MongoDB (Admin → Home Page); hero heading/lead and vision/mission from General Website Settings.
export default function Home() {
  const { content } = useSiteContent();
  const hero = content.home;

  return (
    <>
      <Seo description="Shuleen Welfare Foundation supports senior citizens and disadvantaged elderly individuals through healthcare assistance, elderly care, social support, rehabilitation, awareness, and community development initiatives." />

      <PageBuilder
        page="home"
        builtins={{
          hero: (f) => (
            <section className="hero" aria-labelledby="hero-title">
              <div className="container hero__grid">
                <div>
                  <p className="eyebrow">{f.eyebrow}</p>
                  <h1 id="hero-title">{hero.heroTitle}</h1>
                  <p className="lead">{hero.heroLead}</p>
                  {hero.heroText && <p className="hero__text">{hero.heroText}</p>}
                  {hero.heroClosing && <p className="hero__closing">{hero.heroClosing}</p>}
                  <div className="btn-row">
                    {f.buttons.map((b, i) => (
                      <CmsLink key={`${b.url}-${i}`} to={b.url} className={HERO_BUTTONS[i % 3]}>{b.text}{i === 0 && <> <ArrowRight aria-hidden="true" /></>}</CmsLink>
                    ))}
                  </div>
                  <ul className="values-strip" aria-label="Our core values">
                    {f.values.map((v, i) => { const I = VALUE_ICONS[i % 3]; return <li key={v}><I aria-hidden="true" /> {v}</li>; })}
                  </ul>
                </div>
                <div className="hero__visual">
                  <PhotoFrame page="home" section="hero" priority alt="A senior citizen receiving care and companionship" icon="hand-heart" caption="Care, respect and a dignified life" />
                  <div className="hero__badge">
                    <span className="icon-badge icon-badge--sm icon-badge--gold"><Compass aria-hidden="true" /></span>
                    {f.badge}
                  </div>
                </div>
              </div>
            </section>
          ),
          intro: (f) => (
            <section className="section section--white" aria-labelledby="intro-title">
              <div className="container split">
                <div className="reveal">
                  <p className="eyebrow">{f.eyebrow}</p>
                  <h2 id="intro-title">{f.title}</h2>
                  {f.paragraphs.map((p, i) => <p key={i} className={i === 0 ? 'lead' : undefined}>{p}</p>)}
                  {f.link?.url && <CmsLink to={f.link.url} className="link-arrow">{f.link.text} <ArrowRight aria-hidden="true" /></CmsLink>}
                </div>
                <div className="reveal">
                  <PhotoFrame page="home" section="community" alt="Senior citizens taking part in a community activity" icon="users" tone="sand" caption="No elder left behind" />
                </div>
              </div>
            </section>
          ),
          purpose: (f) => (
            <section className="section" aria-labelledby="purpose-title">
              <div className="container split split--top">
                <div className="reveal">
                  <p className="eyebrow">{f.eyebrow}</p>
                  <h2 id="purpose-title">{f.title}</h2>
                  {f.paragraphs.map((p) => <p key={p}>{p}</p>)}
                  {f.highlight && <p className="highlight">{f.highlight}</p>}
                </div>
                <div className="card card--cream reveal">
                  <h3>{f.listTitle}</h3>
                  <ul className="check-list" style={{ marginTop: '1.25rem' }}>
                    {f.list.map((c) => <li key={c}>{c}</li>)}
                  </ul>
                </div>
              </div>
            </section>
          ),
          focus: (f) => (
            <section className="section section--beige" aria-labelledby="focus-title">
              <div className="container">
                <SectionHead eyebrow={f.eyebrow} title={f.title} id="focus-title">
                  {f.lead && <p className="lead">{f.lead}</p>}
                </SectionHead>
                <div className="grid grid-4">
                  {f.items.map((item, i) => (
                    <CmsLink key={`${item.title}-${i}`} to={item.url || '/our-services'} className="card card--hover card--link reveal">
                      {homeCardThumbs[item.url]
                        ? <img className="service-card__thumb card-thumb card-thumb--focus" src={homeCardThumbs[item.url].src} srcSet={`${homeCardThumbs[item.url].src} 180w, ${homeCardThumbs[item.url].wideSmall} 600w`} sizes="(max-width: 600px) 92vw, 260px" alt={homeCardThumbs[item.url].alt} width="260" height="132" loading="lazy" decoding="async" />
                        : <span className="icon-badge"><Icon name={item.icon} /></span>}
                      <span className="num">{String(i + 1).padStart(2, '0')}</span>
                      <h3>{item.title}</h3>
                      <p className="muted">{item.text}</p>
                      <span className="link-arrow">{f.itemLinkText} <ArrowRight aria-hidden="true" /></span>
                    </CmsLink>
                  ))}
                  {f.featureTitle && (
                    <CmsLink to={f.featureLink?.url || '/our-services'} className="card card--link card--feature reveal">
                      <h3>{f.featureTitle}</h3>
                      <p>{f.featureText}</p>
                      <span className="link-arrow">{f.featureLink?.text} <ArrowRight aria-hidden="true" /></span>
                    </CmsLink>
                  )}
                </div>
              </div>
            </section>
          ),
          services: (f) => (
            <section className="section" aria-labelledby="services-title">
              <div className="container">
                <SectionHead eyebrow={f.eyebrow} title={f.title} id="services-title">
                  {f.lead && <p className="lead">{f.lead}</p>}
                </SectionHead>
                <div className="grid grid-4">
                  {f.items.map((c, i) => (
                    <CmsLink key={`${c.title}-${i}`} to={c.url || '/our-services'} className="card card--hover card--link reveal">
                      {homeCardThumbs[c.url]
                        ? <img className="service-card__thumb card-thumb card-thumb--media" src={homeCardThumbs[c.url].src} srcSet={`${homeCardThumbs[c.url].src} 180w, ${homeCardThumbs[c.url].wideSmall} 600w`} sizes="(max-width: 600px) 92vw, 300px" alt={homeCardThumbs[c.url].alt} width="300" height="150" loading="lazy" decoding="async" />
                        : <span className="icon-badge icon-badge--gold"><Icon name={c.icon} /></span>}
                      <h3>{c.title}</h3>
                      <p className="muted">{c.text}</p>
                      <span className="link-arrow">{f.itemLinkText} <ArrowRight aria-hidden="true" /></span>
                    </CmsLink>
                  ))}
                </div>
                {f.button?.url && (
                  <div style={{ marginTop: '2.5rem', textAlign: 'center' }}>
                    <CmsLink to={f.button.url} className="btn btn--outline">{f.button.text} <ArrowRight aria-hidden="true" /></CmsLink>
                  </div>
                )}
              </div>
            </section>
          ),
          why: (f) => (
            <section className="section section--green" aria-labelledby="why-title">
              <div className="container split">
                <div className="reveal">
                  <p className="eyebrow">{f.eyebrow}</p>
                  <h2 id="why-title" style={{ fontSize: 'var(--fs-xl)', lineHeight: 1.3 }}>{f.title}</h2>
                  {f.lead && <p className="lead">{f.lead}</p>}
                </div>
                <ul className="check-list reveal" style={{ fontSize: 'var(--fs-md)' }}>
                  {f.list.map((p) => <li key={p}>{p}</li>)}
                </ul>
              </div>
            </section>
          ),
          vision: (f) => (
            <section className="section section--beige" aria-labelledby="vm-title">
              <div className="container">
                <SectionHead eyebrow={f.eyebrow} title={f.title} center id="vm-title" />
                <div className="grid grid-2">
                  <article className="statement reveal">
                    <h3><span className="icon-badge icon-badge--sm"><EyeIcon aria-hidden="true" /></span> {f.visionLabel}</h3>
                    <p>{content.about.vision}</p>
                  </article>
                  <article className="statement reveal">
                    <h3><span className="icon-badge icon-badge--sm icon-badge--gold"><Target aria-hidden="true" /></span> {f.missionLabel}</h3>
                    <p>{content.about.mission}</p>
                  </article>
                </div>
              </div>
            </section>
          ),
          join: (f) => (
            <section className="section" aria-label="Join our mission">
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
