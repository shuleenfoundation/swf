export const serviceNav = [
  { to: '/our-services', label: 'All Services', desc: 'Holistic care and support for senior citizens', icon: 'heart-handshake' },
  { to: '/healthcare', label: 'Healthcare', desc: 'Primary care, vision, mental health, telehealth, palliative care', icon: 'stethoscope' },
  { to: '/agecare', label: 'Agecare & Livelihoods', desc: 'Senior care, active ageing, self-help groups, disaster response', icon: 'home' },
  { to: '/awareness-advocacy', label: 'Awareness & Advocacy', desc: 'Workshops, rights awareness, intergenerational engagement, research', icon: 'presentation' },
];

export const mainNav = [
  { to: '/', label: 'Home', end: true },
  { to: '/about-us', label: 'About Us' },
  { label: 'Our Services', children: serviceNav },
  { to: '/get-involved', label: 'Get Involved' },
  { to: '/contact-us', label: 'Contact Us' },
];

export const footerQuickLinks = [
  { to: '/', label: 'Home' },
  { to: '/about-us', label: 'About Us' },
  { to: '/our-services', label: 'Our Services' },
  { to: '/healthcare', label: 'Healthcare' },
  { to: '/agecare', label: 'Agecare' },
  { to: '/awareness-advocacy', label: 'Awareness & Advocacy' },
  { to: '/get-involved', label: 'Get Involved' },
  { to: '/contact-us', label: 'Contact Us' },
];

export const footerFocusAreas = [
  { to: '/healthcare', label: 'Healthcare Support' },
  { to: '/our-services/senior-care-homes', label: 'Old Age Care' },
  { to: '/our-services/mental-health-and-emotional-well-being', label: 'Mental Well-Being' },
  { to: '/our-services/physiocare', label: 'Physiotherapy & Rehabilitation' },
  { to: '/agecare#livelihoods', label: 'Livelihoods & Resilience' },
  { to: '/agecare#disaster-management', label: 'Disaster Relief' },
  { to: '/awareness-advocacy#rights', label: "Senior Citizens' Rights" },
];

export const legalLinks = [
  { to: '/privacy-policy', label: 'Privacy Policy' },
  { to: '/terms-and-conditions', label: 'Terms & Conditions' },
  { to: '/disclaimer', label: 'Disclaimer' },
];
