// Main photo of each programme page, shown in the page header beside the introduction (public/images/programmes,
// 16:10 at 1000 px and 600 px). Licensed stock photos – sources in public/images/programmes/CREDITS.md.
const img = (name, alt) => ({ src: `/images/programmes/${name}.jpg`, srcSmall: `/images/programmes/${name}-600.jpg`, alt });

import { serviceImages } from './serviceImages.js';

// Small photo for each service section on the programme pages, keyed by section id. Sections that correspond to a
// service reuse that service's card thumbnail, so each service has the same photo everywhere on the site.
const fromService = (slug) => ({ src: serviceImages[slug].src, alt: serviceImages[slug].alt });
// Programme sections show a medium photo below the heading: `wideSmall` (same photo, 600 px) keeps it sharp via srcset.
const withWide = (slug) => ({ ...fromService(slug), wideSmall: serviceImages[slug].wideSmall });
export const programmeSectionThumbs = {
  // Healthcare
  'primary-healthcare': withWide('primary-healthcare'),
  'vision-restoration-and-correction': withWide('vision-restoration-and-correction'),
  telehealth: withWide('telehealth-services'),
  'palliative-care': withWide('palliative-care'),
  // Agecare & Livelihoods
  'senior-care': withWide('senior-care-homes'),
  'active-ageing': withWide('active-ageing-centres'),
  livelihoods: withWide('elder-self-help-groups'),
  'financial-digital': { src: '/images/programmes/financial-digital-thumb.jpg', wideSmall: '/images/programmes/financial-digital-thumb-600.jpg', alt: 'Older man using his phone with a bank card in hand' },
  // Awareness & Advocacy
  workshops: withWide('awareness-and-training-workshops'),
  intergenerational: withWide('intergenerational-engagement'),
  rights: withWide('policy-advocacy'),
  research: withWide('research-and-knowledge-development'),
};

// Small photo for each point of the Disaster Management phases (Agecare page), keyed by the point's text. Points whose
// text has no entry here keep the plain bullet.
const disaster = (name, alt) => ({ src: `/images/programmes/disaster-${name}.jpg`, alt });
export const disasterPointThumbs = {
  'Community awareness and safety workshops.': fromService('awareness-and-training-workshops'),
  'Identification of vulnerable elderly individuals.': { ...fromService('elder-help-desk'), alt: 'Volunteer sitting with an elderly man to note down his needs' },
  'Emergency planning and preparedness awareness.': disaster('planning', 'Emergency kit with first aid, water, torch and radio'),
  'Food, clean water, hygiene kits, and essential supplies.': fromService('disaster-management'),
  'Medical assistance and healthcare referrals.': fromService('primary-healthcare'),
  'Support for elderly individuals with mobility limitations.': disaster('mobility', 'Volunteers helping an elderly person in a wheelchair'),
  'Assistance with essential needs.': disaster('essentials', 'Volunteer handing essential supplies to an elderly man'),
  'Community support and rehabilitation coordination.': disaster('community', 'Community volunteers packing relief boxes together'),
  'Livelihood restoration support where feasible.': disaster('livelihood', 'Elderly woman weaving baskets at her village workshop'),
  'Long-term resilience and awareness programmes.': disaster('resilience', 'Community members at an awareness session in a rural classroom'),
};

// Home page "What We Do" and "Our Services" cards: small photo keyed by the card's link, so cards that lead to the
// same programme share one photo. All reuse existing service thumbnails; cards with other links keep their icon.
// `wideSmall` is the same photo at 600 px: offered via srcset so the larger "Our Services" card photo stays sharp.
const homeThumb = (slug) => ({ ...fromService(slug), wideSmall: serviceImages[slug].wideSmall });
export const homeCardThumbs = {
  '/healthcare': homeThumb('primary-healthcare'),
  '/agecare': homeThumb('senior-care-homes'),
  '/our-services/physiocare': homeThumb('physiocare'),
  '/agecare#livelihoods': homeThumb('elder-self-help-groups'),
  '/agecare#disaster-management': homeThumb('disaster-management'),
  '/awareness-advocacy': homeThumb('awareness-and-training-workshops'),
};

export const programmeImages = {
  healthcare: img('healthcare', 'Doctor examining an elderly man during a home visit'),
  agecare: img('agecare', 'Senior citizens and caregivers sharing a meal and conversation at a community table'),
  awareness: img('awareness', 'Women taking part in an awareness and education session in a rural classroom'),
};
