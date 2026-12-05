// One photo per service (public/images/services), used in two sizes:
//   src  – 180×180 px thumbnail on the service card (Our Services page)
//   wide – 16:10 version of the same photo at the top of the service's detail page (1000 px, plus a 600 px file for phones)
// Licensed stock photos – sources in public/images/services/CREDITS.md. Keyed by service slug; services without an
// entry (e.g. added later in Admin → Services) keep showing their icon and no detail photo.
const img = (slug, alt) => [slug, {
  src: `/images/services/${slug}.jpg`,
  wide: `/images/services/${slug}-wide.jpg`,
  wideSmall: `/images/services/${slug}-wide-600.jpg`,
  alt,
}];

// Optional extra photos for a service's detail page, by position: `side` (below the "More in …" panel) and
// `help` (in the "How You Can Help" section). Same 16:10 files (1000 px + 600 px) and credits as above.
const extra = (name, alt, caption) => ({ src: `/images/services/${name}-wide.jpg`, srcSmall: `/images/services/${name}-wide-600.jpg`, alt, caption });
export const serviceExtraImages = {
  'animal-welfare': {
    side: extra('animal-welfare-vet-care', 'Veterinary team examining a rescued dog', 'Timely veterinary care helps injured and sick animals recover.'),
    help: extra('animal-welfare-feeding', 'Volunteer bringing food to a large group of stray dogs at an outdoor shelter', 'Regular food and clean water keep stray animals healthy.'),
  },
};

// Small photos for the "Our Initiatives" cards on a service page, keyed by initiative title (180×180 px, shown at
// 72–80 px). An initiative whose title has no photo here (e.g. renamed in the admin) keeps its icon.
const initiative = (file, alt) => ({ src: `/images/services/animal-welfare-initiative-${file}.jpg`, alt });
export const serviceInitiativeImages = {
  'animal-welfare': {
    'Food & Water Support': initiative('food-water', 'Dog drinking clean water from a bowl'),
    'Medical Care': initiative('medical-care', 'Veterinarian checking a dog with a stethoscope'),
    'Rescue & Protection': initiative('rescue', 'Rescued puppy held safely in a person’s arms'),
    'Shelter & Safety': initiative('shelter', 'Dog standing safely inside a shelter enclosure'),
    'Adoption Awareness': initiative('adoption', 'Dog wearing an “Adopt me” bandana at an adoption event'),
    'Animal Welfare Awareness': initiative('awareness', 'Volunteers in volunteer T-shirts playing with a happy dog'),
  },
};

export const serviceImages = Object.fromEntries([
  img('primary-healthcare', "Healthcare worker checking an elderly man's blood pressure"),
  img('vision-restoration-and-correction', "Eye specialist examining a patient's eyes"),
  img('telehealth-services', 'Doctor consulting a patient on a video call'),
  img('palliative-care', 'Caregiver attending to an elderly woman resting in bed'),
  img('senior-care-homes', 'Caregiver with elderly residents in a care home lounge'),
  img('elder-helpline', 'Elderly woman talking on the phone'),
  img('active-ageing-centres', 'Senior citizens doing a seated group exercise class'),
  img('physiocare', 'Therapist guiding an elderly man through an arm exercise'),
  img('caregiving-support', 'Caregiver helping an elderly woman with crutches at home'),
  img('mobility-aids', 'Elderly man walking with a walker'),
  img('support-a-senior-citizen', "Volunteer holding a senior citizen's hand"),
  img('elder-help-desk', 'Staff member helping an elderly man with paperwork at a desk'),
  img('elder-self-help-groups', 'Older adults sitting together at a community group meeting'),
  img('disaster-management', 'Volunteers carrying boxes of food aid'),
  img('awareness-and-training-workshops', 'People attending a training workshop'),
  img('intergenerational-engagement', 'Young girl sharing a moment with her grandparents'),
  img('policy-advocacy', 'Audience taking part in a community meeting'),
  img('research-and-knowledge-development', 'Team reviewing research notes around a table'),
  img('animal-welfare', 'Volunteer caring for a rescued dog'),
]);
