import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, HandHeart } from 'lucide-react';
import { useDonate } from '../context/DonateContext.jsx';
import Seo from '../components/Seo.jsx';
import PageHero from '../components/ui/PageHero.jsx';
import SectionHead from '../components/ui/SectionHead.jsx';
import Icon from '../components/ui/Icon.jsx';
import PhotoFrame from '../components/ui/PhotoFrame.jsx';
import VolunteerForm from '../components/forms/VolunteerForm.jsx';
import DonationForm from '../components/forms/DonationForm.jsx';
import { getInvolved } from '../content/pages.js';

function WayCta({ cta }) {
  if (cta.to) return <Link to={cta.to} className="link-arrow">{cta.label} <ArrowRight aria-hidden="true" /></Link>;
  return <a href={cta.href} className="link-arrow">{cta.label} <ArrowRight aria-hidden="true" /></a>;
}

export default function GetInvolved() {
  const g = getInvolved;
  const { openDonate } = useDonate();
  return (
    <>
      <Seo title="Get Involved – Support Our Cause" description="Volunteer, support an elderly person, partner through CSR or institutional collaboration, or make a donation enquiry to support senior-citizen welfare." />
      <PageHero eyebrow={g.eyebrow} title={g.title} intro={g.intro} crumbs={[{ label: 'Get Involved' }]}>
        <div className="btn-row" style={{ marginTop: '1.75rem' }}>
          <a href="#volunteer-form" className="btn">Become a Volunteer</a>
          <Link to="/contact-us?type=CSR%20Partnership#enquiry" className="btn btn--outline">Partner With Us</Link>
          <a href="#donate" className="btn btn--gold">Support Our Cause</a>
        </div>
      </PageHero>

      <section className="section section--white" aria-labelledby="ways">
        <div className="container">
          <SectionHead eyebrow="Ways to Get Involved" title="Choose how you would like to help" id="ways" />
          <div className="grid grid-2">
            {g.ways.map((w, i) => (
              <article key={w.id} id={w.id} className="card reveal" style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
                  <span className="icon-badge" style={{ margin: 0 }}><Icon name={w.icon} /></span>
                  <div>
                    <span className="num" style={{ fontFamily: 'var(--font-serif)', color: 'var(--gold-600)', fontSize: '0.95rem' }}>{i + 1}.</span>
                    <h3 style={{ margin: 0 }}>{w.title}</h3>
                  </div>
                </div>
                <p>{w.text}</p>
                {w.listLabel && <p className="programme__label">{w.listLabel}</p>}
                {w.items && <ul className="dot-list" style={{ marginBottom: '1rem' }}>{w.items.map((x) => <li key={x}>{x}</li>)}</ul>}
                {w.note && <p className="programme__goal" style={{ marginTop: 0 }}>{w.note}</p>}
                <div style={{ marginTop: 'auto', paddingTop: '0.75rem' }}><WayCta cta={w.cta} /></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="volunteer-form" className="section section--beige" aria-labelledby="vol-title">
        <div className="container split split--top">
          <div className="reveal">
            <p className="eyebrow">Volunteer Registration</p>
            <h2 id="vol-title">Become a Volunteer</h2>
            <p className="lead">Contribute your time, skills, and compassion to support elderly individuals.</p>
            <p className="muted">Complete the form and our team will contact you about suitable volunteering opportunities.</p>
            <PhotoFrame page="get-involved" section="volunteer" alt="A volunteer spending time with an elderly woman" icon="heart-handshake" tone="sand" caption="Your time can change a life" ratio="4 / 3" />
          </div>
          <div className="form-card">
            <h3>Volunteer registration form</h3>
            <p className="form-intro">Fields marked <span className="req" style={{ color: 'var(--danger)' }}>*</span> are required.</p>
            <VolunteerForm />
          </div>
        </div>
      </section>

      <section id="donate" className="section" aria-labelledby="don-title">
        <div className="container split split--top">
          <div className="reveal">
            <p className="eyebrow">Become a Donor</p>
            <h2 id="don-title">Support Our Cause</h2>
            <p className="lead">Your contribution can support programmes that improve the quality of life of vulnerable elderly individuals.</p>
            <p className="muted">Donations and sponsorships can be directed towards eligible welfare programmes, subject to the Foundation&apos;s applicable legal and financial requirements.</p>
            <div className="btn-row" style={{ marginTop: '1.25rem' }}>
              <button type="button" className="btn btn--gold" aria-haspopup="dialog" onClick={openDonate}><HandHeart aria-hidden="true" /> Donate Now</button>
            </div>

            <PhotoFrame page="get-involved" section="donate" optional ratio="16 / 10" className="photo--spaced" />

            <div className="card card--cream" style={{ marginTop: '2rem' }} id="transparency">
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}><ShieldCheck aria-hidden="true" style={{ color: 'var(--gold-600)' }} /> {g.transparency.title}</h3>
              <p>{g.transparency.intro}</p>
              <p className="programme__label">{g.transparency.lead}</p>
              <ul className="check-list">{g.transparency.items.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          </div>
          <div className="form-card">
            <h3>Donation &amp; sponsorship enquiry</h3>
            <p className="form-intro">Tell us how you would like to help and our team will be in touch.</p>
            <DonationForm />
          </div>
        </div>
      </section>

      <section className="section section--green" aria-labelledby="join-today">
        <div className="container container--narrow" style={{ textAlign: 'center' }}>
          <h2 id="join-today" className="reveal">{g.join.title}</h2>
          <p className="lead reveal">{g.join.text}</p>
          <div className="btn-row" style={{ justifyContent: 'center', marginTop: '2rem' }}>
            <a href="#volunteer-form" className="btn btn--gold">Become a Volunteer</a>
            <Link to="/contact-us?type=CSR%20Partnership#enquiry" className="btn btn--ghost-light">Partner With Us</Link>
            <a href="#donate" className="btn btn--ghost-light">Support Our Cause</a>
          </div>
        </div>
      </section>
    </>
  );
}
