import { ArrowRight, Eye as EyeIcon, Target } from 'lucide-react';
import Seo from '../components/Seo.jsx';
import PageHero from '../components/ui/PageHero.jsx';
import SectionHead from '../components/ui/SectionHead.jsx';
import PhotoFrame from '../components/ui/PhotoFrame.jsx';
import Icon from '../components/ui/Icon.jsx';
import CtaBand from '../components/ui/CtaBand.jsx';
import { useSiteContent } from '../context/SiteContentContext.jsx';
import PageBuilder from '../components/cms/PageBuilder.jsx';
import CmsLink from '../components/cms/CmsLink.jsx';

// Section text comes from MongoDB (Admin → About Page); vision/mission from General Website Settings.
export default function About() {
  const { content } = useSiteContent();
  return (
    <>
      <Seo title="About Us" description="Shuleen Welfare Foundation is a social welfare organisation committed to improving the quality of life of senior citizens, disadvantaged elderly individuals, and vulnerable communities." />

      <PageBuilder
        page="about"
        builtins={{
          banner: (f) => <PageHero eyebrow={f.eyebrow} title={f.title} intro={f.intro} crumbs={[{ label: 'About Us' }]} />,
          intro: (f) => (
            <section className="section section--white">
              <div className="container split">
                <div className="reveal">
                  {f.paragraphs.map((p, i) => <p key={i} className={i === 0 ? 'lead' : undefined}>{p}</p>)}
                </div>
                <div className="reveal">
                  <PhotoFrame page="about" section="intro" alt="Volunteers spending time with senior citizens" icon="heart-handshake" tone="sand" caption="Respect, security and compassion" className="photo--square" />
                </div>
              </div>
            </section>
          ),
          vision: (f) => (
            <section className="section section--beige" aria-labelledby="vm">
              <div className="container">
                <h2 id="vm" className="sr-only">{f.title}</h2>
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
          values: (f) => (
            <section className="section" aria-labelledby="values">
              <div className="container">
                <SectionHead eyebrow={f.eyebrow} title={f.title} id="values" />
                <div className="grid grid-3">
                  {f.items.map((v, i) => (
                    <article key={`${v.title}-${i}`} className="card reveal">
                      <span className="icon-badge"><Icon name={v.icon} /></span>
                      <h3>{v.title}</h3>
                      <p className="muted">{v.text}</p>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          ),
          approach: (f) => (
            <section className="section section--white" aria-labelledby="approach">
              <div className="container">
                <SectionHead eyebrow={f.eyebrow} title={f.title} id="approach">
                  {f.lead && <p className="lead">{f.lead}</p>}
                  {f.text && <p>{f.text}</p>}
                </SectionHead>
                <div className="grid grid-4">
                  {f.items.map((a, i) => (
                    <CmsLink key={`${a.title}-${i}`} to={a.url || '/our-services'} className="card card--cream card--hover card--link reveal">
                      <span className="icon-badge icon-badge--gold"><Icon name={a.icon} /></span>
                      <h3>{a.title}</h3>
                      <p className="muted">{a.text}</p>
                      <span className="link-arrow">{f.itemLinkText} <ArrowRight aria-hidden="true" /></span>
                    </CmsLink>
                  ))}
                </div>
              </div>
            </section>
          ),
          commitment: (f) => (
            <section className="section section--green" aria-labelledby="commitment">
              <div className="container container--narrow" style={{ textAlign: 'center' }}>
                <p className="eyebrow" style={{ justifyContent: 'center' }}>{f.eyebrow}</p>
                <h2 id="commitment" className="reveal" style={{ fontSize: 'var(--fs-xl)', lineHeight: 1.35 }}>{f.title}</h2>
                {f.lead && <p className="lead reveal">{f.lead}</p>}
              </div>
            </section>
          ),
          cta: (f) => (
            <section className="section">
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
