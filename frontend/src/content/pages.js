// Page copy from the official "SHULEEN WELFARE FOUNDATION website content" document.
// Wording is preserved; only structure has been added for layout purposes.

export const home = {
  purpose: {
    eyebrow: 'Our Purpose',
    title: 'Making a Difference in the Lives of Senior Citizens',
    paragraphs: [
      'Many elderly individuals face challenges such as limited access to healthcare, financial insecurity, social isolation, mobility difficulties, and lack of family support.',
      'Shuleen Welfare Foundation aims to address these challenges through integrated welfare initiatives that focus on the physical, emotional, social, and economic well-being of senior citizens.',
    ],
    highlight: 'Our approach is centred on compassion, accessibility, dignity, and meaningful community participation.',
    challenges: ['Limited access to healthcare', 'Financial insecurity', 'Social isolation', 'Mobility difficulties', 'Lack of family support'],
  },
  whatWeDo: {
    eyebrow: 'What We Do',
    title: 'Our Programmes for Holistic Elder Care',
    items: [
      { icon: 'stethoscope', title: 'Healthcare Support', text: 'Helping disadvantaged elderly individuals access medical assistance, preventive healthcare, health check-ups, and treatment support.', to: '/healthcare' },
      { icon: 'home', title: 'Elderly Care and Support', text: 'Promoting safe living environments, residential care assistance, caregiving, companionship, and support for daily needs.', to: '/agecare' },
      { icon: 'brain', title: 'Mental Health and Emotional Well-Being', text: 'Encouraging emotional wellness, social connection, counselling support, and activities that reduce loneliness and isolation.', to: '/our-services/mental-health-and-emotional-well-being' },
      { icon: 'activity', title: 'Physiotherapy and Rehabilitation', text: 'Supporting mobility, physical recovery, rehabilitation, and independence through appropriate professional care.', to: '/our-services/physiocare' },
      { icon: 'sprout', title: 'Livelihoods and Financial Awareness', text: 'Promoting financial literacy, community participation, self-help groups, and opportunities for suitable livelihood activities.', to: '/agecare#livelihoods' },
      { icon: 'life-buoy', title: 'Disaster Relief and Emergency Support', text: 'Supporting vulnerable senior citizens during emergencies through essential supplies, healthcare assistance, relief, and rehabilitation.', to: '/agecare#disaster-management' },
      { icon: 'presentation', title: 'Awareness and Advocacy', text: "Creating awareness about senior citizens' rights, welfare schemes, health, safety, and social inclusion.", to: '/awareness-advocacy' },
    ],
  },
  why: {
    eyebrow: 'Why Elderly Care Matters',
    title: 'Every senior citizen deserves access to healthcare, nutrition, safety, companionship, and opportunities to participate in society.',
    intro: 'We aim to create support systems that help older people:',
    points: [
      'Live with dignity and self-respect.',
      'Access essential healthcare and medical assistance.',
      'Maintain physical and emotional well-being.',
      'Stay socially connected.',
      'Access available welfare and support services.',
      'Feel safe, valued, and included in their communities.',
    ],
  },
  join: {
    eyebrow: 'Join Our Mission',
    title: 'Your support can help bring care, comfort, and hope to elderly individuals who need it most.',
    text: 'Become a volunteer, support a programme, contribute to a cause, or partner with us to make a meaningful difference.',
  },
};

export const programmeCategories = [
  { key: 'healthcare', title: 'Healthcare Programmes', icon: 'stethoscope', to: '/healthcare', text: 'Primary healthcare, vision restoration and correction, mental health and emotional well-being, telehealth services, and palliative care.' },
  { key: 'agecare', title: 'Agecare Programmes', icon: 'home', to: '/agecare', text: 'Senior care homes, elder helpline, active ageing centres, physiocare, caregiving support, mobility aids, support a senior citizen, and elder help desk.' },
  { key: 'livelihoods', title: 'Livelihoods and Resilience', icon: 'sprout', to: '/agecare#livelihoods', text: 'Elder self-help groups and disaster management for financial and social security and community resilience.' },
  { key: 'awareness', title: 'Awareness and Advocacy', icon: 'presentation', to: '/awareness-advocacy', text: 'Awareness and training workshops, intergenerational engagement, policy advocacy, and research and knowledge development.' },
];

export const about = {
  title: 'Working Towards a Society Where Every Elder Lives with Dignity',
  paragraphs: [
    'Shuleen Welfare Foundation is a social welfare organisation committed to improving the quality of life of senior citizens, disadvantaged elderly individuals, and vulnerable communities.',
    'Our work focuses on addressing the challenges faced by older people through healthcare assistance, elderly care, social inclusion, financial awareness, rehabilitation, and community-based support initiatives.',
    'We believe that every elderly individual deserves respect, security, compassion, and the opportunity to live an independent and meaningful life.',
    'Through community engagement, partnerships, awareness initiatives, and welfare programmes, we aim to create a supportive environment where older people are not left behind.',
  ],
  values: [
    { icon: 'hand-heart', title: 'Dignity and Respect', text: 'We believe every older person deserves to be treated with respect, kindness, and equality.' },
    { icon: 'heart-handshake', title: 'Compassion', text: 'We approach every beneficiary with empathy, understanding, and a genuine commitment to their well-being.' },
    { icon: 'users', title: 'Inclusion', text: 'We aim to ensure that elderly individuals from all economic and social backgrounds have opportunities to access support.' },
    { icon: 'shield-check', title: 'Transparency', text: 'We value responsible programme implementation, transparent resource utilisation, and accountability.' },
    { icon: 'handshake', title: 'Community Participation', text: 'We encourage families, volunteers, institutions, and communities to participate in improving elderly welfare.' },
    { icon: 'sparkles', title: 'Empowerment', text: 'We promote independence, awareness, self-reliance, and active participation among senior citizens.' },
  ],
  approachIntro: 'Our approach to elderly welfare is based on the understanding that ageing involves more than healthcare alone.',
  approachLead: 'We focus on four interconnected areas:',
  approach: [
    { icon: 'stethoscope', title: 'Healthcare', text: 'Access to medical support, preventive care, and physical and mental well-being.', to: '/healthcare' },
    { icon: 'home', title: 'Agecare', text: 'Safety, caregiving, mobility, companionship, and residential support.', to: '/agecare' },
    { icon: 'sprout', title: 'Livelihoods and Resilience', text: 'Financial awareness, community support, self-help initiatives, and emergency assistance.', to: '/agecare#livelihoods' },
    { icon: 'presentation', title: 'Awareness and Advocacy', text: 'Education, rights awareness, research, and intergenerational participation.', to: '/awareness-advocacy' },
  ],
  commitment: [
    'We are committed to building meaningful support systems that help elderly individuals overcome isolation, vulnerability, neglect, and barriers to essential services.',
    'Our goal is to make elderly care a shared responsibility of families, communities, institutions, and society.',
  ],
};

export const servicesPage = {
  title: 'Holistic Care and Support for Senior Citizens',
  intro: [
    'Shuleen Welfare Foundation aims to support disadvantaged senior citizens through an integrated approach covering healthcare, agecare, livelihood support, emergency assistance, awareness, and advocacy.',
    'Our programme model focuses on helping older persons overcome isolation, poverty, neglect, and barriers to essential services.',
  ],
  commitment: 'To build an integrated support system that helps older persons live with dignity, independence, security, and meaningful social connection.',
};

export const healthcare = {
  title: 'Better Healthcare. Healthier Ageing. Greater Dignity.',
  intro: [
    'Access to timely and affordable healthcare is essential for older people. Many disadvantaged senior citizens face financial, physical, and geographical barriers when seeking medical treatment.',
    'Shuleen Welfare Foundation aims to improve healthcare access through community-based medical assistance, preventive healthcare, vision care, mental health support, telehealth, and palliative care initiatives.',
  ],
  programmes: [
    {
      id: 'primary-healthcare', icon: 'stethoscope', title: 'Primary Healthcare', tagline: 'Bringing Care Closer to the Elderly',
      intro: ['Our primary healthcare initiatives aim to connect disadvantaged elderly individuals with essential medical services, particularly in underserved communities.'],
      listLabel: 'Key Activities',
      activities: ['Community-based medical camps.', 'Mobile healthcare outreach initiatives.', 'General medical consultations.', 'Basic health screening and diagnostic assistance.', 'Medicines for common ailments for eligible beneficiaries.', 'Health and nutrition counselling.', 'Preventive healthcare awareness.', 'Home visits for bedridden and vulnerable elderly individuals.', 'Referral linkages with hospitals and specialised healthcare providers.'],
      outcome: 'Our objective is to reduce barriers to basic healthcare and encourage early identification and management of common health conditions.',
    },
    {
      id: 'vision-restoration-and-correction', icon: 'eye', title: 'Vision Restoration and Correction', tagline: 'Helping Elders See Better',
      intro: ['Vision problems can affect mobility, independence, and everyday activities. We aim to support disadvantaged elderly individuals in accessing appropriate eye-care services.'],
      listLabel: 'Key Activities',
      activities: ['Eye examination and screening camps.', 'Identification of cataract and other vision-related problems.', 'Referral support for cataract surgery.', 'Assistance with spectacles and vision correction.', 'Eye health awareness and guidance.', 'Coordination with eye hospitals and qualified specialists.'],
      outcome: 'Our goal is to help elderly people maintain their vision, mobility, confidence, and independence.',
    },
    {
      id: 'mental-health', icon: 'brain', title: 'Mental Health', tagline: 'Supporting Emotional Well-Being',
      intro: ['Mental and emotional health is an important part of healthy ageing. Loneliness, isolation, bereavement, neglect, and health-related challenges can affect the emotional well-being of older people.'],
      listLabel: 'Key Activities',
      activities: ['Mental health awareness sessions.', 'Emotional support and companionship.', 'Counselling referrals through qualified professionals.', 'Family and caregiver awareness.', 'Social interaction and recreational activities.', 'Community engagement to reduce loneliness.', 'Identification and referral of elderly individuals who may need professional mental health support.'],
      outcome: 'We aim to create an environment where older people feel heard, respected, supported, and connected.',
    },
    {
      id: 'telehealth', icon: 'monitor-smartphone', title: 'Telehealth', tagline: 'Connecting Elderly People to Medical Care',
      intro: ['Telehealth can help older people access medical advice without the difficulties of travelling long distances.'],
      listLabel: 'Our proposed telehealth support initiatives include',
      proposed: true,
      activities: ['Assistance with online doctor consultations.', 'Appointment scheduling and coordination.', 'Digital health access guidance.', 'Basic health follow-up coordination.', 'Referral to hospitals and healthcare institutions.', 'Support for elderly people with limited mobility.'],
      outcome: 'The objective is to make healthcare more accessible through technology and appropriate healthcare partnerships.',
    },
    {
      id: 'palliative-care', icon: 'hand-heart', title: 'Palliative Care', tagline: 'Care with Comfort and Dignity',
      intro: ['Older people living with chronic, serious, or life-limiting illnesses may require continuous medical, emotional, and family support.', 'Our palliative care initiatives aim to facilitate access to compassionate, comfort-focused services.'],
      listLabel: 'Key Activities',
      activities: ['Coordination for medical and nursing assistance.', 'Pain and symptom management through qualified healthcare providers.', 'Emotional and psychosocial support.', 'Caregiver guidance and awareness.', 'Rehabilitation and supportive care referrals.', 'Family support and coordination with specialised institutions.'],
      outcome: 'Our approach focuses on comfort, dignity, respect, and quality of life.',
    },
  ],
  approachIntro: 'We believe elderly healthcare should be:',
  approach: [
    { title: 'Accessible', text: 'Reaching older people who face barriers to medical services.' },
    { title: 'Affordable', text: 'Facilitating access to suitable healthcare support.' },
    { title: 'Preventive', text: 'Encouraging regular health awareness and early screening.' },
    { title: 'Inclusive', text: 'Considering the needs of bedridden, disabled, and economically disadvantaged elderly people.' },
    { title: 'Compassionate', text: 'Treating every beneficiary with dignity and respect.' },
    { title: 'Collaborative', text: 'Working with qualified doctors, hospitals, clinics, and healthcare organisations.' },
  ],
  goal: 'To help disadvantaged senior citizens access essential healthcare, improve their physical and emotional well-being, and live healthier and more dignified lives.',
};

export const agecare = {
  title: 'Creating Support Systems for Independent and Dignified Living',
  intro: [
    'Ageing should not mean losing independence, social connection, or the opportunity to participate in community life.',
    'Our agecare and resilience initiatives aim to support older people through caregiving, safe living environments, mobility assistance, financial awareness, and community engagement.',
  ],
  senior: {
    id: 'senior-care', icon: 'home', title: 'Senior Care and Residential Support',
    intro: 'We aim to facilitate safe and supportive living arrangements for elderly individuals who require residential assistance or additional care.',
    listLabel: 'Our proposed areas of support include',
    items: ['Accommodation and daily living assistance.', 'Nutritious food and essential supplies.', 'Personal care and supervision.', 'Healthcare coordination.', 'Social and recreational engagement.', 'Emotional support and companionship.'],
  },
  active: {
    id: 'active-ageing', icon: 'sun', title: 'Active Ageing and Community Centres',
    intro: 'We encourage programmes that help older individuals remain socially active, physically engaged, and connected with their communities.',
    listLabel: 'Activities may include',
    items: ['Yoga and wellness sessions.', 'Group activities and cultural events.', 'Health and awareness workshops.', 'Social gatherings.', 'Intergenerational activities.', 'Community participation programmes.'],
  },
  shg: {
    id: 'livelihoods', icon: 'users', title: 'Elder Self-Help Groups',
    intro: 'We aim to encourage senior citizens to participate in community-based groups that promote financial awareness, mutual support, savings habits, and suitable livelihood opportunities.',
  },
  financial: {
    id: 'financial-digital', icon: 'hand-coins', title: 'Financial and Digital Empowerment',
    intro: 'Older people may face difficulties navigating digital services and financial systems.',
    listLabel: 'Our awareness initiatives aim to help senior citizens understand',
    items: ['Pension and banking services.', 'Digital payment methods.', 'Online safety and fraud prevention.', 'Government welfare schemes.', 'Financial rights and entitlements.'],
  },
  disaster: {
    id: 'disaster-management', icon: 'life-buoy', title: 'Disaster Management and Emergency Response',
    intro: 'Senior citizens are particularly vulnerable during natural disasters and humanitarian emergencies.',
    listLabel: 'Our proposed support areas include',
    phases: [
      { title: 'Preparedness', icon: 'shield-check', items: ['Community awareness and safety workshops.', 'Identification of vulnerable elderly individuals.', 'Emergency planning and preparedness awareness.'] },
      { title: 'Relief', icon: 'life-buoy', items: ['Food, clean water, hygiene kits, and essential supplies.', 'Medical assistance and healthcare referrals.', 'Support for elderly individuals with mobility limitations.'] },
      { title: 'Recovery and Rehabilitation', icon: 'sprout', items: ['Assistance with essential needs.', 'Community support and rehabilitation coordination.', 'Livelihood restoration support where feasible.', 'Long-term resilience and awareness programmes.'] },
    ],
  },
  resilient: {
    title: 'Building Resilient Communities',
    paragraphs: [
      'We believe that strong communities can play an important role in protecting older people from isolation, vulnerability, and hardship.',
      'Our aim is to encourage families, volunteers, institutions, and local communities to participate in creating elder-friendly environments.',
    ],
  },
};

export const awareness = {
  title: 'Creating Awareness. Protecting Rights. Encouraging Inclusion.',
  intro: [
    'Elderly welfare requires more than providing immediate assistance. It also requires awareness, community participation, stronger support systems, and recognition of the rights of older persons.',
    'Shuleen Welfare Foundation aims to promote awareness and advocacy initiatives that encourage respect, protection, and inclusion of senior citizens.',
  ],
  sections: [
    {
      id: 'workshops', icon: 'presentation', title: 'Awareness and Training Workshops',
      intro: 'We aim to organise educational and community awareness programmes covering:',
      items: ["Senior citizens' rights and entitlements.", 'Health, nutrition, and preventive care.', 'Mental and emotional well-being.', 'Elder abuse prevention.', 'Financial and digital literacy.', 'Online safety and fraud prevention.', 'Caregiver awareness and training.', 'Healthy and active ageing.'],
    },
    {
      id: 'intergenerational', icon: 'users-round', title: 'Intergenerational Engagement',
      intro: 'We believe that meaningful interaction between generations can create stronger families and more inclusive communities.',
      listLabel: 'Our proposed initiatives include',
      items: ['Student and volunteer interaction programmes.', 'Visits and companionship activities for elderly individuals.', 'Sharing of experiences, knowledge, and cultural values.', 'Community celebrations and social activities.', 'Promoting respect and understanding between generations.'],
    },
    {
      id: 'rights', icon: 'scale', title: "Senior Citizens' Rights and Policy Awareness",
      intro: 'We aim to create awareness about relevant laws, welfare programmes, and government initiatives designed to protect older persons.',
      listLabel: 'Key awareness areas include',
      items: ['Legal rights and protection of senior citizens.', 'Maintenance and welfare provisions.', 'Pension and social security schemes.', 'Healthcare entitlements.', 'Protection against neglect, abuse, and exploitation.', 'Access to relevant government support services.'],
    },
    {
      id: 'research', icon: 'book-open', title: 'Research and Knowledge Development',
      intro: 'Understanding the challenges faced by older people is essential for designing effective welfare programmes.',
      listLabel: 'Our proposed activities may include',
      items: ['Community-level elderly needs assessments.', 'Documentation of healthcare and social challenges.', 'Beneficiary feedback and programme evaluation.', 'Research on ageing-related issues.', 'Identification of gaps in elderly support services.', 'Evidence-based programme improvement.'],
    },
  ],
  goal: 'To encourage a society where senior citizens are respected, protected, included, and empowered to participate in decisions affecting their lives.',
};

export const getInvolved = {
  eyebrow: 'Be a Part of the Change',
  title: 'Together, We Can Make a Difference in the Lives of Senior Citizens',
  intro: [
    'Every contribution, act of kindness, and partnership can help create a more supportive environment for elderly individuals.',
    'Shuleen Welfare Foundation invites individuals, volunteers, institutions, corporate organisations, and community groups to join its mission of elderly welfare.',
  ],
  ways: [
    {
      id: 'volunteer', icon: 'heart-handshake', title: 'Become a Volunteer', text: 'Contribute your time, skills, and compassion to support elderly individuals.',
      listLabel: 'Volunteer opportunities may include',
      items: ['Visiting and interacting with senior citizens.', 'Supporting community outreach activities.', 'Assisting in health and awareness camps.', 'Helping with programme coordination.', 'Participating in social and recreational activities.'],
      cta: { label: 'Register as a Volunteer', href: '#volunteer-form' },
    },
    {
      id: 'support-elder', icon: 'gift', title: 'Support an Elderly Person', text: 'Contribute towards the essential needs of disadvantaged senior citizens.',
      listLabel: 'Support may be directed towards',
      items: ['Food and nutrition.', 'Medical assistance and medicines.', 'Mobility aids.', 'Residential care support.', 'Clothing and essential supplies.', 'Rehabilitation and well-being programmes.'],
      cta: { label: 'Enquire About Support', href: '#donate' },
    },
    {
      id: 'csr', icon: 'building', title: 'Corporate Social Responsibility Partnerships', text: 'We welcome discussions with companies and CSR organisations interested in supporting senior-citizen welfare.',
      listLabel: 'Potential partnership areas include',
      items: ['Healthcare and medical camps.', 'Old-age home and eldercare support.', 'Assistive devices and rehabilitation.', 'Digital and financial literacy.', 'Disaster relief and rehabilitation.', 'Community development programmes.'],
      cta: { label: 'Discuss a CSR Partnership', to: '/contact-us?type=CSR%20Partnership#enquiry' },
    },
    {
      id: 'institutional', icon: 'landmark', title: 'Institutional Partnerships', text: 'We aim to collaborate with:',
      items: ['Hospitals and healthcare institutions.', 'Educational institutions.', 'NGOs and charitable organisations.', 'Government departments.', 'Research and social development institutions.', 'Community-based organisations.'],
      cta: { label: 'Propose a Collaboration', to: '/contact-us?type=Institutional%20Collaboration#enquiry' },
    },
    {
      id: 'donor', icon: 'hand-coins', title: 'Become a Donor', text: 'Your contribution can support programmes that improve the quality of life of vulnerable elderly individuals.',
      note: "Donations and sponsorships can be directed towards eligible welfare programmes, subject to the Foundation's applicable legal and financial requirements.",
      cta: { label: 'Make a Donation Enquiry', href: '#donate' },
    },
  ],
  transparency: {
    title: 'Our Commitment to Transparency',
    intro: 'We believe that trust is built through responsible management and accountability.',
    lead: 'We aim to maintain:',
    items: ['Proper documentation of contributions.', 'Responsible utilisation of funds.', 'Programme-wise reporting.', 'Beneficiary records.', 'Impact monitoring.', 'Appropriate financial and statutory compliance.'],
  },
  join: {
    title: 'Join Our Mission Today',
    text: 'Your support can help an elderly person access essential care, feel valued, and live with greater dignity.',
  },
};

export const contactPage = {
  eyebrow: 'Contact Shuleen Welfare Foundation',
  title: 'We Would Love to Hear From You',
  intro: [
    'Whether you are looking for elderly care assistance, want to support our programmes, wish to volunteer, or are interested in institutional partnerships, we welcome your enquiry.',
    'Our team will aim to connect with you and guide you regarding the relevant information and available support.',
  ],
  formTitle: 'Send Us an Enquiry',
  formIntro: 'Please complete the form below. Our team will review your enquiry and contact you using the details provided.',
  consent:
    'By submitting this form, you agree that Shuleen Welfare Foundation may use the information provided to respond to your enquiry and communicate with you regarding the requested assistance, in accordance with its privacy policy.',
  social: 'Stay connected with Shuleen Welfare Foundation through our official social media platforms.',
};

export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan',
  'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Andaman and Nicobar Islands', 'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry',
];
