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
// Each slot is an existing photo position on the public site (see frontend PhotoFrame usages).
export const IMAGE_SLOTS = [
  { key: 'hero', page: 'Home', section: 'Hero', ratio: '4 / 5' },
  { key: 'community', page: 'Home', section: 'About the Foundation', ratio: '4 / 3' },
  { key: 'about', page: 'About Us', section: 'Introduction', ratio: '4 / 3' },
  { key: 'healthcare', page: 'Healthcare Programmes', section: 'Our Healthcare Approach', ratio: '16 / 10' },
  { key: 'agecare', page: 'Agecare, Livelihoods and Community Resilience', section: 'Elder Self-Help Groups', ratio: '16 / 9' },
  { key: 'awareness', page: 'Awareness, Advocacy and Research', section: 'Our Goal', ratio: '16 / 10' },
  { key: 'volunteer', page: 'Get Involved', section: 'Become a Volunteer', ratio: '4 / 3' },
];
export const IMAGE_SLOT_KEYS = IMAGE_SLOTS.map((s) => s.key);
