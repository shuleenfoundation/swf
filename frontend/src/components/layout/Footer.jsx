import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail } from 'lucide-react';
import Brand from '../ui/Logo.jsx';
import ContactValue, { telHref, mailHref } from '../ui/ContactValue.jsx';
import { SOCIALS } from '../ui/SocialIcons.jsx';
import { useSiteContent } from '../../context/SiteContentContext.jsx';
import { footerQuickLinks, footerFocusAreas, legalLinks } from '../../content/navigation.js';

export default function Footer() {
  const { content } = useSiteContent();
  const { contact, social, footer } = content;
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="brand brand--full" aria-label="Shuleen Welfare Foundation – Home"><Brand variant="full" eager={false} /></Link>
            <p className="footer-tagline">{footer.tagline}</p>
            <p>{footer.description}</p>
            <ul className="socials" aria-label="Social media">
              {SOCIALS.map(({ key, label, Icon }) => (
                <li key={key}>
                  {social[key] ? (
                    <a href={social[key]} target="_blank" rel="noopener noreferrer" aria-label={`${label} (opens in a new tab)`}><Icon aria-hidden="true" /></a>
                  ) : (
                    <span title={`${label} link to be added`} aria-label={`${label} – link to be added`} role="img"><Icon aria-hidden="true" /></span>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <nav aria-labelledby="footer-quick">
            <h2 id="footer-quick">Quick Links</h2>
            <ul className="footer-links">
              {footerQuickLinks.map((l) => <li key={l.to}><Link to={l.to}>{l.label}</Link></li>)}
            </ul>
          </nav>

          <nav aria-labelledby="footer-focus">
            <h2 id="footer-focus">Our Focus Areas</h2>
            <ul className="footer-links">
              {footerFocusAreas.map((l) => <li key={l.label}><Link to={l.to}>{l.label}</Link></li>)}
            </ul>
          </nav>

          <div>
            <h2>Contact Us</h2>
            <ul className="footer-contact">
              <li><MapPin aria-hidden="true" /><span><span className="sr-only">Address: </span><ContactValue field="address" value={contact.address} /></span></li>
              <li><Phone aria-hidden="true" /><span><span className="sr-only">Phone: </span><ContactValue field="phone" value={contact.phone} href={telHref(contact.phone)} /></span></li>
              <li><Mail aria-hidden="true" /><span><span className="sr-only">Email: </span><ContactValue field="email" value={contact.email} href={mailHref(contact.email)} /></span></li>
            </ul>
            <Link to="/contact-us#enquiry" className="btn btn--light btn--sm" style={{ marginTop: '1.5rem' }}>Send an Enquiry</Link>
          </div>
        </div>
      </div>
      <div className="container footer-bottom">
        <p style={{ margin: 0 }}>© {year} Shuleen Welfare Foundation. All Rights Reserved.</p>
        <ul aria-label="Legal">
          {legalLinks.map((l) => <li key={l.to}><Link to={l.to}>{l.label}</Link></li>)}
        </ul>
      </div>
    </footer>
  );
}
