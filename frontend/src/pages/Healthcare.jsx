import Seo from '../components/Seo.jsx';
import PageHero from '../components/ui/PageHero.jsx';
import { programmeImages, programmeSectionThumbs } from '../content/programmeImages.js';
import ProgrammeBlock from '../components/ui/ProgrammeBlock.jsx';
import SectionHead from '../components/ui/SectionHead.jsx';
import PhotoFrame from '../components/ui/PhotoFrame.jsx';
import CtaBand from '../components/ui/CtaBand.jsx';
import { healthcare } from '../content/pages.js';

export default function Healthcare() {
  return (
    <>
      <Seo title="Healthcare Programmes" description="Primary healthcare, vision restoration and correction, telehealth and palliative care initiatives for disadvantaged senior citizens." />
      <PageHero eyebrow="Healthcare Programmes" title={healthcare.title} intro={healthcare.intro} crumbs={[{ label: 'Our Services', to: '/our-services' }, { label: 'Healthcare' }]} image={programmeImages.healthcare}>
        <nav aria-label="On this page" className="pill-nav" style={{ marginTop: '1.75rem' }}>
          {healthcare.programmes.map((p) => <a key={p.id} href={`#${p.id}`}>{p.title}</a>)}
        </nav>
      </PageHero>

      <section className="section section--white">
        <div className="container">
          {healthcare.programmes.map((p, i) => (
            <ProgrammeBlock key={p.id} index={i + 1} {...p} items={p.activities} thumb={programmeSectionThumbs[p.id]} thumbLayout="stacked">
              <PhotoFrame page="healthcare" section={p.id} optional ratio="16 / 10" className="photo--spaced" />
            </ProgrammeBlock>
          ))}
        </div>
      </section>

      <section className="section section--beige" aria-labelledby="hc-approach">
        <div className="container split split--top">
          <div>
            <SectionHead eyebrow="Our Healthcare Approach" title={healthcare.approachIntro} id="hc-approach" />
            <PhotoFrame page="healthcare" section="approach" alt="An elderly person at a community health camp" icon="stethoscope" caption="Accessible and compassionate care" ratio="16 / 10" />
          </div>
          <ul className="term-list reveal">
            {healthcare.approach.map((a) => (
              <li key={a.title}><strong>{a.title}</strong><span className="muted">{a.text}</span></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section--green" aria-labelledby="hc-goal">
        <div className="container container--narrow" style={{ textAlign: 'center' }}>
          <p className="eyebrow" style={{ justifyContent: 'center' }}>Our Goal</p>
          <h2 id="hc-goal" className="reveal" style={{ fontSize: 'var(--fs-xl)', lineHeight: 1.35 }}>{healthcare.goal}</h2>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <CtaBand
            title="Help make elderly healthcare more accessible"
            text="Support our healthcare initiatives, partner with us, or get in touch to learn more."
            actions={[
              { label: 'Support Elderly Healthcare', to: '/get-involved#donate' },
              { label: 'Partner With Us', to: '/contact-us?type=Institutional%20Collaboration#enquiry' },
              { label: 'Contact Us', to: '/contact-us' },
            ]}
          />
        </div>
      </section>
    </>
  );
}
