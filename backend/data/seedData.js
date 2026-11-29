// Content below is taken verbatim from the official "SHULEEN WELFARE FOUNDATION website content" document.
// Contact details are intentionally left blank: the document only contains "[Insert …]" placeholders.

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
  s('healthcare', 3, 'mental-health-and-emotional-well-being', 'Mental Health and Emotional Well-Being', 'brain',
    'Promoting mental and emotional wellness through:', [
      'Mental health awareness programmes.',
      'Emotional support and companionship.',
      'Counselling referrals through qualified professionals.',
      'Caregiver awareness and guidance.',
      'Activities to reduce loneliness and social isolation.',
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
