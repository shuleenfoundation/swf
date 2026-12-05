import Seo from '../components/Seo.jsx';
import PageHero from '../components/ui/PageHero.jsx';
import { programmeImages, programmeSectionThumbs } from '../content/programmeImages.js';
import ProgrammeBlock from '../components/ui/ProgrammeBlock.jsx';
import PhotoFrame from '../components/ui/PhotoFrame.jsx';
import CtaBand from '../components/ui/CtaBand.jsx';
import { awareness } from '../content/pages.js';

export default function Awareness() {
  return (
    <>
      <Seo title="Awareness, Advocacy and Research" description="Awareness and training workshops, intergenerational engagement, senior citizens' rights and policy awareness, and research on ageing-related issues." />
      <PageHero eyebrow="Awareness, Advocacy and Research" title={awareness.title} intro={awareness.intro} crumbs={[{ label: 'Our Services', to: '/our-services' }, { label: 'Awareness & Advocacy' }]} image={programmeImages.awareness}>
        <nav aria-label="On this page" className="pill-nav" style={{ marginTop: '1.75rem' }}>
          {awareness.sections.map((p) => <a key={p.id} href={`#${p.id}`}>{p.title}</a>)}
        </nav>
      </PageHero>

      <section className="section section--white">
        <div className="container">
          {awareness.sections.map((s, i) => (
            <ProgrammeBlock key={s.id} index={i + 1} {...s} thumb={programmeSectionThumbs[s.id]} thumbLayout="stacked">
              <PhotoFrame page="awareness" section={s.id} optional ratio="16 / 10" className="photo--spaced" />
            </ProgrammeBlock>
          ))}
        </div>
      </section>

      <section className="section section--beige" aria-labelledby="aw-goal">
        <div className="container split">
          <div className="reveal">
            <p className="eyebrow">Our Goal</p>
            <h2 id="aw-goal" style={{ fontSize: 'var(--fs-xl)', lineHeight: 1.35 }}>{awareness.goal}</h2>
          </div>
          <PhotoFrame page="awareness" section="goal" alt="Students and senior citizens sharing experiences at a community event" icon="users-round" caption="Respected, protected, included" ratio="16 / 10" />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <CtaBand
            title="Join us in protecting the rights of older persons"
            text="Volunteer for awareness programmes, collaborate on research, or invite us to run a workshop in your community."
            actions={[
              { label: 'Become a Volunteer', to: '/get-involved#volunteer-form' },
              { label: 'Institutional Collaboration', to: '/contact-us?type=Institutional%20Collaboration#enquiry' },
            ]}
          />
        </div>
      </section>
    </>
  );
}
