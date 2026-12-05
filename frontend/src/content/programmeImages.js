// Main photo of each programme page, shown in the page header beside the introduction (public/images/programmes,
// 16:10 at 1000 px and 600 px). Licensed stock photos – sources in public/images/programmes/CREDITS.md.
const img = (name, alt) => ({ src: `/images/programmes/${name}.jpg`, srcSmall: `/images/programmes/${name}-600.jpg`, alt });

export const programmeImages = {
  healthcare: img('healthcare', 'Doctor examining an elderly man during a home visit'),
  agecare: img('agecare', 'Senior citizens and caregivers sharing a meal and conversation at a community table'),
  awareness: img('awareness', 'Women taking part in an awareness and education session in a rural classroom'),
};
