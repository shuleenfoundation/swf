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
