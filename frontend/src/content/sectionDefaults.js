// Default content of every built-in page section, in the shape stored in MongoDB (PageSection.fields).
// The database is the source of truth: the backend seeds it from an identical copy
// (backend/data/pageSeed.js – a test keeps the two in sync), and the admin edits it in the page builder.
// The website only uses these values for its first render and as a fallback if the API is unreachable.
import { home, about, programmeCategories, servicesPage, getInvolved, contactPage } from './pages.js';

const link = (text, url) => ({ text, url });
const wayLink = (cta) => cta.to || cta.href;

export const SECTION_DEFAULTS = {
  home: {
    hero: {
      eyebrow: 'Shuleen Welfare Foundation',
      buttons: [link('Explore Our Services', '/our-services'), link('About Us', '/about-us'), link('Get Involved', '/get-involved')],
      values: ['Compassion', 'Dignity and Respect', 'Community Participation'],
      badge: 'Holistic elder care across healthcare, agecare, livelihoods and advocacy',
    },
    intro: {
      eyebrow: 'About the Foundation',
      title: about.title,
      paragraphs: about.paragraphs.slice(0, 2),
      link: link('Learn more about us', '/about-us'),
    },
    purpose: {
      eyebrow: home.purpose.eyebrow,
      title: home.purpose.title,
      paragraphs: home.purpose.paragraphs,
      highlight: home.purpose.highlight,
      listTitle: 'Challenges many elderly individuals face',
      list: home.purpose.challenges,
    },
    focus: {
      eyebrow: home.whatWeDo.eyebrow,
      title: home.whatWeDo.title,
      lead: 'Six focus areas addressing the physical, emotional, social, and economic well-being of senior citizens.',
      items: home.whatWeDo.items.map((i) => ({ icon: i.icon, title: i.title, text: i.text, url: i.to })),
      itemLinkText: 'Learn more',
      featureTitle: 'Explore all our services',
      featureText: 'Eighteen services across healthcare, agecare, livelihoods and resilience, and awareness and advocacy.',
      featureLink: link('View services', '/our-services'),
    },
    services: {
      eyebrow: 'Our Services',
      title: 'Holistic Care and Support for Senior Citizens',
      lead: 'An integrated approach covering healthcare, agecare, livelihood support, emergency assistance, awareness, and advocacy.',
      items: programmeCategories.map((c) => ({ icon: c.icon, title: c.title, text: c.text, url: c.to })),
      itemLinkText: 'Explore',
      button: link('Explore Our Services', '/our-services'),
    },
    why: { eyebrow: home.why.eyebrow, title: home.why.title, lead: home.why.intro, list: home.why.points },
    vision: { eyebrow: 'Vision & Mission', title: 'What guides our work', visionLabel: 'Our Vision', missionLabel: 'Our Mission' },
    join: {
      title: home.join.title,
      text: home.join.text,
      buttons: [link('Join Us', '/get-involved'), link('Support Our Mission', '/get-involved#donate'), link('Contact Us', '/contact-us')],
    },
  },

  about: {
    banner: { eyebrow: 'About Shuleen Welfare Foundation', title: about.title, intro: [] },
    intro: { paragraphs: about.paragraphs },
    vision: { title: 'Our Vision and Mission', visionLabel: 'Our Vision', missionLabel: 'Our Mission' },
    values: { eyebrow: 'What we stand for', title: 'Our Core Values', items: about.values.map((v) => ({ icon: v.icon, title: v.title, text: v.text })) },
    approach: {
      eyebrow: 'How we work',
      title: 'Our Approach',
      lead: about.approachIntro,
      text: about.approachLead,
      items: about.approach.map((a) => ({ icon: a.icon, title: a.title, text: a.text, url: a.to })),
      itemLinkText: 'Learn more',
    },
    commitment: { eyebrow: 'Our Commitment', title: about.commitment[0], lead: about.commitment[1] },
    cta: {
      title: 'Be a part of the change',
      text: 'Become a volunteer, support a programme, contribute to a cause, or partner with us to make a meaningful difference.',
      buttons: [link('Get Involved', '/get-involved'), link('Explore Our Services', '/our-services')],
    },
  },

  services: {
    banner: { eyebrow: 'Our Services', title: servicesPage.title, intro: servicesPage.intro },
    categories: {
      programmeLabel: 'Programme',
      detailsLinkText: 'View programme details',
      readMoreText: 'Read more',
      commitmentEyebrow: 'Our Commitment',
      commitmentText: servicesPage.commitment,
    },
    cta: {
      title: 'Looking for support or information?',
      text: 'Tell us what you need and our team will guide you regarding the relevant information and available support.',
      buttons: [link('Send an Enquiry', '/contact-us#enquiry'), link('Get Involved', '/get-involved')],
    },
  },

  'get-involved': {
    banner: {
      eyebrow: getInvolved.eyebrow,
      title: getInvolved.title,
      intro: getInvolved.intro,
      buttons: [link('Become a Volunteer', '#volunteer-form'), link('Partner With Us', '/contact-us?type=CSR%20Partnership#enquiry'), link('Support Our Cause', '#donate')],
    },
    ways: {
      eyebrow: 'Ways to Get Involved',
      title: 'Choose how you would like to help',
      items: getInvolved.ways.map((w) => ({
        anchor: w.id, icon: w.icon, title: w.title, text: w.text, listLabel: w.listLabel || '', list: w.items || [], note: w.note || '', linkText: w.cta.label, url: wayLink(w.cta),
      })),
    },
    volunteer: {
      eyebrow: 'Volunteer Registration',
      title: 'Become a Volunteer',
      lead: 'Contribute your time, skills, and compassion to support elderly individuals.',
      text: 'Complete the form and our team will contact you about suitable volunteering opportunities.',
      formTitle: 'Volunteer registration form',
    },
    donate: {
      eyebrow: 'Become a Donor',
      title: 'Support Our Cause',
      lead: 'Your contribution can support programmes that improve the quality of life of vulnerable elderly individuals.',
      text: "Donations and sponsorships can be directed towards eligible welfare programmes, subject to the Foundation's applicable legal and financial requirements.",
      buttonText: 'Donate Now',
      transparencyTitle: getInvolved.transparency.title,
      transparencyIntro: getInvolved.transparency.intro,
      transparencyLead: getInvolved.transparency.lead,
      transparencyList: getInvolved.transparency.items,
      formTitle: 'Donation & sponsorship enquiry',
      formIntro: 'Tell us how you would like to help and our team will be in touch.',
    },
    join: {
      title: getInvolved.join.title,
      text: getInvolved.join.text,
      buttons: [link('Become a Volunteer', '#volunteer-form'), link('Partner With Us', '/contact-us?type=CSR%20Partnership#enquiry'), link('Support Our Cause', '#donate')],
    },
  },

  contact: {
    banner: { eyebrow: contactPage.eyebrow, title: contactPage.title, intro: contactPage.intro },
    details: {
      infoTitle: 'Contact Information',
      socialTitle: 'Connect With Us',
      socialText: contactPage.social,
      formTitle: contactPage.formTitle,
      formIntro: contactPage.formIntro,
    },
    location: { eyebrow: 'Find Us', title: 'Our Location' },
    faq: { eyebrow: 'Help', title: 'Frequently Asked Questions' },
  },
};

/** Database fields over defaults (a field missing in the database keeps its default). */
export function sectionFields(page, key, fields) {
  const d = SECTION_DEFAULTS[page]?.[key] || {};
  if (!fields) return d;
  const out = { ...d };
  for (const [k, v] of Object.entries(fields)) if (v !== undefined && v !== null) out[k] = v;
  return out;
}
