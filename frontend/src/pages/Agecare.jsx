import Seo from '../components/Seo.jsx';
import PageHero from '../components/ui/PageHero.jsx';
import { programmeImages, programmeSectionThumbs, disasterPointThumbs } from '../content/programmeImages.js';
import ProgrammeBlock from '../components/ui/ProgrammeBlock.jsx';
import PhotoFrame from '../components/ui/PhotoFrame.jsx';
import Icon from '../components/ui/Icon.jsx';
import CtaBand from '../components/ui/CtaBand.jsx';
import { agecare } from '../content/pages.js';

export default function Agecare() {
  const { senior, active, shg, financial, disaster, resilient } = agecare;
  const toc = [senior, active, shg, financial, disaster];
  return (
    <>
      <Seo title="Agecare, Livelihoods and Community Resilience" description="Senior care and residential support, active ageing, elder self-help groups, financial and digital empowerment, and disaster management for older people." />
      <PageHero eyebrow="Agecare, Livelihoods and Community Resilience" title={agecare.title} intro={agecare.intro} crumbs={[{ label: 'Our Services', to: '/our-services' }, { label: 'Agecare & Livelihoods' }]} image={programmeImages.agecare}>
        <nav aria-label="On this page" className="pill-nav" style={{ marginTop: '1.75rem' }}>
          {toc.map((p) => <a key={p.id} href={`#${p.id}`}>{p.title}</a>)}
        </nav>
      </PageHero>

      <section className="section section--white">
        <div className="container">
          <ProgrammeBlock {...senior} thumb={programmeSectionThumbs[senior.id]} thumbLayout="stacked">
            <PhotoFrame page="agecare" section="senior-care" optional ratio="16 / 10" className="photo--spaced" />
          </ProgrammeBlock>
          <ProgrammeBlock {...active} thumb={programmeSectionThumbs[active.id]} thumbLayout="stacked">
            <PhotoFrame page="agecare" section="active-ageing" optional ratio="16 / 10" className="photo--spaced" />
          </ProgrammeBlock>
          <ProgrammeBlock {...shg} thumbLayout="stacked">
            <PhotoFrame page="agecare" section="livelihoods" alt="Senior citizens participating in a self-help group meeting" icon="users" tone="sand" caption="Mutual support and savings" ratio="16 / 10" className="programme__media" />
          </ProgrammeBlock>
          <ProgrammeBlock {...financial} thumb={programmeSectionThumbs[financial.id]} thumbLayout="stacked">
            <PhotoFrame page="agecare" section="financial-digital" optional ratio="16 / 10" className="photo--spaced" />
          </ProgrammeBlock>
        </div>
      </section>

      <section id={disaster.id} className="section section--beige" aria-labelledby="dm-title">
        <div className="container">
          <div className="section-head reveal">
            <p className="eyebrow">Emergency Response</p>
            <h2 id="dm-title">{disaster.title}</h2>
            <p className="lead">{disaster.intro}</p>
            <p className="programme__label" style={{ marginTop: '1rem' }}>{disaster.listLabel}</p>
          </div>
          <div className="grid grid-3">
            {disaster.phases.map((ph, i) => (
              <article key={ph.title} className="card reveal">
                <span className="icon-badge icon-badge--gold"><Icon name={ph.icon} /></span>
                <span className="num" style={{ fontFamily: 'var(--font-serif)', color: 'var(--gold-600)' }}>Phase {i + 1}</span>
                <h3>{ph.title}</h3>
                <ul className="dot-list point-list">
                  {ph.items.map((x) => (
                    <li key={x} className={disasterPointThumbs[x] ? 'has-thumb' : undefined}>
                      {disasterPointThumbs[x] && <img className="service-card__thumb point-thumb" src={disasterPointThumbs[x].src} alt={disasterPointThumbs[x].alt} width="68" height="68" loading="lazy" decoding="async" />}
                      <span>{x}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <PhotoFrame page="agecare" section="disaster-management" optional ratio="16 / 9" className="photo--spaced" />
        </div>
      </section>

      <section className="section section--green" aria-labelledby="resilient">
        <div className="container container--narrow" style={{ textAlign: 'center' }}>
          <p className="eyebrow" style={{ justifyContent: 'center' }}>Community</p>
          <h2 id="resilient" className="reveal">{resilient.title}</h2>
          {resilient.paragraphs.map((p) => <p key={p} className="lead reveal">{p}</p>)}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <CtaBand
            title="Help create elder-friendly communities"
            text="Volunteer your time, support an elderly person, or enquire about our agecare initiatives."
            actions={[
              { label: 'Become a Volunteer', to: '/get-involved#volunteer-form' },
              { label: 'Support an Elderly Person', to: '/get-involved#donate' },
              { label: 'Enquire About Elderly Care', to: '/contact-us?type=Elderly%20Care%20Assistance#enquiry' },
            ]}
          />
        </div>
      </section>
    </>
  );
}
