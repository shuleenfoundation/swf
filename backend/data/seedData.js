// Content below is taken verbatim from the official "SHULEEN WELFARE FOUNDATION website content" document.
// Contact details are intentionally left blank: the document only contains "[Insert …]" placeholders.

import { imageSlotOrder } from '../config/constants.js';

export const defaultContent = {
  contact: {
    organisationName: 'Shuleen Welfare Foundation',
    address: '',
    phone: '',
    whatsapp: '',
    email: '',
    workingHours: '',
    website: '',
    mapEmbedUrl: '',
  },
  social: { facebook: '', instagram: '', linkedin: '', youtube: '' },
  home: {
    heroTitle: 'Every Elder Deserves Care, Respect and a Dignified Life',
    heroLead:
      'At Shuleen Welfare Foundation, we believe that growing older should never mean living with loneliness, neglect, insecurity, or lack of care.',
    heroText:
      'We are committed to supporting senior citizens and disadvantaged elderly individuals through healthcare assistance, elderly care, social support, rehabilitation, awareness, and community development initiatives.',
    heroClosing: 'Together, let us build a society where every older person can enjoy an active, healthy, safe, and dignified life.',
  },
  about: {
    vision:
      'To create an inclusive and compassionate society where every senior citizen can enjoy an active, healthy, secure, independent, and dignified life.',
    mission:
      "To improve the well-being of disadvantaged elderly individuals by promoting accessible healthcare, quality elder care, emotional support, financial resilience, social inclusion, and awareness of senior citizens' rights.",
  },
  footer: {
    tagline: 'Serving Humanity. Supporting Elders. Building a Dignified Future.',
    description:
      'We are committed to promoting the health, dignity, independence, and well-being of senior citizens through healthcare assistance, elderly care, community support, awareness, and social welfare initiatives.',
  },
};

const s = (category, order, slug, title, icon, summary, activities = []) => ({ category, order, slug, title, icon, summary, activities, isActive: true });

/**
 * Leadership team as first published on the Our Team page (photos ship with the website in frontend/public/images/Img).
 * Ms. Dipali Mendhe's photo is the only woman's; the other three photos were matched in the order they were supplied
 * (file timestamps) – the foundation should confirm them. Admins manage the team in Admin → Team Members.
 */
const teamPhoto = (time) => `/images/Img/WhatsApp Image 2026-12-04 at ${time} PM.jpeg`;
export const teamMembers = [
  { order: 1, name: 'Ms. Dipali Mendhe', role: 'Founder & Director', photoUrl: teamPhoto('5.08.58') },
  { order: 2, name: 'Mr. Devraj Mishra', role: 'Founder & Director', photoUrl: teamPhoto('5.09.17') },
  { order: 3, name: 'Mr. Dhiraj Mendhe', role: 'Managing Director', photoUrl: teamPhoto('5.09.55') },
  { order: 4, name: 'Mr. Atul Bhosale', role: 'Member', photoUrl: teamPhoto('5.10.53') },
].map((m) => ({ ...m, image: null, isActive: true }));

/** Detail-page content of the Animal Welfare service (supplied by the foundation). */
export const animalWelfareDetails = {
  heading: 'Compassion for Every Living Being',
  intro: [
    'Every animal deserves love, care, protection, and a safe life. At Shuleen Welfare Foundation, we believe that kindness towards animals makes our society more humane.',
    'Our mission is to promote animal welfare and create awareness about the importance of protecting and caring for animals.',
  ],
  initiativesTitle: 'Our Initiatives',
  initiatives: [
    { icon: 'utensils', title: 'Food & Water Support', text: 'Providing food and clean drinking water to stray and needy animals.' },
    { icon: 'stethoscope', title: 'Medical Care', text: 'Supporting injured and sick animals by helping them access veterinary treatment.' },
    { icon: 'life-buoy', title: 'Rescue & Protection', text: 'Promoting compassion and support for animals in distress.' },
    { icon: 'home', title: 'Shelter & Safety', text: 'Encouraging safe spaces and responsible care for homeless animals.' },
    { icon: 'hand-heart', title: 'Adoption Awareness', text: 'Encouraging people to adopt animals and provide them with loving homes.' },
    { icon: 'presentation', title: 'Animal Welfare Awareness', text: 'Educating communities about kindness, animal rights, and responsible pet care.' },
  ],
  helpTitle: 'How You Can Help',
  help: [
    'Volunteer for animal welfare activities.',
    'Support food and water distribution.',
    'Help animals access medical care.',
    'Promote adoption instead of abandonment.',
    'Support our animal welfare initiatives.',
  ],
  closingTitle: "Together, Let's Make a Difference",
  closingText: 'Every small act of kindness can save a life.',
  tagline: 'Care • Compassion • Protection',
};

export const services = [
  // 1. Healthcare Programmes
  s('healthcare', 1, 'primary-healthcare', 'Primary Healthcare', 'stethoscope',
    'Facilitating accessible healthcare for disadvantaged elderly individuals through:', [
      'Mobile healthcare services and community health camps.',
      'General medical consultations and treatment assistance.',
      'Free or subsidised medicines for eligible beneficiaries, subject to programme availability.',
      'Basic health screening and diagnostic support.',
      'Health, hygiene, and nutrition awareness.',
      'Home visits for bedridden and vulnerable elderly people.',
      'Referral support for specialised medical treatment.',
    ]),
  s('healthcare', 2, 'vision-restoration-and-correction', 'Vision Restoration and Correction', 'eye',
    'Supporting elderly individuals with vision-related difficulties through:', [
      'Eye examination and vision screening camps.',
      'Cataract identification and referral.',
      'Assistance in accessing cataract surgery.',
      'Spectacles and vision correction support.',
      'Eye health awareness.',
    ]),
  s('healthcare', 4, 'telehealth-services', 'Telehealth Services', 'monitor-smartphone',
    'Improving access to healthcare through digital and remote support:', [
      'Online medical consultations.',
      'Doctor appointment coordination.',
      'Basic health monitoring and follow-up support.',
      'Digital health awareness.',
      'Referral linkages with hospitals and healthcare providers.',
    ]),
  s('healthcare', 5, 'palliative-care', 'Palliative Care', 'hand-heart',
    'Promoting comfort and dignity for elderly individuals living with chronic and life-limiting illnesses through:', [
      'Pain and symptom management support through qualified providers.',
      'Medical and nursing care coordination.',
      'Psychosocial and emotional support.',
      'Family and caregiver guidance.',
      'Rehabilitation and comfort-focused care referrals.',
    ]),

  // 2. Agecare Programmes
  s('agecare', 1, 'senior-care-homes', 'Senior Care Homes', 'home',
    'Promoting safe, supportive, and elderly-friendly residential environments through:', [
      'Accommodation and daily living assistance.',
      'Nutritious meals and personal care.',
      'Healthcare coordination.',
      'Social and recreational activities.',
      'Respectful and dignified living arrangements.',
    ]),
  s('agecare', 2, 'elder-helpline', 'Elder Helpline', 'phone-call',
    'Providing guidance and assistance to senior citizens who may be facing neglect, distress, isolation, or other difficulties.', [
      'Information and guidance.',
      'Emotional support.',
      'Assistance with accessing relevant services.',
      'Referral and field-support coordination.',
      'Help in connecting vulnerable elderly people with appropriate support systems.',
    ]),
  s('agecare', 3, 'active-ageing-centres', 'Active Ageing Centres', 'sun',
    'Encouraging older people to remain active, independent, and socially connected through:', [
      'Group activities and social gatherings.',
      'Yoga and wellness programmes.',
      'Cultural and recreational activities.',
      'Health awareness sessions.',
      'Intergenerational engagement.',
    ]),
  s('agecare', 4, 'physiocare', 'Physiocare', 'activity',
    'Supporting mobility, physical independence, and better quality of life through:', [
      'Physiotherapy assistance.',
      'Guided exercises and mobility support.',
      'Pain management through qualified professionals.',
      'Rehabilitation support.',
      'Caregiver guidance for safe movement and daily activities.',
    ]),
  s('agecare', 5, 'caregiving-support', 'Caregiving Support', 'heart-handshake',
    'Supporting elderly individuals who require assistance with daily activities through:', [
      'Personal care assistance.',
      'Daily living support.',
      'Family caregiver awareness.',
      'Guidance on elderly care.',
      'Coordination with trained care providers.',
    ]),
  s('agecare', 6, 'mobility-aids', 'Mobility Aids', 'accessibility',
    'Helping older persons improve mobility and independence through access to:', [
      'Wheelchairs.',
      'Walking sticks.',
      'Walkers.',
      'Other suitable assistive devices.',
    ]),
  s('agecare', 7, 'support-a-senior-citizen', 'Support a Senior Citizen', 'gift',
    'Encouraging individuals and organisations to sponsor essential needs of disadvantaged elderly people, including food, medicines, healthcare, accommodation, and other necessities.', []),
  s('agecare', 8, 'elder-help-desk', 'Elder Help Desk', 'info',
    'Assisting senior citizens in navigating healthcare and support services through:', [
      'Hospital navigation.',
      'Appointment assistance.',
      'Healthcare referrals.',
      'Information about welfare schemes.',
      'Guidance for accessing relevant support services.',
    ]),

  // 3. Livelihoods and Resilience
  s('livelihoods', 1, 'elder-self-help-groups', 'Elder Self-Help Groups', 'users',
    'Encouraging financial and social security through:', [
      'Formation of elderly self-help groups.',
      'Savings and financial awareness.',
      'Community participation.',
      'Mutual support networks.',
      'Suitable livelihood and income-generation opportunities.',
    ]),
  s('livelihoods', 2, 'disaster-management', 'Disaster Management', 'life-buoy',
    'Supporting vulnerable elderly people during emergencies through:', [
      'Emergency food and essential supplies.',
      'Medical and healthcare assistance.',
      'Relief and rehabilitation support.',
      'Assistance for elderly people with disabilities and mobility limitations.',
      'Community preparedness and resilience programmes.',
    ]),

  // 4. Awareness and Advocacy
  s('awareness', 1, 'awareness-and-training-workshops', 'Awareness and Training Workshops', 'presentation',
    'Conducting awareness initiatives on:', [
      "Senior citizens' rights.",
      'Health and nutrition.',
      'Elder abuse prevention.',
      'Financial and digital literacy.',
      'Caregiver training and awareness.',
      'Government welfare schemes.',
    ]),
  s('awareness', 2, 'intergenerational-engagement', 'Intergenerational Engagement', 'users-round',
    'Promoting understanding and respect between generations through:', [
      'Student and senior citizen interaction.',
      'Volunteer engagement.',
      'Community activities.',
      'Sharing of experiences and knowledge.',
    ]),
  s('awareness', 3, 'policy-advocacy', 'Policy Advocacy', 'scale',
    'Promoting awareness and action concerning:', [
      'Rights and entitlements of senior citizens.',
      'Legal protection and welfare provisions.',
      'Access to healthcare and social security.',
      'Elder-friendly policies and services.',
    ]),
  s('awareness', 4, 'research-and-knowledge-development', 'Research and Knowledge Development', 'book-open',
    'Encouraging research and evidence-based elderly welfare through:', [
      'Community needs assessments.',
      'Documentation of ageing-related challenges.',
      'Beneficiary feedback.',
      'Programme evaluation.',
      'Research-based improvements.',
    ]),

  // 5. Animal Welfare
  { ...s('animals', 1, 'animal-welfare', 'Animal Welfare', 'paw-print',
    'Promoting compassion, care, and protection for stray, injured, and vulnerable animals through:', [
      'Food and clean drinking water for stray and needy animals.',
      'Access to veterinary care for injured and sick animals.',
      'Rescue and support for animals in distress.',
      'Safe shelter and responsible care for homeless animals.',
      'Adoption awareness for abandoned and homeless animals.',
      'Community awareness on animal protection and responsible pet ownership.',
    ]), details: animalWelfareDetails },
];

export const faqs = [
  {
    order: 1,
    question: 'Who can approach Shuleen Welfare Foundation for assistance?',
    answer:
      'Senior citizens, elderly individuals, their family members, caregivers, and other people seeking information about our welfare initiatives can contact us.',
  },
  {
    order: 2,
    question: 'Does the Foundation provide medical assistance?',
    answer:
      'The Foundation aims to facilitate medical assistance and healthcare support through its programmes and relevant institutional partnerships, subject to availability.',
  },
  {
    order: 3,
    question: 'How can I volunteer?',
    answer: 'You can submit the volunteer enquiry form or contact our organisation directly to express your interest.',
  },
  {
    order: 4,
    question: 'Can companies partner with the Foundation through CSR initiatives?',
    answer:
      'Yes. Companies and CSR organisations can contact us to discuss potential partnerships and support for eligible elderly welfare programmes.',
  },
  {
    order: 5,
    question: 'How can I support elderly individuals?',
    answer:
      "You can explore volunteering, donations, sponsorships, essential supplies, or institutional partnerships, subject to the Foundation's available programmes and requirements.",
  },
].map((f) => ({ ...f, isActive: true }));

// Website photos from the foundation's shared Google Drive folder (12kSlMn430cbQafKgjz5mNBNIc-9QtaNp).
// Only the image URL and metadata are stored; the files stay in Google Drive.
// Descriptions reflect what each photo visibly shows. See docs/SWF_IMAGE_INVENTORY_AND_QA_REPORT.md.
// Pixel size of each file as served at the display URL (sz=w1600), measured on 30 Nov 2026.
const DRIVE_IMAGE_SIZES = {
  '1crLKfoktJHRK8lWOqQJhcN4AsPJ4nwH8': [1600, 2133], '1uWvfcLleWw2BGnP_Mt9JKD9B80bmGZ8Y': [1600, 1200],
  '1hqxVsr34WlTnovxnegx18hs_G9uuOjck': [1195, 1316], '1jog8U0z9cVOHoMrQiIPvMrEt6Xnc9MvJ': [1600, 2133],
  '1ycqx4e0cV1S6oQnf4pOW2Rljmh1-anr0': [1600, 2133], '1xPcsUTzGM-Gd0oXsMONwro4HZyrkXYG3': [1600, 2133],
  '1apzFrVsvGPUHC1V5uhSpgemtrxTr8wdo': [1600, 2133], '1IY_TJWv2m4YBJNXK8cRFk7Z1m6pEOmOT': [1600, 2133],
  '1l_hF2ItAMYBNl1OCFLPapFMmtTOn_Bxh': [1600, 2133], '15BZ0Q1D52Hy5D6QIRAKrgB9z5K4CEt8Z': [1600, 2133],
  '1rLAYfELuCHdCJ-PDfE551ydXRLfUnuY9': [1600, 2133], '1u1MxA8uJMdBaFVKXJUjmoWKDfS5gnmSN': [1600, 2133],
  '1Ifrv5pIaFPiA9HdwxDPblkVQsvlsmGTm': [1600, 2133], '1j6AhgPN2aV58dzjeU8G_KLnVMTYkGvDB': [1600, 2133],
  '1m71fE9UAx9mrE7qTqMsYtWJXWfJ1bo-D': [720, 1280], '1_tehAWa8gawezhw0TIEcf4yjQv8txVLT': [720, 1280],
  '1LkZV3f1OnQvxQCzc8GagwdYj2Ojrof0I': [720, 1280], '1LcUDf_mbAvD7yboOImycHY5sb6uIc7eJ': [356, 640],
  '1zEHAEy-sHHD3plR6MRb_aLyAMVGQLCZ4': [356, 640], '1s177DxLxUVtRc4uqQf8VMBS7CGXOXm6u': [356, 640],
};
// Display settings are left at null = the position's designed default (frame ratio, full width, centred, cover),
// so each photo looks exactly as the page was designed until an admin changes it.
const driveImage = (driveFileId, title, alt, description, { page = null, section = null, position = '50% 50%', isActive = true } = {}) => {
  const [width, height] = DRIVE_IMAGE_SIZES[driveFileId] || [null, null];
  return {
    driveFileId,
    url: `https://drive.google.com/thumbnail?id=${driveFileId}&sz=w1600`,
    title, alt, description, page, section, position, isActive,
    order: page ? imageSlotOrder(page, section) : 0,
    width, height,
    fit: 'cover', align: 'center', maxWidth: null, ratio: null, mobileUrl: null, source: 'drive', folder: 'General',
  };
};
const VIDEO_NOTE = 'Poster frame of a video in the foundation Drive folder. The foundation confirmed (30 Nov 2026) it shows foundation caregiving work and that the people shown consented.';

export const siteImages = [
  // Displayed on the website
  driveImage('1crLKfoktJHRK8lWOqQJhcN4AsPJ4nwH8', 'Elderly couple receiving a blanket pack',
    'An elderly woman and an elderly man receiving a Shuleen Welfare Foundation blanket pack from a volunteer in a sugarcane field',
    'Drive file IMG-20261129-WA0034.jpg', { page: 'home', section: 'hero', position: '50% 55%' }),
  driveImage('1uWvfcLleWw2BGnP_Mt9JKD9B80bmGZ8Y', 'Volunteers distributing blankets in the field',
    'Foundation volunteers handing blanket packs to a family of farm workers in a sugarcane field',
    'Drive file IMG-20261129-WA0056.jpg', { page: 'home', section: 'community', position: '50% 55%' }),
  driveImage('1hqxVsr34WlTnovxnegx18hs_G9uuOjck', 'Volunteers with elderly villagers and families',
    'Shuleen Welfare Foundation volunteers standing with elderly villagers and families holding blanket packs in a sugarcane field',
    'Drive file file_0000000028d48208856b7f659a29cb46.png', { page: 'about', section: 'intro', position: '50% 60%' }),
  driveImage('1jog8U0z9cVOHoMrQiIPvMrEt6Xnc9MvJ', 'Volunteer supporting an elderly man',
    'A volunteer handing a Shuleen Welfare Foundation blanket pack to an elderly man, with an elderly woman beside him',
    'Drive file IMG-20261129-WA0035.jpg', { page: 'get-involved', section: 'volunteer', position: '50% 65%' }),
  driveImage('1ycqx4e0cV1S6oQnf4pOW2Rljmh1-anr0', 'Essentials reaching an elderly man',
    'A volunteer giving a Shuleen Welfare Foundation blanket pack to an elderly man in a turban, with an elderly woman standing nearby',
    'Drive file IMG-20261129-WA0026.jpg', { page: 'get-involved', section: 'donate', position: '50% 45%' }),
  driveImage('1xPcsUTzGM-Gd0oXsMONwro4HZyrkXYG3', 'Essential supplies for an elderly woman',
    'A volunteer handing a Shuleen Welfare Foundation blanket pack to an elderly woman and a young man',
    'Drive file IMG-20261129-WA0049.jpg', { page: 'service', section: 'support-a-senior-citizen', position: '50% 50%' }),
  driveImage('1apzFrVsvGPUHC1V5uhSpgemtrxTr8wdo', 'Volunteers with a family in the community',
    'Two foundation volunteers with an elderly man and a family holding a blanket pack in a sugarcane field',
    'Drive file IMG-20261129-WA0054.jpg', { page: 'contact', section: 'connect', position: '50% 40%' }),

  driveImage('1IY_TJWv2m4YBJNXK8cRFk7Z1m6pEOmOT', 'Community members and volunteers together',
    'Foundation volunteers standing together with an elderly man, women and children from a farm-worker community in a sugarcane field',
    'Drive file IMG-20261129-WA0055.jpg. Theme: Mutual support and savings (closest available photo; the folder has no self-help or savings group photo).', { page: 'agecare', section: 'livelihoods', position: '50% 45%' }),

  // Library: suitable photos kept in the CMS, not placed on a page
  driveImage('1l_hF2ItAMYBNl1OCFLPapFMmtTOn_Bxh', 'Volunteer handing a blanket pack to a woman',
    'A volunteer handing a Shuleen Welfare Foundation blanket pack to a woman, with a young man beside her, in a sugarcane field',
    'Drive file IMG-20261129-WA0022.jpg'),
  driveImage('15BZ0Q1D52Hy5D6QIRAKrgB9z5K4CEt8Z', 'Blanket pack handed to a farm-worker couple',
    'A volunteer handing a Shuleen Welfare Foundation blanket pack to a woman and a man among harvested sugarcane',
    'Drive file IMG-20261129-WA0027.jpg'),
  driveImage('1rLAYfELuCHdCJ-PDfE551ydXRLfUnuY9', 'Two volunteers with a farm-worker family',
    'Two foundation volunteers with a farm-worker family during a relief blanket distribution in a sugarcane field',
    'Drive file IMG-20261129-WA0036.jpg. The foundation confirmed (30 Nov 2026) this distribution was relief support.', { page: 'service', section: 'disaster-management', position: '50% 50%' }),
  driveImage('1u1MxA8uJMdBaFVKXJUjmoWKDfS5gnmSN', 'Volunteer with a couple holding a blanket',
    'A volunteer with a woman and a man holding a Shuleen Welfare Foundation blanket pack',
    'Drive file IMG-20261129-WA0047.jpg'),
  driveImage('1Ifrv5pIaFPiA9HdwxDPblkVQsvlsmGTm', 'Volunteers with an elderly man and family',
    'Two foundation volunteers standing with an elderly man and his family, who are holding a blanket pack',
    'Drive file IMG-20261129-WA0050.jpg. Theme: Respected, protected, included.', { page: 'awareness', section: 'goal', position: '50% 50%' }),
  driveImage('1j6AhgPN2aV58dzjeU8G_KLnVMTYkGvDB', 'Volunteer giving a blanket to a young family',
    'A volunteer giving a Shuleen Welfare Foundation blanket pack to a young man and a girl in a sugarcane field',
    'Drive file IMG-20261129-WA0051.jpg'),

  // Unpublished suggestions awaiting the owner's approval (video poster frames)
  driveImage('1m71fE9UAx9mrE7qTqMsYtWJXWfJ1bo-D', 'Caregiver assisting an elderly woman (video frame)',
    'A caregiver in a navy uniform assisting an elderly woman seated in her room',
    `VID-20261119-WA0018.mp4 (720×1280). Theme: Accessible and compassionate care. ${VIDEO_NOTE}`, { page: 'healthcare', section: 'approach', position: '50% 70%' }),
  driveImage('1_tehAWa8gawezhw0TIEcf4yjQv8txVLT', 'Caregiver helping an elderly woman at home (video frame)',
    'A caregiver in a navy uniform helping an elderly woman in a bedroom',
    `VID-20261119-WA0019.mp4 (720×1280). ${VIDEO_NOTE}`, { page: 'service', section: 'caregiving-support', position: '50% 50%' }),
  driveImage('1LkZV3f1OnQvxQCzc8GagwdYj2Ojrof0I', 'Elderly woman walking with a walker (video frame)',
    'An elderly woman walking with a walking frame while a caregiver in a navy uniform walks beside her',
    `VID-20261119-WA0020.mp4 (720×1280). ${VIDEO_NOTE}`, { page: 'service', section: 'mobility-aids', position: '50% 50%' }),
  driveImage('1LcUDf_mbAvD7yboOImycHY5sb6uIc7eJ', 'Caregiver with a man with a bandaged leg (video frame)',
    'A caregiver in a navy uniform and face mask attending to a seated man whose leg is bandaged',
    `VID-20261119-WA0005.mp4 (356×640, low resolution). ${VIDEO_NOTE}`, { page: 'healthcare', section: 'primary-healthcare', isActive: false }),
  driveImage('1zEHAEy-sHHD3plR6MRb_aLyAMVGQLCZ4', 'Bedside care for a bedridden person (video frame)',
    'Two women, one a caregiver in a navy uniform, attending to a bedridden person',
    `VID-20261119-WA0006.mp4 (356×640, low resolution). ${VIDEO_NOTE}`, { page: 'healthcare', section: 'palliative-care', isActive: false }),
  driveImage('1s177DxLxUVtRc4uqQf8VMBS7CGXOXm6u', 'Caregiver combing an elderly woman\'s hair (video frame)',
    'A caregiver in a navy uniform and face mask combing the hair of an elderly woman seated on a bed',
    `VID-20261119-WA0003.mp4 (356×640, low resolution). ${VIDEO_NOTE}`, { page: 'service', section: 'caregiving-support', isActive: false }),
];
