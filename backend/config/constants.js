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
];
export const SERVICE_CATEGORY_KEYS = SERVICE_CATEGORIES.map((c) => c.key);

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
  { page: 'about', section: 'intro', label: 'Introduction', ratio: '4 / 3', placeholder: true },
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
  { page: 'contact', section: 'connect', label: 'Connect With Us', ratio: '16 / 9' },
];
export const SERVICE_IMAGE_RATIO = '16 / 10';
