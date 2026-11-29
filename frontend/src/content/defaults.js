// Mirrors backend/data/seedData.js `defaultContent`. Used for the first render before the CMS responds.
// Contact details are blank because the official document only contains "[Insert …]" placeholders.
export const defaultSiteContent = {
  contact: { organisationName: 'Shuleen Welfare Foundation', address: '', phone: '', whatsapp: '', email: '', workingHours: '', website: '', mapEmbedUrl: '' },
  social: { facebook: '', instagram: '', linkedin: '', youtube: '' },
  home: {
    heroTitle: 'Every Elder Deserves Care, Respect and a Dignified Life',
    heroLead: 'At Shuleen Welfare Foundation, we believe that growing older should never mean living with loneliness, neglect, insecurity, or lack of care.',
    heroText: 'We are committed to supporting senior citizens and disadvantaged elderly individuals through healthcare assistance, elderly care, social support, rehabilitation, awareness, and community development initiatives.',
    heroClosing: 'Together, let us build a society where every older person can enjoy an active, healthy, safe, and dignified life.',
  },
  about: {
    vision: 'To create an inclusive and compassionate society where every senior citizen can enjoy an active, healthy, secure, independent, and dignified life.',
    mission: "To improve the well-being of disadvantaged elderly individuals by promoting accessible healthcare, quality elder care, emotional support, financial resilience, social inclusion, and awareness of senior citizens' rights.",
  },
  footer: {
    tagline: 'Serving Humanity. Supporting Elders. Building a Dignified Future.',
    description: 'We are committed to promoting the health, dignity, independence, and well-being of senior citizens through healthcare assistance, elderly care, community support, awareness, and social welfare initiatives.',
  },
};

/** Text shown where the document asks for details that have not been supplied yet. */
export const PLACEHOLDERS = {
  address: '[Registered office address – to be added]',
  phone: '[Official contact number – to be added]',
  email: '[Official email address – to be added]',
  workingHours: '[Working days and timings – to be added]',
  website: '[Website URL – to be added]',
};
