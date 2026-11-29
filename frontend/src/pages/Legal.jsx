import { Link } from 'react-router-dom';
import { Info } from 'lucide-react';
import Seo from '../components/Seo.jsx';
import PageHero from '../components/ui/PageHero.jsx';
import ContactValue, { mailHref } from '../components/ui/ContactValue.jsx';
import { useSiteContent } from '../context/SiteContentContext.jsx';

function LegalPage({ title, description, children }) {
  return (
    <>
      <Seo title={title} description={description} />
      <PageHero title={title} crumbs={[{ label: title }]} />
      <section className="section section--white">
        <div className="container prose">
          <div className="notice" style={{ marginBottom: '2rem' }}>
            <Info aria-hidden="true" />
            <p>This page is a draft prepared for the website and should be reviewed and approved by the Foundation and its legal adviser before final publication. Last updated: <span className="placeholder">[Date – to be added]</span></p>
          </div>
          {children}
        </div>
      </section>
    </>
  );
}

function ContactLine() {
  const { content } = useSiteContent();
  return (
    <p>
      If you have any questions, please contact us through the <Link to="/contact-us#enquiry">enquiry form</Link> or by email at{' '}
      <ContactValue field="email" value={content.contact.email} href={mailHref(content.contact.email)} />.
    </p>
  );
}

export function PrivacyPolicy() {
  return (
    <LegalPage title="Privacy Policy" description="How Shuleen Welfare Foundation collects, uses and protects the personal information you share through this website.">
      <p className="lead">Shuleen Welfare Foundation respects your privacy. This policy explains what information we collect through this website, why we collect it, and how we protect it.</p>
      <h2>Information we collect</h2>
      <p>We only collect the information you choose to provide through our forms:</p>
      <ul>
        <li><strong>Enquiry form:</strong> full name, mobile number, email address, city/district, state, enquiry type, subject, message and preferred contact method.</li>
        <li><strong>Volunteer registration:</strong> name, contact number, email, location, areas of interest, skills, availability and message.</li>
        <li><strong>Donation and sponsorship enquiry:</strong> name, organisation (optional), email, phone, contribution interest, programme preference and message.</li>
      </ul>
      <p>To protect our forms against abuse, we also record the date and time of each submission, the browser type, and a one-way (non-reversible) code derived from the submitting network address.</p>
      <h2>How we use your information</h2>
      <ul>
        <li>To respond to your enquiry and communicate with you regarding the requested assistance.</li>
        <li>To coordinate volunteering opportunities.</li>
        <li>To respond to donation, sponsorship and partnership enquiries.</li>
        <li>To maintain records required for responsible programme management.</li>
      </ul>
      <p>We use your information only with your consent, which you provide when submitting a form.</p>
      <h2>Sharing of information</h2>
      <p>We do not sell or rent your personal information. Where you request assistance that involves a partner institution (for example, a hospital or healthcare provider), relevant details may be shared with that partner only to the extent necessary to facilitate the requested support. Information may also be disclosed where required by law.</p>
      <h2>Data security and retention</h2>
      <p>Information submitted through this website is stored securely and is accessible only to authorised administrators of the Foundation. We retain information only for as long as necessary for the purposes described above or as required by applicable law.</p>
      <h2>Cookies</h2>
      <p>This website does not use advertising or third-party tracking cookies. A strictly necessary cookie is used only for administrator sign-in. If a map is displayed on the Contact page, it is provided by Google Maps and subject to Google&apos;s own privacy policy.</p>
      <h2>Your choices</h2>
      <p>You may request access to, correction of, or deletion of the personal information you have provided to us, in accordance with applicable data protection laws.</p>
      <h2>Contact</h2>
      <ContactLine />
    </LegalPage>
  );
}

export function Terms() {
  return (
    <LegalPage title="Terms & Conditions" description="Terms governing the use of the Shuleen Welfare Foundation website.">
      <p className="lead">By using this website, you agree to the following terms. If you do not agree, please do not use the website.</p>
      <h2>Use of this website</h2>
      <p>This website provides information about Shuleen Welfare Foundation and its welfare initiatives for senior citizens, and allows visitors to submit enquiries, volunteer registrations and support enquiries. You agree to use it lawfully and not to submit false, misleading, offensive or unlawful content.</p>
      <h2>Programmes and assistance</h2>
      <p>Programmes, services and activities described on this website reflect the Foundation&apos;s aims and areas of work. Assistance is subject to programme availability, eligibility, available resources and, where relevant, partner institutions. Submitting an enquiry does not guarantee that assistance will be provided.</p>
      <h2>Donations and sponsorships</h2>
      <p>No payments are collected through this website. Donation and sponsorship enquiries are followed up by the Foundation&apos;s team, and any contribution is subject to the Foundation&apos;s applicable legal and financial requirements.</p>
      <h2>Accuracy of information you provide</h2>
      <p>You are responsible for ensuring that the information you submit is accurate and that you have the right to share any third-party details (for example, those of a family member you are enquiring on behalf of).</p>
      <h2>Intellectual property</h2>
      <p>Content on this website, including text, graphics and logos, belongs to Shuleen Welfare Foundation unless otherwise stated and may not be reproduced for commercial purposes without permission.</p>
      <h2>External links</h2>
      <p>This website may contain links to third-party websites. The Foundation is not responsible for the content or privacy practices of those websites.</p>
      <h2>Changes to these terms</h2>
      <p>The Foundation may update these terms from time to time. Continued use of the website after changes means you accept the revised terms.</p>
      <h2>Governing law</h2>
      <p>These terms are governed by the laws applicable in the jurisdiction of the Foundation&apos;s registered office: <span className="placeholder">[Jurisdiction – to be confirmed]</span>.</p>
      <h2>Contact</h2>
      <ContactLine />
    </LegalPage>
  );
}

export function Disclaimer() {
  return (
    <LegalPage title="Disclaimer" description="Important information about the use of content on the Shuleen Welfare Foundation website.">
      <h2>General information only</h2>
      <p>The information on this website is provided for general informational purposes about the Foundation&apos;s welfare initiatives. It is not medical, legal or financial advice. Please consult a qualified professional regarding any specific health, legal or financial matter.</p>
      <h2>Not an emergency service</h2>
      <p>This website and its enquiry form are not monitored around the clock and must not be used in an emergency. In a medical or other emergency, please contact your local emergency services immediately (in India, the national emergency number is 112).</p>
      <h2>Programme availability</h2>
      <p>Programmes described on this website — including proposed initiatives — reflect the Foundation&apos;s aims and areas of work. Their availability may vary by location and is subject to resources, eligibility and partnerships.</p>
      <h2>External links and third parties</h2>
      <p>Links to external websites, hospitals, institutions or government schemes are provided for convenience and do not imply endorsement. The Foundation is not responsible for third-party content or services.</p>
      <h2>Images</h2>
      <p>Images on this website may be illustrative and may not depict actual beneficiaries.</p>
      <h2>Contact</h2>
      <ContactLine />
    </LegalPage>
  );
}
