import { ArrowRight, ShieldCheck, HandHeart } from 'lucide-react';
import { useDonate } from '../context/DonateContext.jsx';
import Seo from '../components/Seo.jsx';
import PageHero from '../components/ui/PageHero.jsx';
import SectionHead from '../components/ui/SectionHead.jsx';
import Icon from '../components/ui/Icon.jsx';
import PhotoFrame from '../components/ui/PhotoFrame.jsx';
import VolunteerForm from '../components/forms/VolunteerForm.jsx';
import DonationForm from '../components/forms/DonationForm.jsx';
import PageBuilder from '../components/cms/PageBuilder.jsx';
import CmsLink from '../components/cms/CmsLink.jsx';

const BANNER_BUTTONS = ['btn', 'btn btn--outline', 'btn btn--gold'];
const JOIN_BUTTONS = ['btn btn--gold', 'btn btn--ghost-light', 'btn btn--ghost-light'];

// Section text comes from MongoDB (Admin → Get Involved); the forms and donation flow are unchanged.
export default function GetInvolved() {
  const { openDonate } = useDonate();
  return (
    <>
      <Seo title="Get Involved – Support Our Cause" description="Volunteer, support an elderly person, partner through CSR or institutional collaboration, or make a donation enquiry to support senior-citizen welfare." />

      <PageBuilder
        page="get-involved"
        builtins={{
          banner: (f) => (
            <PageHero eyebrow={f.eyebrow} title={f.title} intro={f.intro} crumbs={[{ label: 'Get Involved' }]}>
              {f.buttons?.length > 0 && (
                <div className="btn-row" style={{ marginTop: '1.75rem' }}>
                  {f.buttons.map((b, i) => <CmsLink key={`${b.url}-${i}`} to={b.url} className={BANNER_BUTTONS[i % 3]}>{b.text}</CmsLink>)}
                </div>
              )}
            </PageHero>
          ),
          ways: (f) => (
            <section className="section section--white" aria-labelledby="ways">
              <div className="container">
                <SectionHead eyebrow={f.eyebrow} title={f.title} id="ways" />
                <div className="grid grid-2">
                  {f.items.map((w, i) => (
                    <article key={w.anchor || `${w.title}-${i}`} id={w.anchor || undefined} className="card reveal" style={{ display: 'flex', flexDirection: 'column' }}>
                      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
                        <span className="icon-badge" style={{ margin: 0 }}><Icon name={w.icon} /></span>
                        <div>
                          <span className="num" style={{ fontFamily: 'var(--font-serif)', color: 'var(--gold-600)', fontSize: '0.95rem' }}>{i + 1}.</span>
                          <h3 style={{ margin: 0 }}>{w.title}</h3>
                        </div>
                      </div>
                      <p>{w.text}</p>
                      {w.listLabel && <p className="programme__label">{w.listLabel}</p>}
                      {w.list?.length > 0 && <ul className="dot-list" style={{ marginBottom: '1rem' }}>{w.list.map((x) => <li key={x}>{x}</li>)}</ul>}
                      {w.note && <p className="programme__goal" style={{ marginTop: 0 }}>{w.note}</p>}
                      {w.url && <div style={{ marginTop: 'auto', paddingTop: '0.75rem' }}><CmsLink to={w.url} className="link-arrow">{w.linkText} <ArrowRight aria-hidden="true" /></CmsLink></div>}
                    </article>
                  ))}
                </div>
              </div>
            </section>
          ),
          volunteer: (f) => (
            <section id="volunteer-form" className="section section--beige" aria-labelledby="vol-title">
              <div className="container split split--top">
                <div className="reveal">
                  <p className="eyebrow">{f.eyebrow}</p>
                  <h2 id="vol-title">{f.title}</h2>
                  {f.lead && <p className="lead">{f.lead}</p>}
                  {f.text && <p className="muted">{f.text}</p>}
                  <PhotoFrame page="get-involved" section="volunteer" alt="A volunteer spending time with an elderly woman" icon="heart-handshake" tone="sand" caption="Your time can change a life" ratio="4 / 3" />
                </div>
                <div className="form-card">
                  <h3>{f.formTitle}</h3>
                  <p className="form-intro">Fields marked <span className="req" style={{ color: 'var(--danger)' }}>*</span> are required.</p>
                  <VolunteerForm />
                </div>
              </div>
            </section>
          ),
          donate: (f) => (
            <section id="donate" className="section" aria-labelledby="don-title">
              <div className="container split split--top">
                <div className="reveal">
                  <p className="eyebrow">{f.eyebrow}</p>
                  <h2 id="don-title">{f.title}</h2>
                  {f.lead && <p className="lead">{f.lead}</p>}
                  {f.text && <p className="muted">{f.text}</p>}
                  <div className="btn-row" style={{ marginTop: '1.25rem' }}>
                    <button type="button" className="btn btn--gold" aria-haspopup="dialog" onClick={openDonate}><HandHeart aria-hidden="true" /> {f.buttonText}</button>
                  </div>

                  <PhotoFrame page="get-involved" section="donate" optional ratio="16 / 10" className="photo--spaced" />

                  {f.transparencyTitle && (
                    <div className="card card--cream" style={{ marginTop: '2rem' }} id="transparency">
                      <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}><ShieldCheck aria-hidden="true" style={{ color: 'var(--gold-600)' }} /> {f.transparencyTitle}</h3>
                      {f.transparencyIntro && <p>{f.transparencyIntro}</p>}
                      {f.transparencyLead && <p className="programme__label">{f.transparencyLead}</p>}
                      <ul className="check-list">{f.transparencyList.map((x) => <li key={x}>{x}</li>)}</ul>
                    </div>
                  )}
                </div>
                <div className="form-card">
                  <h3>{f.formTitle}</h3>
                  <p className="form-intro">{f.formIntro}</p>
                  <DonationForm />
                </div>
              </div>
            </section>
          ),
          join: (f) => (
            <section className="section section--green" aria-labelledby="join-today">
              <div className="container container--narrow" style={{ textAlign: 'center' }}>
                <h2 id="join-today" className="reveal">{f.title}</h2>
                {f.text && <p className="lead reveal">{f.text}</p>}
                <div className="btn-row" style={{ justifyContent: 'center', marginTop: '2rem' }}>
                  {f.buttons.map((b, i) => <CmsLink key={`${b.url}-${i}`} to={b.url} className={JOIN_BUTTONS[i % 3]}>{b.text}</CmsLink>)}
                </div>
              </div>
            </section>
          ),
        }}
      />
    </>
  );
}
