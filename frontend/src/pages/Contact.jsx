import { useSearchParams } from 'react-router-dom';
import { Building2, MapPin, Phone, Mail, Clock, Globe, MessageCircle } from 'lucide-react';
import Seo from '../components/Seo.jsx';
import PageHero from '../components/ui/PageHero.jsx';
import SectionHead from '../components/ui/SectionHead.jsx';
import Accordion from '../components/ui/Accordion.jsx';
import ContactValue, { telHref, mailHref } from '../components/ui/ContactValue.jsx';
import { SOCIALS } from '../components/ui/SocialIcons.jsx';
import { Loading, ErrorState, EmptyState } from '../components/ui/States.jsx';
import EnquiryForm from '../components/forms/EnquiryForm.jsx';
import PhotoFrame from '../components/ui/PhotoFrame.jsx';
import { useSiteContent } from '../context/SiteContentContext.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { legalLinks } from '../content/navigation.js';
import { Link } from 'react-router-dom';
import PageBuilder from '../components/cms/PageBuilder.jsx';

// Section text comes from MongoDB (Admin → Contact Page); contact details, map and FAQs from their own settings.
export default function Contact() {
  const [params] = useSearchParams();
  const presetType = params.get('type') || '';
  const { content } = useSiteContent();
  const { contact, social } = content;
  const faqs = useFetch('/faqs');

  const rows = [
    { icon: Building2, label: 'Organisation Name', node: <span>{contact.organisationName}</span> },
    { icon: MapPin, label: 'Registered Office Address', node: <ContactValue field="address" value={contact.address} /> },
    { icon: Phone, label: 'Phone Number', node: <ContactValue field="phone" value={contact.phone} href={telHref(contact.phone)} /> },
    ...(contact.whatsapp ? [{ icon: MessageCircle, label: 'WhatsApp', node: <a href={`https://wa.me/${contact.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer">{contact.whatsapp}</a> }] : []),
    { icon: Mail, label: 'Email Address', node: <ContactValue field="email" value={contact.email} href={mailHref(contact.email)} /> },
    { icon: Clock, label: 'Working Hours', node: <ContactValue field="workingHours" value={contact.workingHours} /> },
    { icon: Globe, label: 'Website', node: <ContactValue field="website" value={contact.website} href={contact.website || undefined} /> },
  ];

  return (
    <>
      <Seo title="Contact Us and Enquiry" description="Contact Shuleen Welfare Foundation for elderly care assistance, healthcare support, volunteering, donations, CSR partnerships or institutional collaboration." />
      <PageBuilder
        page="contact"
        builtins={{
          banner: (f) => <PageHero eyebrow={f.eyebrow} title={f.title} intro={f.intro} crumbs={[{ label: 'Contact Us' }]} />,
          details: (f) => (
            <section className="section section--white" aria-labelledby="enquiry-title">
              <div className="container split split--top">
                <div>
                  <h2 style={{ fontSize: 'var(--fs-xl)' }}>{f.infoTitle}</h2>
                  <ul className="contact-list" style={{ marginTop: '1.5rem' }}>
                    {rows.map(({ icon: I, label, node }) => (
                      <li key={label}>
                        <span className="icon-badge icon-badge--sm"><I aria-hidden="true" /></span>
                        <div><span className="label">{label}</span><span className="value">{node}</span></div>
                      </li>
                    ))}
                  </ul>

                  <div style={{ marginTop: '2.75rem' }}>
                    <h2 style={{ fontSize: 'var(--fs-xl)' }} id="connect">{f.socialTitle}</h2>
                    {f.socialText && <p className="muted">{f.socialText}</p>}
                    <ul className="social-row" aria-labelledby="connect">
                      {SOCIALS.map(({ key, label, Icon }) => (
                        <li key={key}>
                          {social[key] ? (
                            <a href={social[key]} target="_blank" rel="noopener noreferrer"><Icon aria-hidden="true" /> {label}<span className="sr-only"> (opens in a new tab)</span></a>
                          ) : (
                            <span title="Link to be added"><Icon aria-hidden="true" /> {label} <span className="sr-only">– link to be added</span></span>
                          )}
                        </li>
                      ))}
                    </ul>
                    <PhotoFrame page="contact" section="connect" optional ratio="4 / 3" className="photo--spaced" />
                  </div>
                </div>

                <div id="enquiry" className="form-card">
                  <h2 id="enquiry-title" style={{ fontSize: 'var(--fs-xl)' }}>{f.formTitle}</h2>
                  {f.formIntro && <p className="form-intro">{f.formIntro}</p>}
                  <EnquiryForm presetType={presetType} />
                </div>
              </div>
            </section>
          ),
          location: (f) => (
            <section className="section section--beige" aria-labelledby="location">
              <div className="container">
                <SectionHead eyebrow={f.eyebrow} title={f.title} id="location" />
                {contact.mapEmbedUrl ? (
                  <div className="map-frame">
                    <iframe title="Shuleen Welfare Foundation location on Google Maps" src={contact.mapEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
                  </div>
                ) : (
                  <div className="map-frame map-frame--empty">
                    <div>
                      <MapPin aria-hidden="true" />
                      <strong style={{ color: 'var(--green-900)' }}>Map location to be added</strong>
                      <span className="placeholder">[Google Maps location / map embed – to be added]</span>
                    </div>
                  </div>
                )}
              </div>
            </section>
          ),
          faq: (f) => (
            <section className="section" aria-labelledby="faq">
              <div className="container container--narrow">
                <SectionHead eyebrow={f.eyebrow} title={f.title} center id="faq" />
                {faqs.loading && !faqs.data && <Loading label="Loading questions…" />}
                {faqs.error && <ErrorState title="We could not load the FAQs" error={faqs.error} onRetry={faqs.reload} />}
                {faqs.data && faqs.data.length === 0 && <EmptyState title="No questions published yet" message="Please send us an enquiry and our team will respond." />}
                {faqs.data && faqs.data.length > 0 && <Accordion items={faqs.data} />}

                <nav aria-label="Policies" className="pill-nav" style={{ justifyContent: 'center', marginTop: '3rem' }}>
                  {legalLinks.map((l) => <Link key={l.to} to={l.to}>{l.label}</Link>)}
                </nav>
              </div>
            </section>
          ),
        }}
      />
    </>
  );
}
