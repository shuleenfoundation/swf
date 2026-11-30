import { Link } from 'react-router-dom';
import { ArrowRight, Eye as EyeIcon, Target } from 'lucide-react';
import Seo from '../components/Seo.jsx';
import PageHero from '../components/ui/PageHero.jsx';
import SectionHead from '../components/ui/SectionHead.jsx';
import PhotoFrame from '../components/ui/PhotoFrame.jsx';
import Icon from '../components/ui/Icon.jsx';
import CtaBand from '../components/ui/CtaBand.jsx';
import { useSiteContent } from '../context/SiteContentContext.jsx';
import { about } from '../content/pages.js';

export default function About() {
  const { content } = useSiteContent();
  return (
    <>
      <Seo title="About Us" description="Shuleen Welfare Foundation is a social welfare organisation committed to improving the quality of life of senior citizens, disadvantaged elderly individuals, and vulnerable communities." />
      <PageHero eyebrow="About Shuleen Welfare Foundation" title={about.title} crumbs={[{ label: 'About Us' }]} />

      <section className="section section--white">
        <div className="container split">
          <div className="reveal">
            {about.paragraphs.map((p, i) => <p key={i} className={i === 0 ? 'lead' : undefined}>{p}</p>)}
          </div>
          <div className="reveal">
            <PhotoFrame page="about" section="intro" alt="Volunteers spending time with senior citizens" icon="heart-handshake" tone="sand" caption="Respect, security and compassion" />
          </div>
        </div>
      </section>

      <section className="section section--beige" aria-labelledby="vm">
        <div className="container">
          <h2 id="vm" className="sr-only">Our Vision and Mission</h2>
          <div className="grid grid-2">
            <article className="statement reveal">
              <h3><span className="icon-badge icon-badge--sm"><EyeIcon aria-hidden="true" /></span> Our Vision</h3>
              <p>{content.about.vision}</p>
            </article>
            <article className="statement reveal">
              <h3><span className="icon-badge icon-badge--sm icon-badge--gold"><Target aria-hidden="true" /></span> Our Mission</h3>
              <p>{content.about.mission}</p>
            </article>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="values">
        <div className="container">
          <SectionHead eyebrow="What we stand for" title="Our Core Values" id="values" />
          <div className="grid grid-3">
            {about.values.map((v) => (
              <article key={v.title} className="card reveal">
                <span className="icon-badge"><Icon name={v.icon} /></span>
                <h3>{v.title}</h3>
                <p className="muted">{v.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--white" aria-labelledby="approach">
        <div className="container">
          <SectionHead eyebrow="How we work" title="Our Approach" id="approach">
            <p className="lead">{about.approachIntro}</p>
            <p>{about.approachLead}</p>
          </SectionHead>
          <div className="grid grid-4">
            {about.approach.map((a) => (
              <Link key={a.title} to={a.to} className="card card--cream card--hover card--link reveal">
                <span className="icon-badge icon-badge--gold"><Icon name={a.icon} /></span>
                <h3>{a.title}</h3>
                <p className="muted">{a.text}</p>
                <span className="link-arrow">Learn more <ArrowRight aria-hidden="true" /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--green" aria-labelledby="commitment">
        <div className="container container--narrow" style={{ textAlign: 'center' }}>
          <p className="eyebrow" style={{ justifyContent: 'center' }}>Our Commitment</p>
          <h2 id="commitment" className="reveal" style={{ fontSize: 'var(--fs-xl)', lineHeight: 1.35 }}>{about.commitment[0]}</h2>
          <p className="lead reveal">{about.commitment[1]}</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <CtaBand
            title="Be a part of the change"
            text="Become a volunteer, support a programme, contribute to a cause, or partner with us to make a meaningful difference."
            actions={[{ label: 'Get Involved', to: '/get-involved' }, { label: 'Explore Our Services', to: '/our-services' }]}
          />
        </div>
      </section>
    </>
  );
}
