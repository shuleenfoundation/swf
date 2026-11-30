import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Eye as EyeIcon, Target, HeartHandshake, ShieldCheck, Users } from 'lucide-react';
import Seo from '../components/Seo.jsx';
import Icon from '../components/ui/Icon.jsx';
import PhotoFrame from '../components/ui/PhotoFrame.jsx';
import SectionHead from '../components/ui/SectionHead.jsx';
import CtaBand from '../components/ui/CtaBand.jsx';
import { useSiteContent } from '../context/SiteContentContext.jsx';
import { home, about, programmeCategories } from '../content/pages.js';

export default function Home() {
  const { content } = useSiteContent();
  const hero = content.home;

  return (
    <>
      <Seo description="Shuleen Welfare Foundation supports senior citizens and disadvantaged elderly individuals through healthcare assistance, elderly care, social support, rehabilitation, awareness, and community development initiatives." />

      {/* 1. Hero */}
      <section className="hero" aria-labelledby="hero-title">
        <div className="container hero__grid">
          <div>
            <p className="eyebrow">Shuleen Welfare Foundation</p>
            <h1 id="hero-title">{hero.heroTitle}</h1>
            <p className="lead">{hero.heroLead}</p>
            {hero.heroText && <p className="hero__text">{hero.heroText}</p>}
            {hero.heroClosing && <p className="hero__closing">{hero.heroClosing}</p>}
            <div className="btn-row">
              <Link to="/our-services" className="btn">Explore Our Services <ArrowRight aria-hidden="true" /></Link>
              <Link to="/about-us" className="btn btn--outline">About Us</Link>
              <Link to="/get-involved" className="btn btn--gold">Get Involved</Link>
            </div>
            <ul className="values-strip" aria-label="Our core values">
              <li><HeartHandshake aria-hidden="true" /> Compassion</li>
              <li><ShieldCheck aria-hidden="true" /> Dignity and Respect</li>
              <li><Users aria-hidden="true" /> Community Participation</li>
            </ul>
          </div>
          <div className="hero__visual">
            <PhotoFrame page="home" section="hero" priority alt="A senior citizen receiving care and companionship" icon="hand-heart" caption="Care, respect and a dignified life" />
            <div className="hero__badge">
              <span className="icon-badge icon-badge--sm icon-badge--gold"><Compass aria-hidden="true" /></span>
              Holistic elder care across healthcare, agecare, livelihoods and advocacy
            </div>
          </div>
        </div>
      </section>

      {/* 2. Introduction */}
      <section className="section section--white" aria-labelledby="intro-title">
        <div className="container split">
          <div className="reveal">
            <p className="eyebrow">About the Foundation</p>
            <h2 id="intro-title">{about.title}</h2>
            <p className="lead">{about.paragraphs[0]}</p>
            <p>{about.paragraphs[1]}</p>
            <Link to="/about-us" className="link-arrow">Learn more about us <ArrowRight aria-hidden="true" /></Link>
          </div>
          <div className="reveal">
            <PhotoFrame page="home" section="community" alt="Senior citizens taking part in a community activity" icon="users" tone="sand" caption="No elder left behind" />
          </div>
        </div>
      </section>

      {/* 3. Our Purpose */}
      <section className="section" aria-labelledby="purpose-title">
        <div className="container split split--top">
          <div className="reveal">
            <p className="eyebrow">{home.purpose.eyebrow}</p>
            <h2 id="purpose-title">{home.purpose.title}</h2>
            {home.purpose.paragraphs.map((p) => <p key={p}>{p}</p>)}
            <p className="highlight">{home.purpose.highlight}</p>
          </div>
          <div className="card card--cream reveal">
            <h3>Challenges many elderly individuals face</h3>
            <ul className="check-list" style={{ marginTop: '1.25rem' }}>
              {home.purpose.challenges.map((c) => <li key={c}>{c}</li>)}
            </ul>
          </div>
        </div>
      </section>

      {/* 4. Focus areas */}
      <section className="section section--beige" aria-labelledby="focus-title">
        <div className="container">
          <SectionHead eyebrow={home.whatWeDo.eyebrow} title={home.whatWeDo.title} id="focus-title">
            <p className="lead">Six focus areas addressing the physical, emotional, social, and economic well-being of senior citizens.</p>
          </SectionHead>
          <div className="grid grid-4">
            {home.whatWeDo.items.map((item, i) => (
              <Link key={item.title} to={item.to} className="card card--hover card--link reveal">
                <span className="icon-badge"><Icon name={item.icon} /></span>
                <span className="num">{String(i + 1).padStart(2, '0')}</span>
                <h3>{item.title}</h3>
                <p className="muted">{item.text}</p>
                <span className="link-arrow">Learn more <ArrowRight aria-hidden="true" /></span>
              </Link>
            ))}
            <Link to="/our-services" className="card card--link card--feature reveal">
              <h3>Explore all our services</h3>
              <p>Eighteen services across healthcare, agecare, livelihoods and resilience, and awareness and advocacy.</p>
              <span className="link-arrow">View services <ArrowRight aria-hidden="true" /></span>
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Our Services */}
      <section className="section" aria-labelledby="services-title">
        <div className="container">
          <SectionHead eyebrow="Our Services" title="Holistic Care and Support for Senior Citizens" id="services-title">
            <p className="lead">An integrated approach covering healthcare, agecare, livelihood support, emergency assistance, awareness, and advocacy.</p>
          </SectionHead>
          <div className="grid grid-4">
            {programmeCategories.map((c) => (
              <Link key={c.key} to={c.to} className="card card--hover card--link reveal">
                <span className="icon-badge icon-badge--gold"><Icon name={c.icon} /></span>
                <h3>{c.title}</h3>
                <p className="muted">{c.text}</p>
                <span className="link-arrow">Explore <ArrowRight aria-hidden="true" /></span>
              </Link>
            ))}
          </div>
          <div style={{ marginTop: '2.5rem', textAlign: 'center' }}>
            <Link to="/our-services" className="btn btn--outline">Explore Our Services <ArrowRight aria-hidden="true" /></Link>
          </div>
        </div>
      </section>

      {/* 6. Why Elderly Care Matters */}
      <section className="section section--green" aria-labelledby="why-title">
        <div className="container split">
          <div className="reveal">
            <p className="eyebrow">{home.why.eyebrow}</p>
            <h2 id="why-title" style={{ fontSize: 'var(--fs-xl)', lineHeight: 1.3 }}>{home.why.title}</h2>
            <p className="lead">{home.why.intro}</p>
          </div>
          <ul className="check-list reveal" style={{ fontSize: 'var(--fs-md)' }}>
            {home.why.points.map((p) => <li key={p}>{p}</li>)}
          </ul>
        </div>
      </section>

      {/* 7. Vision & Mission */}
      <section className="section section--beige" aria-labelledby="vm-title">
        <div className="container">
          <SectionHead eyebrow="Vision & Mission" title="What guides our work" center id="vm-title" />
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

      {/* 8. Get Involved */}
      <section className="section" aria-label="Join our mission">
        <div className="container">
          <CtaBand
            title={home.join.title}
            text={home.join.text}
            actions={[
              { label: 'Join Us', to: '/get-involved' },
              { label: 'Support Our Mission', to: '/get-involved#donate' },
              { label: 'Contact Us', to: '/contact-us' },
            ]}
          />
        </div>
      </section>
    </>
  );
}
