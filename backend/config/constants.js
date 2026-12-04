// Single source of truth for enumerations shared by models, validators and the admin UI.

export const ROLES = ['superadmin', 'admin', 'editor'];
// superadmin: everything incl. admin-user management
// admin:      submissions (enquiries, volunteers, donations) + content
// editor:     website content only (services, FAQs, site content)
export const SUBMISSION_ROLES = ['superadmin', 'admin'];
export const CONTENT_ROLES = ['superadmin', 'admin', 'editor'];

export const ENQUIRY_TYPES = [
  'Elderly Care Assistance',
  'Healthcare Support',
  'Old Age Home Information',
  'Medical Assistance',
  'Volunteer Registration',
  'Donation / Sponsorship',
  'CSR Partnership',
  'Institutional Collaboration',
  'General Enquiry',
  'Other',
];

export const CONTACT_METHODS = ['Phone', 'Email', 'WhatsApp'];

export const ENQUIRY_STATUSES = ['New', 'In Progress', 'Contacted', 'Resolved', 'Rejected'];

export const VOLUNTEER_INTERESTS = [
  'Visiting and interacting with senior citizens',
  'Supporting community outreach activities',
  'Assisting in health and awareness camps',
  'Helping with programme coordination',
  'Participating in social and recreational activities',
  'Other',
];
export const VOLUNTEER_AVAILABILITY = ['Weekdays', 'Weekends', 'Weekdays and Weekends', 'Occasional / Events only', 'Remote / Online'];
export const VOLUNTEER_STATUSES = ['New', 'Contacted', 'Approved', 'Inactive', 'Rejected'];

export const CONTRIBUTION_INTERESTS = [
  'Donation',
  'Sponsorship – Support a Senior Citizen',
  'Essential Supplies / In-kind Support',
  'CSR Partnership',
  'Institutional Partnership',
  'Other',
];
export const PROGRAMME_PREFERENCES = [
  'No specific preference',
  'Healthcare Programmes',
  'Agecare Programmes',
  'Livelihoods and Resilience',
  'Awareness and Advocacy',
  'Animal Welfare',
  'Food and nutrition',
  'Medical assistance and medicines',
  'Mobility aids',
  'Residential care support',
  'Clothing and essential supplies',
  'Rehabilitation and well-being programmes',
  'Disaster relief and rehabilitation',
];
export const DONATION_STATUSES = ['New', 'Contacted', 'In Discussion', 'Closed'];

export const SERVICE_CATEGORIES = [
  { key: 'healthcare', label: 'Healthcare Programmes' },
  { key: 'agecare', label: 'Agecare Programmes' },
  { key: 'livelihoods', label: 'Livelihoods and Resilience' },
  { key: 'awareness', label: 'Awareness and Advocacy' },
  { key: 'animals', label: 'Animal Welfare' },
];
export const SERVICE_CATEGORY_KEYS = SERVICE_CATEGORIES.map((c) => c.key);
// Services removed from the website. Any record still in a database (e.g. one seeded or published earlier) is never
// served, listed in the admin, or re-created/renamed to these slugs.
export const REMOVED_SERVICE_SLUGS = ['mental-health-and-emotional-well-being'];

export const CONTENT_KEYS = ['contact', 'social', 'home', 'about', 'footer'];

// ---- Donations (manual UPI / bank transfer, verified by an administrator) ----
export const PAYMENT_METHODS = ['UPI', 'Bank Transfer'];
export const PAYMENT_STATUSES = ['Awaiting Verification', 'Verified', 'Rejected'];
export const DONATION_PRESET_AMOUNTS = [500, 1000, 5000, 10000];
export const DONATION_MIN_AMOUNT = 1;
export const DONATION_MAX_AMOUNT = 1000000; // ₹10,00,000 – larger gifts are handled through the team directly
export const UPI_MAX_AMOUNT = 100000; // typical per-transaction UPI limit
export const BANK_ACCOUNT_TYPES = ['Savings', 'Current'];
// Changing where donations are paid is the most sensitive action in the admin panel.
export const DONATION_SETTINGS_ROLES = ['superadmin'];

// ---- Website images (photos are hosted on Google Drive; only URLs + metadata are stored) ----
export const IMAGE_PAGES = [
  { key: 'home', label: 'Home' },
  { key: 'about', label: 'About Us' },
  { key: 'healthcare', label: 'Healthcare Programmes' },
  { key: 'agecare', label: 'Agecare & Livelihoods' },
  { key: 'awareness', label: 'Awareness & Advocacy' },
  { key: 'get-involved', label: 'Get Involved' },
  { key: 'contact', label: 'Contact Us' },
  { key: 'service', label: 'Service detail pages' }, // sections = service slugs (from the Services CMS)
];
export const IMAGE_PAGE_KEYS = IMAGE_PAGES.map((p) => p.key);
// Photo positions on the public pages. `placeholder: true` positions show a designed panel when no image is
// published; all other positions are hidden until an image is published for them.
export const IMAGE_SECTIONS = [
  { page: 'home', section: 'hero', label: 'Hero', ratio: '4 / 5', placeholder: true },
  { page: 'home', section: 'community', label: 'About the Foundation', ratio: '4 / 3', placeholder: true },
  { page: 'about', section: 'intro', label: 'Introduction', ratio: '1 / 1', placeholder: true }, // square (4 / 3 on tablets)
  { page: 'healthcare', section: 'primary-healthcare', label: 'Primary Healthcare', ratio: '16 / 10' },
  { page: 'healthcare', section: 'vision-restoration-and-correction', label: 'Vision Restoration and Correction', ratio: '16 / 10' },
  { page: 'healthcare', section: 'telehealth', label: 'Telehealth', ratio: '16 / 10' },
  { page: 'healthcare', section: 'palliative-care', label: 'Palliative Care', ratio: '16 / 10' },
  { page: 'healthcare', section: 'approach', label: 'Our Healthcare Approach', ratio: '16 / 10', placeholder: true },
  { page: 'agecare', section: 'senior-care', label: 'Senior Care and Residential Support', ratio: '16 / 10' },
  { page: 'agecare', section: 'active-ageing', label: 'Active Ageing and Community Centres', ratio: '16 / 10' },
  { page: 'agecare', section: 'livelihoods', label: 'Elder Self-Help Groups', ratio: '16 / 9', placeholder: true },
  { page: 'agecare', section: 'financial-digital', label: 'Financial and Digital Empowerment', ratio: '16 / 10' },
  { page: 'agecare', section: 'disaster-management', label: 'Disaster Management and Emergency Response', ratio: '16 / 9' },
  { page: 'awareness', section: 'workshops', label: 'Awareness and Training Workshops', ratio: '16 / 10' },
  { page: 'awareness', section: 'intergenerational', label: 'Intergenerational Engagement', ratio: '16 / 10' },
  { page: 'awareness', section: 'rights', label: "Senior Citizens' Rights and Policy Awareness", ratio: '16 / 10' },
  { page: 'awareness', section: 'research', label: 'Research and Knowledge Development', ratio: '16 / 10' },
  { page: 'awareness', section: 'goal', label: 'Our Goal', ratio: '16 / 10', placeholder: true },
  { page: 'get-involved', section: 'volunteer', label: 'Become a Volunteer', ratio: '4 / 3', placeholder: true },
  { page: 'get-involved', section: 'donate', label: 'Support Our Cause (donations)', ratio: '16 / 10' },
  { page: 'contact', section: 'connect', label: 'Connect With Us', ratio: '4 / 3' },
];
export const SERVICE_IMAGE_RATIO = '16 / 10';
// Display settings an image can override for its position (null / '' = the position's designed default).
export const IMAGE_FITS = ['cover', 'contain'];
export const IMAGE_ALIGNS = ['start', 'center', 'end'];
export const IMAGE_RATIOS = ['1 / 1', '4 / 5', '3 / 4', '4 / 3', '3 / 2', '16 / 10', '16 / 9'];
/** Display order of a photo position = its place on the page (1-based); service pages have one photo each. */
export const imageSlotOrder = (page, section) => {
  if (page === 'service') return 1;
  const i = IMAGE_SECTIONS.filter((s) => s.page === page).findIndex((s) => s.section === section);
  return i < 0 ? 0 : i + 1;
};

// ---- Page builder (Home, About, Our Services, Get Involved and Contact) ----
export const CMS_PAGES = [
  { key: 'home', label: 'Home Page', path: '/' },
  { key: 'about', label: 'About Page', path: '/about-us' },
  { key: 'services', label: 'Services Page', path: '/our-services' },
  { key: 'get-involved', label: 'Get Involved', path: '/get-involved' },
  { key: 'contact', label: 'Contact Page', path: '/contact-us' },
];
export const CMS_PAGE_KEYS = CMS_PAGES.map((p) => p.key);
// Pages whose layout and section content can no longer be managed from the admin panel. Their stored content is
// kept and still served publicly; only the admin page-builder APIs refuse them.
export const ADMIN_LOCKED_PAGE_KEYS = ['home', 'about', 'get-involved', 'contact'];
export const ADMIN_CMS_PAGES = CMS_PAGES.filter((p) => !ADMIN_LOCKED_PAGE_KEYS.includes(p.key));
export const ADMIN_CMS_PAGE_KEYS = ADMIN_CMS_PAGES.map((p) => p.key);

// Editable fields of built-in sections. Types: text (one line), textarea, list (lines of text),
// link ({ text, url }), buttons (up to 4 links), items (repeatable groups with their own fields).
const F = {
  text: (name, label) => ({ name, label, type: 'text' }),
  area: (name, label) => ({ name, label, type: 'textarea' }),
  list: (name, label) => ({ name, label, type: 'list' }),
  link: (name, label) => ({ name, label, type: 'link' }),
  buttons: (name = 'buttons', label = 'Buttons') => ({ name, label, type: 'buttons' }),
  items: (name, label, fields) => ({ name, label, type: 'items', fields }),
};
const iconCard = [F.text('icon', 'Icon'), F.text('title', 'Title'), F.area('text', 'Text'), F.text('url', 'Link (page or URL)')];
const banner = (extra = []) => [F.text('eyebrow', 'Small heading'), F.text('title', 'Page title'), F.list('intro', 'Introduction paragraphs'), ...extra];

// Existing sections of each page in their default order. They can be reordered, shown/hidden and their text edited;
// `pinned` sections always stay first and visible. `managed` names text edited in General Website Settings.
export const BUILTIN_SECTIONS = {
  home: [
    { key: 'hero', label: 'Hero banner', pinned: true, managed: 'Heading, lead and introduction text', fields: [F.text('eyebrow', 'Small heading'), F.buttons(), F.list('values', 'Value highlights'), F.text('badge', 'Badge text')] },
    { key: 'intro', label: 'About the Foundation (introduction)', fields: [F.text('eyebrow', 'Small heading'), F.text('title', 'Title'), F.list('paragraphs', 'Paragraphs'), F.link('link', 'Link')] },
    { key: 'purpose', label: 'Our Purpose', fields: [F.text('eyebrow', 'Small heading'), F.text('title', 'Title'), F.list('paragraphs', 'Paragraphs'), F.area('highlight', 'Highlighted statement'), F.text('listTitle', 'List heading'), F.list('list', 'Challenges')] },
    { key: 'focus', label: 'What We Do (focus areas)', fields: [F.text('eyebrow', 'Small heading'), F.text('title', 'Title'), F.area('lead', 'Introduction'), F.items('items', 'Focus areas', iconCard), F.text('itemLinkText', 'Card link text'), F.text('featureTitle', 'Feature card title'), F.area('featureText', 'Feature card text'), F.link('featureLink', 'Feature card link')] },
    { key: 'services', label: 'Our Services (programme categories)', fields: [F.text('eyebrow', 'Small heading'), F.text('title', 'Title'), F.area('lead', 'Introduction'), F.items('items', 'Programme cards', iconCard), F.text('itemLinkText', 'Card link text'), F.link('button', 'Button')] },
    { key: 'why', label: 'Why Elderly Care Matters', fields: [F.text('eyebrow', 'Small heading'), F.area('title', 'Title'), F.area('lead', 'Introduction'), F.list('list', 'Points')] },
    { key: 'vision', label: 'Vision & Mission', managed: 'Vision and mission statements', fields: [F.text('eyebrow', 'Small heading'), F.text('title', 'Title'), F.text('visionLabel', 'Vision heading'), F.text('missionLabel', 'Mission heading')] },
    { key: 'join', label: 'Join Our Mission (call to action)', fields: [F.area('title', 'Title'), F.area('text', 'Text'), F.buttons()] },
  ],
  about: [
    { key: 'banner', label: 'Page banner', pinned: true, fields: banner() },
    { key: 'intro', label: 'Introduction', fields: [F.list('paragraphs', 'Paragraphs')] },
    { key: 'vision', label: 'Vision & Mission', managed: 'Vision and mission statements', fields: [F.text('title', 'Hidden heading (screen readers)'), F.text('visionLabel', 'Vision heading'), F.text('missionLabel', 'Mission heading')] },
    { key: 'values', label: 'Our Core Values', fields: [F.text('eyebrow', 'Small heading'), F.text('title', 'Title'), F.items('items', 'Values', [F.text('icon', 'Icon'), F.text('title', 'Title'), F.area('text', 'Text')])] },
    { key: 'approach', label: 'Our Approach', fields: [F.text('eyebrow', 'Small heading'), F.text('title', 'Title'), F.area('lead', 'Introduction'), F.area('text', 'Second paragraph'), F.items('items', 'Approach cards', iconCard), F.text('itemLinkText', 'Card link text')] },
    { key: 'commitment', label: 'Our Commitment', fields: [F.text('eyebrow', 'Small heading'), F.area('title', 'Statement'), F.area('lead', 'Supporting text')] },
    { key: 'cta', label: 'Call to action', fields: [F.text('title', 'Title'), F.area('text', 'Text'), F.buttons()] },
  ],
  services: [
    { key: 'banner', label: 'Page banner', pinned: true, fields: banner() },
    { key: 'categories', label: 'Service categories & commitment', managed: 'The services themselves (Services Management)', fields: [F.text('programmeLabel', 'Category label prefix'), F.text('detailsLinkText', 'Programme link text'), F.text('readMoreText', 'Service link text'), F.text('commitmentEyebrow', 'Commitment heading'), F.area('commitmentText', 'Commitment statement')] },
    { key: 'cta', label: 'Call to action', fields: [F.text('title', 'Title'), F.area('text', 'Text'), F.buttons()] },
  ],
  'get-involved': [
    { key: 'banner', label: 'Page banner', pinned: true, fields: banner([F.buttons()]) },
    { key: 'ways', label: 'Ways to get involved', fields: [F.text('eyebrow', 'Small heading'), F.text('title', 'Title'), F.items('items', 'Ways', [F.text('anchor', 'Anchor id'), F.text('icon', 'Icon'), F.text('title', 'Title'), F.area('text', 'Text'), F.text('listLabel', 'List heading'), F.list('list', 'List'), F.area('note', 'Note'), F.text('linkText', 'Link text'), F.text('url', 'Link (page, URL or #anchor)')])] },
    { key: 'volunteer', label: 'Become a Volunteer (registration form)', fields: [F.text('eyebrow', 'Small heading'), F.text('title', 'Title'), F.area('lead', 'Introduction'), F.area('text', 'Text'), F.text('formTitle', 'Form title')] },
    { key: 'donate', label: 'Support Our Cause (donations & enquiry form)', fields: [F.text('eyebrow', 'Small heading'), F.text('title', 'Title'), F.area('lead', 'Introduction'), F.area('text', 'Text'), F.text('buttonText', 'Donate button text'), F.text('transparencyTitle', 'Transparency title'), F.area('transparencyIntro', 'Transparency text'), F.text('transparencyLead', 'Transparency list heading'), F.list('transparencyList', 'Transparency list'), F.text('formTitle', 'Form title'), F.area('formIntro', 'Form introduction')] },
    { key: 'join', label: 'Join Us Today', fields: [F.text('title', 'Title'), F.area('text', 'Text'), F.buttons()] },
  ],
  contact: [
    { key: 'banner', label: 'Page banner', pinned: true, fields: banner() },
    { key: 'details', label: 'Contact information & enquiry form', managed: 'Address, phone, email, hours and social links', fields: [F.text('infoTitle', 'Contact details heading'), F.text('socialTitle', 'Social heading'), F.area('socialText', 'Social text'), F.text('formTitle', 'Form title'), F.area('formIntro', 'Form introduction')] },
    { key: 'location', label: 'Our Location (map)', managed: 'Google Maps embed', fields: [F.text('eyebrow', 'Small heading'), F.text('title', 'Title')] },
    { key: 'faq', label: 'Frequently Asked Questions', managed: 'The questions (FAQs)', fields: [F.text('eyebrow', 'Small heading'), F.text('title', 'Title')] },
  ],
};
export const SECTION_LAYOUTS = [
  { key: 'image-text', label: 'Image + Text' },
  { key: 'banner', label: 'Full-width Banner' },
  { key: 'gallery', label: 'Image Gallery' },
  { key: 'cards', label: 'Cards / Grid' },
  { key: 'stats', label: 'Statistics / Impact' },
  { key: 'testimonials', label: 'Testimonials' },
  { key: 'cta', label: 'Call to Action' },
  { key: 'video', label: 'Video' },
  { key: 'team', label: 'Team members' },
  { key: 'timeline', label: 'Journey / Timeline' },
];
export const SECTION_LAYOUT_KEYS = SECTION_LAYOUTS.map((l) => l.key);

// ---- Media library uploads (stored on disk, served from /api/uploads; never in MongoDB) ----
export const MEDIA_MIME_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
export const MEDIA_MAX_BYTES = 5 * 1024 * 1024;
export const MEDIA_FOLDER_MAX = 40;
