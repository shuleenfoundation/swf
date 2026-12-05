// Backend integration tests – run with `npm test` (requires a reachable MongoDB).
// Uses a dedicated database (swf_test by default) which is dropped before and after the run.
import { test, before, after, describe } from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/swf_test';
process.env.JWT_SECRET = 'test-secret-that-is-long-enough-for-testing-purposes-123';
process.env.SUBMIT_RATE_LIMIT_MAX = '1000';
process.env.LOGIN_RATE_LIMIT_MAX = '1000';
process.env.BCRYPT_ROUNDS = '4';
const { default: os } = await import('node:os');
const { default: nodePath } = await import('node:path');
const { default: nodeFs } = await import('node:fs');
process.env.UPLOAD_DIR = nodePath.join(os.tmpdir(), `swf-test-uploads-${process.pid}`);

const { default: request } = await import('supertest');
const { default: mongoose } = await import('mongoose');
const { connectDB, disconnectDB } = await import('../config/db.js');
const { createApp } = await import('../app.js');
const { Admin, Service, FAQ, SiteImage, PageSection, PageLayout, SeedTracker, WebsiteContent, TeamMember, Activity } = await import('../models/index.js');
const { runSeeder, SEED_STEPS, SEED_VERSION } = await import('../services/seeder.js');
const { services, faqs, siteImages, teamMembers } = await import('../data/seedData.js');

const app = createApp();
const PASSWORD = 'Sup3rSecurePass';
let superCookie;
let editorCookie;

const validEnquiry = (over = {}) => ({
  fullName: 'Ramesh Kumar',
  mobile: '9876543210',
  email: `ramesh.${Math.random().toString(36).slice(2, 8)}@example.com`,
  city: 'Lucknow',
  state: 'Uttar Pradesh',
  enquiryType: 'Elderly Care Assistance',
  subject: 'Care support for my mother',
  message: 'My mother needs daily living support. Please guide me.',
  preferredContact: 'WhatsApp',
  consent: true,
  ...over,
});

async function login(email) {
  const res = await request(app).post('/api/auth/login').send({ email, password: PASSWORD });
  assert.equal(res.status, 200, JSON.stringify(res.body));
  return res.headers['set-cookie'];
}

before(async () => {
  await connectDB();
  await mongoose.connection.dropDatabase();
  await Admin.create({ name: 'Super Admin', email: 'super@test.local', password: PASSWORD, role: 'superadmin' });
  await Admin.create({ name: 'Content Editor', email: 'editor@test.local', password: PASSWORD, role: 'editor' });
  await Service.insertMany(services);
  await FAQ.insertMany(faqs);
  superCookie = await login('super@test.local');
  editorCookie = await login('editor@test.local');
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await disconnectDB();
});

describe('health & public content', () => {
  test('GET /api/health reports DB connected', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.data.db, 'connected');
  });

  test('security headers are present', async () => {
    const res = await request(app).get('/api/health');
    assert.ok(res.headers['content-security-policy']);
    assert.equal(res.headers['x-content-type-options'], 'nosniff');
    assert.equal(res.headers['x-powered-by'], undefined);
  });

  test('GET /api/services returns the 19 published services', async () => {
    const res = await request(app).get('/api/services');
    assert.equal(res.status, 200);
    assert.equal(res.body.data.length, 19);
    assert.ok(!res.body.data.some((x) => x.slug === 'mental-health-and-emotional-well-being'));
    assert.equal(res.body.meta.categories.length, 5);
  });

  test('Animal Welfare is published in its own category with its own URL', async () => {
    const res = await request(app).get('/api/services?category=animals');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body.data.map((x) => x.slug), ['animal-welfare']);
    assert.deepEqual((await request(app).get('/api/services')).body.meta.categories.at(-1), { key: 'animals', label: 'Animal Welfare' });
    const one = await request(app).get('/api/services/animal-welfare');
    assert.equal(one.status, 200);
    assert.equal(one.body.data.title, 'Animal Welfare');
    assert.equal(one.body.data.icon, 'paw-print');
    assert.equal(one.body.data.activities.length, 6);
    const d = one.body.data.details;
    assert.equal(d.heading, 'Compassion for Every Living Being');
    assert.equal(d.intro.length, 2);
    assert.deepEqual(d.initiatives.map((i) => i.title), ['Food & Water Support', 'Medical Care', 'Rescue & Protection', 'Shelter & Safety', 'Adoption Awareness', 'Animal Welfare Awareness']);
    assert.equal(d.help.length, 5);
    assert.equal(d.closingTitle, "Together, Let's Make a Difference");
    assert.equal(d.tagline, 'Care • Compassion • Protection');
    assert.equal((await request(app).get('/api/services/palliative-care')).body.data.details, undefined, 'other services have no detail content');
  });

  test('GET /api/services?category=healthcare filters', async () => {
    const res = await request(app).get('/api/services?category=healthcare');
    assert.equal(res.body.data.length, 4);
  });

  test('GET /api/services/:slug and unknown slug', async () => {
    const ok = await request(app).get('/api/services/palliative-care');
    assert.equal(ok.status, 200);
    assert.equal(ok.body.data.title, 'Palliative Care');
    const missing = await request(app).get('/api/services/does-not-exist');
    assert.equal(missing.status, 404);
    assert.equal((await request(app).get('/api/services/mental-health-and-emotional-well-being')).status, 404);
  });

  test('GET /api/faqs returns 5 FAQs', async () => {
    const res = await request(app).get('/api/faqs');
    assert.equal(res.body.data.length, 5);
  });

  test('GET /api/content returns defaults with blank contact placeholders', async () => {
    const res = await request(app).get('/api/content');
    assert.equal(res.body.data.home.heroTitle, 'Every Elder Deserves Care, Respect and a Dignified Life');
    assert.equal(res.body.data.contact.phone, '');
  });

  test('unknown API route returns JSON 404', async () => {
    const res = await request(app).get('/api/nope');
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
  });
});

describe('enquiries', () => {
  let enquiryId;

  test('valid enquiry is stored with generated ID', async () => {
    const res = await request(app).post('/api/enquiries').send(validEnquiry());
    assert.equal(res.status, 201);
    assert.match(res.body.data.enquiryId, /^SWF-ENQ-\d{4}-\d{5}$/);
    enquiryId = res.body.data.enquiryId;
  });

  test('invalid enquiry returns field errors', async () => {
    const res = await request(app).post('/api/enquiries').send({ fullName: 'A', email: 'nope', consent: false });
    assert.equal(res.status, 400);
    const fields = res.body.error.details.map((d) => d.field);
    for (const f of ['fullName', 'email', 'mobile', 'enquiryType', 'message', 'consent']) assert.ok(fields.includes(f), f);
  });

  test('HTML is stripped from text fields', async () => {
    const res = await request(app)
      .post('/api/enquiries')
      .send(validEnquiry({ subject: '<script>alert(1)</script>Need help', message: '<img src=x onerror=alert(1)>Please call me back soon.' }));
    assert.equal(res.status, 201);
    const detail = await request(app).get(`/api/enquiries/${res.body.data.enquiryId}`).set('Cookie', superCookie);
    assert.equal(detail.body.data.subject, 'alert(1)Need help');
    assert.ok(!detail.body.data.message.includes('<'));
  });

  test('NoSQL operator injection in body is rejected', async () => {
    const res = await request(app).post('/api/enquiries').send(validEnquiry({ email: { $gt: '' } }));
    assert.equal(res.status, 400);
  });

  test('honeypot submissions are accepted silently but not stored', async () => {
    const before = await request(app).get('/api/enquiries').set('Cookie', superCookie);
    const res = await request(app).post('/api/enquiries').send(validEnquiry({ website: 'http://spam.example' }));
    assert.equal(res.status, 201);
    assert.equal(res.body.data.enquiryId, undefined);
    const afterRes = await request(app).get('/api/enquiries').set('Cookie', superCookie);
    assert.equal(afterRes.body.meta.total, before.body.meta.total);
  });

  test('duplicate submission is rejected with 409', async () => {
    const body = validEnquiry();
    assert.equal((await request(app).post('/api/enquiries').send(body)).status, 201);
    assert.equal((await request(app).post('/api/enquiries').send(body)).status, 409);
  });

  test('listing requires authentication', async () => {
    assert.equal((await request(app).get('/api/enquiries')).status, 401);
    assert.equal((await request(app).get(`/api/enquiries/${enquiryId}`)).status, 401);
    assert.equal((await request(app).patch(`/api/enquiries/${enquiryId}`).send({ status: 'Resolved' })).status, 401);
    assert.equal((await request(app).delete(`/api/enquiries/${enquiryId}`)).status, 401);
  });

  test('editor role cannot access enquiries (RBAC)', async () => {
    const res = await request(app).get('/api/enquiries').set('Cookie', editorCookie);
    assert.equal(res.status, 403);
  });

  test('admin can search, filter and paginate', async () => {
    await request(app).post('/api/enquiries').send(validEnquiry({ fullName: 'Sunita Devi', enquiryType: 'CSR Partnership' }));
    const byName = await request(app).get('/api/enquiries?search=sunita').set('Cookie', superCookie);
    assert.equal(byName.body.data.length, 1);
    const byId = await request(app).get(`/api/enquiries?search=${enquiryId}`).set('Cookie', superCookie);
    assert.equal(byId.body.data[0].enquiryId, enquiryId);
    const byType = await request(app).get('/api/enquiries?enquiryType=CSR%20Partnership').set('Cookie', superCookie);
    assert.ok(byType.body.data.every((e) => e.enquiryType === 'CSR Partnership'));
    const page = await request(app).get('/api/enquiries?limit=2&page=1').set('Cookie', superCookie);
    assert.equal(page.body.data.length, 2);
    assert.ok(page.body.meta.totalPages >= 2);
    const bad = await request(app).get('/api/enquiries?status=Bogus').set('Cookie', superCookie);
    assert.equal(bad.status, 400);
  });

  test('admin updates status and adds a note (history recorded)', async () => {
    const res = await request(app)
      .patch(`/api/enquiries/${enquiryId}`)
      .set('Cookie', superCookie)
      .send({ status: 'In Progress', note: 'Called the family; awaiting documents.' });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.status, 'In Progress');
    assert.equal(res.body.data.notes.length, 1);
    assert.equal(res.body.data.statusHistory[0].to, 'In Progress');
    const filtered = await request(app).get('/api/enquiries?status=In%20Progress').set('Cookie', superCookie);
    assert.equal(filtered.body.data.length, 1);
  });

  test('invalid status update is rejected', async () => {
    const res = await request(app).patch(`/api/enquiries/${enquiryId}`).set('Cookie', superCookie).send({ status: 'Done' });
    assert.equal(res.status, 400);
  });

  test('CSV export works and neutralises formulas', async () => {
    await request(app).post('/api/enquiries').send(validEnquiry({ subject: '=HYPERLINK("x")', fullName: 'Csv Test' }));
    const res = await request(app).get('/api/enquiries/export').set('Cookie', superCookie);
    assert.equal(res.status, 200);
    assert.match(res.headers['content-type'], /text\/csv/);
    assert.ok(res.text.includes(`"'=HYPERLINK(""x"")"`));
  });

  test('dashboard reflects counts', async () => {
    const res = await request(app).get('/api/admin/dashboard').set('Cookie', superCookie);
    assert.equal(res.status, 200);
    assert.ok(res.body.data.enquiries.total >= 4);
    assert.equal(res.body.data.enquiries.pending, 1);
  });

  test('delete enquiry', async () => {
    const res = await request(app).delete(`/api/enquiries/${enquiryId}`).set('Cookie', superCookie);
    assert.equal(res.status, 200);
    assert.equal((await request(app).get(`/api/enquiries/${enquiryId}`).set('Cookie', superCookie)).status, 404);
  });
});

describe('volunteers & donations', () => {
  test('volunteer registration and admin management', async () => {
    const res = await request(app).post('/api/volunteers').send({
      fullName: 'Kavya Nair',
      mobile: '+91 91234 56789',
      email: 'kavya@example.com',
      location: 'Kochi, Kerala',
      areasOfInterest: ['Assisting in health and awareness camps', 'Assisting in health and awareness camps'],
      skills: 'Nursing student',
      availability: 'Weekends',
      consent: true,
    });
    assert.equal(res.status, 201, JSON.stringify(res.body));
    const id = res.body.data.volunteerId;
    assert.match(id, /^SWF-VOL-/);
    const list = await request(app).get('/api/volunteers?interest=Assisting%20in%20health%20and%20awareness%20camps').set('Cookie', superCookie);
    assert.equal(list.body.data.length, 1);
    assert.deepEqual(list.body.data[0].areasOfInterest, ['Assisting in health and awareness camps']);
    const upd = await request(app).patch(`/api/volunteers/${id}`).set('Cookie', superCookie).send({ status: 'Approved' });
    assert.equal(upd.body.data.status, 'Approved');
    assert.equal((await request(app).delete(`/api/volunteers/${id}`).set('Cookie', superCookie)).status, 200);
  });

  test('volunteer without interests is rejected', async () => {
    const res = await request(app).post('/api/volunteers').send({ fullName: 'No Interest', mobile: '9999999999', email: 'n@example.com', location: 'Delhi', areasOfInterest: [], availability: 'Weekends', consent: true });
    assert.equal(res.status, 400);
  });

  test('donation enquiry stores interest without any payment', async () => {
    const res = await request(app).post('/api/donations').send({
      donorName: 'Anil Mehta',
      email: 'anil@example.com',
      phone: '9812345678',
      contributionInterest: 'Sponsorship – Support a Senior Citizen',
      programmePreference: 'Medical assistance and medicines',
      consent: true,
    });
    assert.equal(res.status, 201, JSON.stringify(res.body));
    assert.match(res.body.message, /No payment has been collected/);
    const list = await request(app).get('/api/donations').set('Cookie', superCookie);
    assert.equal(list.body.data.length, 1);
    assert.equal(list.body.data[0].status, 'New');
    assert.equal((await request(app).get('/api/donations')).status, 401);
  });
});

describe('donation payments (manual UPI / bank transfer)', () => {
  // Obviously fictitious test values – never real payee details.
  const SETTINGS = {
    upiEnabled: true, upiId: 'swf.test@testbank', payeeName: 'Test Foundation', transactionNote: 'Donation',
    bankTransferEnabled: true, accountHolderName: 'Test Foundation', bankName: 'Test Bank', accountNumber: '000012345678',
    ifscCode: 'TEST0000001', branchName: 'Test Branch', accountType: 'Current', showUpiOnBankTransfer: true,
  };
  const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
  let utrSeq = 100000000000;
  const payment = (over = {}) => ({
    donorName: 'Sunita Rao', mobile: '9876500000', email: 'sunita@example.com', amount: 1000,
    paymentMethod: 'UPI', transactionReference: String(utrSeq++), paymentDate: daysAgo(0), consent: true, ...over,
  });
  let adminCookie;
  let refId;

  before(async () => {
    await Admin.create({ name: 'Plain Admin', email: 'admin@test.local', password: PASSWORD, role: 'admin' });
    adminCookie = await login('admin@test.local');
  });

  test('public settings are empty and submissions are refused until configured', async () => {
    const res = await request(app).get('/api/donation-settings');
    assert.equal(res.status, 200);
    assert.equal(res.body.data.configured, false);
    assert.equal(res.body.data.upi, null);
    assert.equal(res.body.data.bank, null);
    assert.deepEqual(res.body.data.presets, [500, 1000, 5000, 10000]);
    const sub = await request(app).post('/api/donation-payments').send(payment());
    assert.equal(sub.status, 400);
  });

  test('only a superadmin can read or change payment settings', async () => {
    assert.equal((await request(app).get('/api/admin/donation-settings')).status, 401);
    assert.equal((await request(app).put('/api/admin/donation-settings').send(SETTINGS)).status, 401);
    assert.equal((await request(app).put('/api/admin/donation-settings').set('Cookie', editorCookie).send(SETTINGS)).status, 403);
    assert.equal((await request(app).put('/api/admin/donation-settings').set('Cookie', adminCookie).send(SETTINGS)).status, 403);
    assert.equal((await request(app).get('/api/admin/donation-settings').set('Cookie', adminCookie)).status, 403);
  });

  test('settings are validated before saving', async () => {
    const put = (body) => request(app).put('/api/admin/donation-settings').set('Cookie', superCookie).send(body);
    let res = await put({ ...SETTINGS, upiId: 'not-a-upi-id' });
    assert.equal(res.status, 400);
    assert.ok(res.body.error.details.some((d) => d.field === 'upiId'));
    res = await put({ ...SETTINGS, ifscCode: '' });
    assert.equal(res.status, 400);
    assert.ok(res.body.error.details.some((d) => d.field === 'ifscCode'));
    res = await put({ ...SETTINGS, ifscCode: 'BAD123' });
    assert.equal(res.status, 400);
    res = await put({ ...SETTINGS, accountNumber: '12AB' });
    assert.equal(res.status, 400);
    // Disabled methods may be saved incomplete.
    res = await put({ upiEnabled: false, bankTransferEnabled: false });
    assert.equal(res.status, 200, JSON.stringify(res.body));
  });

  test('superadmin saves settings and the public endpoint exposes only donor-facing fields', async () => {
    const res = await request(app).put('/api/admin/donation-settings').set('Cookie', superCookie).send({ ...SETTINGS, ifscCode: 'test0000001', $where: 'x' });
    assert.equal(res.status, 200, JSON.stringify(res.body));
    assert.equal(res.body.data.ifscCode, 'TEST0000001');
    assert.equal(res.body.data.updatedByName, 'Super Admin');
    const pub = (await request(app).get('/api/donation-settings')).body.data;
    assert.equal(pub.configured, true);
    assert.deepEqual(pub.upi, { upiId: 'swf.test@testbank', payeeName: 'Test Foundation', transactionNote: 'Donation' });
    assert.equal(pub.bank.accountNumber, '000012345678');
    assert.equal(pub.bank.upiId, 'swf.test@testbank');
    assert.equal(pub.updatedBy, undefined);
    assert.equal(pub.bank.updatedByName, undefined);
  });

  test('valid UPI donation is saved as Awaiting Verification with a reference ID', async () => {
    const res = await request(app).post('/api/donation-payments').send(payment({ transactionReference: '4123 5678 9012', message: '<b>For medicines</b>' }));
    assert.equal(res.status, 201, JSON.stringify(res.body));
    refId = res.body.data.donationReferenceId;
    assert.match(refId, /^SWF-DNT-\d{4}-\d{5}$/);
    assert.match(res.body.message, /awaiting verification/i);
    const rec = (await request(app).get(`/api/donation-payments/${refId}`).set('Cookie', superCookie)).body.data;
    assert.equal(rec.status, 'Awaiting Verification');
    assert.equal(rec.amount, 1000);
    assert.equal(rec.transactionReference, '412356789012');
    assert.equal(rec.message, 'For medicines');
    assert.equal(rec.paidTo.upiId, 'swf.test@testbank');
    assert.equal(rec.verifiedAt, null);
    assert.equal(rec.ipHash, undefined);
  });

  test('bank transfer donation stores a masked account snapshot', async () => {
    let res = await request(app).post('/api/donation-payments').send(payment({ paymentMethod: 'Bank Transfer', transactionReference: 'N123240012345678', email: '' }));
    assert.equal(res.status, 400, 'email is required');
    res = await request(app).post('/api/donation-payments').send(payment({ paymentMethod: 'Bank Transfer', amount: '2,50,000', transactionReference: 'N123240012345678', city: ' Lucknow ', state: 'Uttar <b>Pradesh</b>' }));
    assert.equal(res.status, 201, JSON.stringify(res.body));
    const rec = (await request(app).get(`/api/donation-payments/${res.body.data.donationReferenceId}`).set('Cookie', superCookie)).body.data;
    assert.equal(rec.amount, 250000);
    assert.equal(rec.paidTo.accountLast4, '5678');
    assert.equal(rec.paidTo.accountNumber, undefined);
    assert.equal(rec.city, 'Lucknow');
    assert.equal(rec.state, 'Uttar Pradesh');
  });

  test('invalid amounts, dates and references are rejected', async () => {
    for (const amount of [0, -500, 10.5, 'abc', '', null, 2000000]) {
      const res = await request(app).post('/api/donation-payments').send(payment({ amount }));
      assert.equal(res.status, 400, `amount ${amount}`);
      assert.ok(res.body.error.details.some((d) => d.field === 'amount'), `amount ${amount}`);
    }
    let res = await request(app).post('/api/donation-payments').send(payment({ amount: 150000 }));
    assert.equal(res.status, 400, 'UPI above limit');
    res = await request(app).post('/api/donation-payments').send(payment({ paymentDate: daysAgo(-5) }));
    assert.equal(res.status, 400, 'future date');
    res = await request(app).post('/api/donation-payments').send(payment({ paymentDate: daysAgo(400) }));
    assert.equal(res.status, 400, 'too old');
    res = await request(app).post('/api/donation-payments').send(payment({ transactionReference: '12' }));
    assert.equal(res.status, 400, 'short UTR');
    res = await request(app).post('/api/donation-payments').send(payment({ paymentMethod: 'Cash' }));
    assert.equal(res.status, 400, 'method');
    res = await request(app).post('/api/donation-payments').send(payment({ consent: false }));
    assert.equal(res.status, 400, 'consent');
    res = await request(app).post('/api/donation-payments').send(payment({ status: 'Verified', transactionReference: '999988887777' }));
    assert.equal(res.status, 201, 'status field is ignored');
    const rec = (await request(app).get(`/api/donation-payments/${res.body.data.donationReferenceId}`).set('Cookie', superCookie)).body.data;
    assert.equal(rec.status, 'Awaiting Verification', 'public users cannot self-verify');
  });

  test('the same UTR cannot be submitted twice', async () => {
    const res = await request(app).post('/api/donation-payments').send(payment({ transactionReference: '412-356-789-012', donorName: 'Someone Else' }));
    assert.equal(res.status, 409);
  });

  test('a disabled payment method is refused', async () => {
    await request(app).put('/api/admin/donation-settings').set('Cookie', superCookie).send({ ...SETTINGS, bankTransferEnabled: false });
    const res = await request(app).post('/api/donation-payments').send(payment({ paymentMethod: 'Bank Transfer' }));
    assert.equal(res.status, 400);
    assert.equal((await request(app).get('/api/donation-settings')).body.data.bank, null);
    await request(app).put('/api/admin/donation-settings').set('Cookie', superCookie).send(SETTINGS);
  });

  test('a malformed stored UPI ID or account is never published (no QR from bad data)', async () => {
    const { DonationSettings } = await import('../models/index.js');
    await DonationSettings.updateOne({ key: 'default' }, { $set: { upiId: 'broken id', accountNumber: '12AB' } });
    const pub = (await request(app).get('/api/donation-settings')).body.data;
    assert.equal(pub.upi, null);
    assert.equal(pub.bank, null);
    assert.equal(pub.configured, false);
    await request(app).put('/api/admin/donation-settings').set('Cookie', superCookie).send(SETTINGS);
  });

  test('only the enabled method is published (UPI only / bank only)', async () => {
    const put = (body) => request(app).put('/api/admin/donation-settings').set('Cookie', superCookie).send({ ...SETTINGS, ...body });
    await put({ bankTransferEnabled: false });
    let pub = (await request(app).get('/api/donation-settings')).body.data;
    assert.ok(pub.upi && !pub.bank);
    await put({ upiEnabled: false });
    pub = (await request(app).get('/api/donation-settings')).body.data;
    assert.ok(!pub.upi && pub.bank);
    assert.equal(pub.bank.upiId, '', 'disabled UPI ID is not shown with bank details');
    assert.equal((await request(app).post('/api/donation-payments').send(payment({ paymentMethod: 'UPI' }))).status, 400);
    await put({});
  });

  test('honeypot submissions are not stored', async () => {
    const before = (await request(app).get('/api/donation-payments').set('Cookie', superCookie)).body.meta.total;
    const res = await request(app).post('/api/donation-payments').send(payment({ website: 'spam' }));
    assert.equal(res.status, 201);
    const after = (await request(app).get('/api/donation-payments').set('Cookie', superCookie)).body.meta.total;
    assert.equal(after, before);
  });

  test('records are restricted to staff', async () => {
    assert.equal((await request(app).get('/api/donation-payments')).status, 401);
    assert.equal((await request(app).get('/api/donation-payments').set('Cookie', editorCookie)).status, 403);
    assert.equal((await request(app).patch(`/api/donation-payments/${refId}`).set('Cookie', editorCookie).send({ status: 'Verified' })).status, 403);
    assert.equal((await request(app).patch(`/api/donation-payments/${refId}`).send({ status: 'Verified' })).status, 401);
  });

  test('admin verifies and rejects – every change recorded with admin and time', async () => {
    let res = await request(app).patch(`/api/donation-payments/${refId}`).set('Cookie', adminCookie).send({ status: 'Verified', note: 'Matched in bank statement' });
    assert.equal(res.status, 200, JSON.stringify(res.body));
    assert.equal(res.body.data.status, 'Verified');
    assert.equal(res.body.data.verifiedByName, 'Plain Admin');
    assert.ok(res.body.data.verifiedAt);
    assert.equal(res.body.data.notes[0].text, 'Matched in bank statement');
    res = await request(app).patch(`/api/donation-payments/${refId}`).set('Cookie', superCookie).send({ status: 'Rejected' });
    assert.equal(res.body.data.status, 'Rejected');
    assert.equal(res.body.data.verifiedAt, null);
    const h = res.body.data.statusHistory;
    assert.equal(h.length, 2);
    assert.deepEqual([h[0].from, h[0].to, h[0].byName], ['Awaiting Verification', 'Verified', 'Plain Admin']);
    assert.deepEqual([h[1].from, h[1].to, h[1].byName], ['Verified', 'Rejected', 'Super Admin']);
    assert.ok(h[1].at);
    res = await request(app).patch(`/api/donation-payments/${refId}`).set('Cookie', superCookie).send({ status: 'Paid' });
    assert.equal(res.status, 400);
  });

  test('search, filters and CSV export', async () => {
    const get = (query) => request(app).get('/api/donation-payments').query(query).set('Cookie', superCookie);
    assert.equal((await get({ paymentMethod: 'Bank Transfer' })).body.data.length, 1);
    assert.equal((await get({ status: 'Rejected' })).body.data[0].donationReferenceId, refId);
    assert.equal((await get({ search: '412356789012' })).body.data.length, 1);
    assert.equal((await get({ search: refId })).body.data.length, 1);
    assert.equal((await get({ from: daysAgo(-1) })).body.data.length, 0);
    const csv = await request(app).get('/api/donation-payments/export').query({ status: 'Rejected' }).set('Cookie', superCookie);
    assert.equal(csv.status, 200);
    assert.match(csv.headers['content-type'], /text\/csv/);
    assert.match(csv.text, new RegExp(refId));
    assert.match(csv.text, /UTR \/ Reference/);
  });

  test('donation records cannot be deleted', async () => {
    const res = await request(app).delete(`/api/donation-payments/${refId}`).set('Cookie', superCookie);
    assert.equal(res.status, 404);
  });

  test('dashboard reports payments awaiting verification', async () => {
    const res = await request(app).get('/api/admin/dashboard').set('Cookie', superCookie);
    assert.ok(res.body.data.payments.awaiting >= 2);
    assert.equal(res.body.data.payments.verified, 0);
  });
});

describe('authentication', () => {
  test('wrong password is rejected with generic message', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'super@test.local', password: 'wrong' });
    assert.equal(res.status, 401);
    assert.equal(res.body.error.message, 'Invalid email or password.');
  });

  test('cookie is httpOnly + SameSite=Strict, password never returned', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'super@test.local', password: PASSWORD });
    const cookie = res.headers['set-cookie'][0];
    assert.match(cookie, /HttpOnly/);
    assert.match(cookie, /SameSite=Strict/);
    assert.equal(res.body.data.admin.password, undefined);
  });

  test('session probe returns 200 with null when signed out, admin when signed in', async () => {
    const anon = await request(app).get('/api/auth/session');
    assert.equal(anon.status, 200);
    assert.equal(anon.body.data.admin, null);
    const authed = await request(app).get('/api/auth/session').set('Cookie', superCookie);
    assert.equal(authed.body.data.admin.email, 'super@test.local');
  });

  test('tampered token is rejected', async () => {
    const res = await request(app).get('/api/auth/me').set('Authorization', 'Bearer abc.def.ghi');
    assert.equal(res.status, 401);
  });

  test('account locks after 5 failed attempts', async () => {
    await Admin.create({ name: 'Lock Test', email: 'lock@test.local', password: PASSWORD, role: 'admin' });
    for (let i = 0; i < 5; i++) await request(app).post('/api/auth/login').send({ email: 'lock@test.local', password: 'bad' });
    const res = await request(app).post('/api/auth/login').send({ email: 'lock@test.local', password: PASSWORD });
    assert.equal(res.status, 423);
  });

  test('logout invalidates the token server-side', async () => {
    const cookie = await login('super@test.local');
    assert.equal((await request(app).get('/api/auth/me').set('Cookie', cookie)).status, 200);
    await request(app).post('/api/auth/logout').set('Cookie', cookie);
    assert.equal((await request(app).get('/api/auth/me').set('Cookie', cookie)).status, 401);
    superCookie = await login('super@test.local');
  });
});

describe('content management', () => {
  test('editor can create, update and delete FAQs', async () => {
    const created = await request(app).post('/api/faqs').set('Cookie', editorCookie).send({ question: 'Is this a test question?', answer: 'Yes, it is a test.', order: 9 });
    assert.equal(created.status, 201);
    const id = created.body.data._id;
    const updated = await request(app).patch(`/api/faqs/${id}`).set('Cookie', editorCookie).send({ isActive: false });
    assert.equal(updated.body.data.isActive, false);
    const pub = await request(app).get('/api/faqs');
    assert.ok(!pub.body.data.some((f) => f._id === id));
    assert.equal((await request(app).delete(`/api/faqs/${id}`).set('Cookie', editorCookie)).status, 200);
  });

  test('anonymous users cannot modify content', async () => {
    assert.equal((await request(app).post('/api/faqs').send({ question: 'x?????', answer: 'yyyyyy' })).status, 401);
    assert.equal((await request(app).put('/api/content/contact').send({})).status, 401);
    assert.equal((await request(app).patch('/api/services/palliative-care').send({ title: 'Hacked' })).status, 401);
  });

  test('service update and inactive services hidden publicly', async () => {
    const res = await request(app).patch('/api/services/mobility-aids').set('Cookie', editorCookie).send({ isActive: false });
    assert.equal(res.status, 200);
    assert.equal((await request(app).get('/api/services/mobility-aids')).status, 404);
    const all = await request(app).get('/api/services?includeInactive=true').set('Cookie', editorCookie);
    assert.equal(all.body.data.length, 19);
    await request(app).patch('/api/services/mobility-aids').set('Cookie', editorCookie).send({ isActive: true });
  });

  test('hiding/publishing a service or FAQ (partial update) keeps every other field', async () => {
    const before = (await request(app).get('/api/services/physiocare')).body.data;
    let res = await request(app).patch('/api/services/physiocare').set('Cookie', editorCookie).send({ isActive: false });
    assert.equal(res.status, 200);
    assert.deepEqual([res.body.data.activities, res.body.data.icon, res.body.data.order, res.body.data.summary], [before.activities, before.icon, before.order, before.summary]);
    res = await request(app).patch('/api/services/physiocare').set('Cookie', editorCookie).send({ isActive: true });
    assert.deepEqual(res.body.data.activities, before.activities);
    const faq = (await request(app).post('/api/faqs').set('Cookie', editorCookie).send({ question: 'Is the order kept?', answer: 'It should be kept.', order: 7 })).body.data;
    res = await request(app).patch(`/api/faqs/${faq._id}`).set('Cookie', editorCookie).send({ isActive: false });
    assert.equal(res.body.data.order, 7);
    await request(app).delete(`/api/faqs/${faq._id}`).set('Cookie', editorCookie);
  });

  test('service detail-page content can be edited, is validated, and can be removed', async () => {
    const url = '/api/services/palliative-care';
    const details = { heading: 'Comfort and Dignity', intro: ['First paragraph.', 'Second paragraph.'], initiatives: [{ title: 'Home visits', text: 'Regular visits.', icon: 'home' }], help: ['Volunteer with us.'], closingTitle: 'Thank you', closingText: '', tagline: '' };
    let res = await request(app).patch(url).set('Cookie', editorCookie).send({ details });
    assert.equal(res.status, 200, JSON.stringify(res.body));
    assert.equal((await request(app).get(url)).body.data.details.initiatives[0].icon, 'home');
    for (const bad of [{ ...details, initiatives: [{ title: '', text: 'x' }] }, { ...details, initiatives: [{ title: 'Ok', icon: 'Bad Icon!' }] }, { ...details, help: Array(13).fill('Too many ways.') }]) {
      assert.equal((await request(app).patch(url).set('Cookie', editorCookie).send({ details: bad })).status, 400);
    }
    res = await request(app).patch(url).set('Cookie', editorCookie).send({ details: { ...details, heading: '<script>x</script>Plain' } });
    assert.equal(res.body.data.details.heading, 'xPlain', 'tags stripped');
    res = await request(app).patch(url).set('Cookie', editorCookie).send({ details: null });
    assert.equal(res.status, 200);
    assert.equal((await request(app).get(url)).body.data.details, null);
    await Service.updateOne({ slug: 'palliative-care' }, { $unset: { details: 1 } });
  });

  test('Mental Health is removed everywhere, even if a published record is still stored', async () => {
    const MH = 'mental-health-and-emotional-well-being';
    assert.equal(await Service.countDocuments({ slug: MH }), 0, 'Mental Health must not be seeded');
    // As on a database seeded/published before the removal.
    const stale = await Service.create({ slug: MH, category: 'healthcare', order: 3, title: 'Mental Health and Emotional Well-Being', summary: 'Promoting mental and emotional wellness through:', icon: 'brain', isActive: true });
    try {
      assert.ok(!(await request(app).get('/api/services')).body.data.some((x) => x.slug === MH));
      assert.ok(!(await request(app).get('/api/services?category=healthcare')).body.data.some((x) => x.slug === MH));
      const all = await request(app).get('/api/services?includeInactive=true').set('Cookie', editorCookie);
      assert.ok(!all.body.data.some((x) => x.slug === MH), 'listed in admin');
      assert.equal((await request(app).get(`/api/services/${MH}`)).status, 404);
      assert.equal((await request(app).get(`/api/services/${stale._id}`)).status, 404);
      assert.equal((await request(app).get(`/api/services/${stale._id}?includeInactive=true`).set('Cookie', editorCookie)).status, 404);
      assert.equal((await request(app).patch(`/api/services/${stale._id}`).set('Cookie', editorCookie).send({ isActive: true })).status, 404);
      assert.equal((await request(app).delete(`/api/services/${MH}`).set('Cookie', editorCookie)).status, 404);
      const body = { slug: MH, category: 'healthcare', title: 'Mental Health', summary: 'Re-created service' };
      await Service.deleteOne({ _id: stale._id });
      assert.equal((await request(app).post('/api/services').set('Cookie', editorCookie).send(body)).status, 400);
      assert.equal((await request(app).patch('/api/services/mobility-aids').set('Cookie', editorCookie).send({ slug: MH })).status, 400);
      assert.equal(await Service.countDocuments({ slug: MH }), 0);
    } finally {
      await Service.deleteOne({ slug: MH });
    }
  });

  test('contact content validates URLs and map embed domain', async () => {
    const bad = await request(app).put('/api/content/contact').set('Cookie', editorCookie).send({
      organisationName: 'Shuleen Welfare Foundation', website: 'javascript:alert(1)', mapEmbedUrl: 'https://evil.example/maps/embed',
    });
    assert.equal(bad.status, 400);
    const good = await request(app).put('/api/content/contact').set('Cookie', editorCookie).send({
      organisationName: 'Shuleen Welfare Foundation', address: 'Test address', phone: '+91 00000 00000', email: 'info@example.org',
      website: 'https://example.org', mapEmbedUrl: 'https://www.google.com/maps/embed?pb=test', workingHours: 'Mon–Sat',
    });
    assert.equal(good.status, 200, JSON.stringify(good.body));
    const pub = await request(app).get('/api/content');
    assert.equal(pub.body.data.contact.address, 'Test address');
  });

  test('only superadmin can manage administrators', async () => {
    assert.equal((await request(app).get('/api/admin/users').set('Cookie', editorCookie)).status, 403);
    const res = await request(app).post('/api/admin/users').set('Cookie', superCookie).send({ name: 'New Admin', email: 'new@test.local', password: 'weak', role: 'admin' });
    assert.equal(res.status, 400);
    const ok = await request(app).post('/api/admin/users').set('Cookie', superCookie).send({ name: 'New Admin', email: 'new@test.local', password: 'StrongPass123', role: 'admin' });
    assert.equal(ok.status, 201);
  });

  test('change password signs out other sessions', async () => {
    const other = await login('editor@test.local');
    const res = await request(app).post('/api/auth/change-password').set('Cookie', editorCookie).send({ currentPassword: PASSWORD, newPassword: 'AnotherPass456' });
    assert.equal(res.status, 200);
    assert.equal((await request(app).get('/api/auth/me').set('Cookie', other)).status, 401);
  });
});

describe('website images (Google Drive URLs only)', () => {
  const ID = '1AbCdEfGhIjKlMnOpQrStUvWxYz_test-01';
  const ID2 = '1AbCdEfGhIjKlMnOpQrStUvWxYz_test-02';
  let created;
  let editorCookie; // the shared editor session is signed out by the change-password test above
  let adminCookie;

  before(async () => {
    await SiteImage.syncIndexes();
    await SiteImage.insertMany(siteImages);
    await Admin.create({ name: 'Image Editor', email: 'images@test.local', password: PASSWORD, role: 'editor' });
    await Admin.create({ name: 'Image Admin', email: 'images-admin@test.local', password: PASSWORD, role: 'admin' });
    editorCookie = await login('images@test.local');
    adminCookie = await login('images-admin@test.local');
  });

  test('seed data stores only Drive thumbnail URLs; placements are valid and unique', async () => {
    const { IMAGE_SECTIONS } = await import('../config/constants.js');
    for (const img of siteImages) {
      assert.equal(img.url, `https://drive.google.com/thumbnail?id=${img.driveFileId}&sz=w1600`);
      if (img.page && img.page !== 'service') assert.ok(IMAGE_SECTIONS.some((s) => s.page === img.page && s.section === img.section), `${img.page}/${img.section}`);
      if (img.page === 'service') assert.ok(services.some((s) => s.slug === img.section && s.isActive), img.section);
    }
    const placed = siteImages.filter((i) => i.section && i.isActive).map((i) => `${i.page}/${i.section}`);
    assert.equal(new Set(placed).size, placed.length);
    assert.equal(new Set(siteImages.map((i) => i.driveFileId)).size, siteImages.length);
    const stored = await SiteImage.findOne().lean();
    assert.equal(Object.keys(stored).some((k) => /data|base64|binary|buffer/i.test(k)), false);
  });

  test('public list returns only published, placed images without admin fields', async () => {
    const res = await request(app).get('/api/images');
    assert.equal(res.status, 200);
    const expected = siteImages.filter((i) => i.isActive && i.section).length;
    assert.equal(res.body.data.length, expected);
    assert.ok(res.body.data.every((i) => i.page && i.section && i.url && i.alt && i.updatedBy === undefined && i.isActive === undefined && i.driveFileId === undefined));
    assert.ok(Array.isArray(res.body.meta.sections) && Array.isArray(res.body.meta.pages));
  });

  test('anonymous users cannot add images', async () => {
    assert.equal((await request(app).post('/api/images').send({ url: ID, title: 'x', alt: 'xxxxx' })).status, 401);
  });

  test('a Drive share link is normalised; file ID extracted; only URL + metadata stored', async () => {
    const res = await request(app).post('/api/images').set('Cookie', editorCookie)
      .send({ url: `https://drive.google.com/file/d/${ID}/view?usp=sharing`, title: 'Test image', alt: 'A test photograph', page: 'healthcare', section: 'telehealth', isActive: false });
    assert.equal(res.status, 201, JSON.stringify(res.body));
    assert.equal(res.body.data.url, `https://drive.google.com/thumbnail?id=${ID}&sz=w1600`);
    assert.equal(res.body.data.driveFileId, ID);
    created = res.body.data;
    const stored = await SiteImage.findById(created._id).lean();
    assert.deepEqual(Object.keys(stored).sort(), ['__v', '_id', 'align', 'alt', 'createdAt', 'description', 'driveFileId', 'fileName', 'fileSize', 'fit', 'folder', 'isActive', 'maxWidth', 'mimeType', 'mobileUrl', 'order', 'page', 'position', 'ratio', 'section', 'source', 'title', 'updatedAt', 'updatedBy', 'url', 'width', 'height'].sort());
    assert.equal(stored.source, 'drive');
  });

  test('other Drive link formats resolve to the same file (duplicate rejected)', async () => {
    for (const url of [ID, `https://drive.google.com/open?id=${ID}`, `https://drive.google.com/uc?export=view&id=${ID}`, `https://lh3.googleusercontent.com/d/${ID}=w800`]) {
      const res = await request(app).post('/api/images').set('Cookie', editorCookie).send({ url, title: 'Again', alt: 'Same file again' });
      assert.equal(res.status, 409, url);
    }
    assert.equal(await SiteImage.countDocuments({ driveFileId: ID }), 1);
  });

  test('non-Drive, insecure and malformed sources are rejected', async () => {
    for (const url of ['https://example.com/a.jpg', 'http://drive.google.com/file/d/short/view', 'javascript:alert(1)', 'not a url', '']) {
      const res = await request(app).post('/api/images').set('Cookie', editorCookie).send({ url, title: 'Bad', alt: 'Bad image url' });
      assert.equal(res.status, 400, url);
    }
  });

  test('page and section must match a real position', async () => {
    const post = (body) => request(app).post('/api/images').set('Cookie', editorCookie).send({ url: ID2, title: 'Placement', alt: 'Placement test', ...body });
    assert.equal((await post({ page: 'healthcare', section: 'mental-health' })).status, 400);
    assert.equal((await post({ page: 'healthcare' })).status, 400);
    assert.equal((await post({ page: 'nope', section: 'hero' })).status, 400);
    assert.equal((await post({ page: 'service', section: 'does-not-exist' })).status, 400);
  });

  test('a section can only have one published image', async () => {
    const res = await request(app).patch(`/api/images/${created._id}`).set('Cookie', editorCookie).send({ page: 'home', section: 'hero', isActive: true });
    assert.equal(res.status, 409);
    assert.ok(res.body.error.details.some((d) => d.field === 'section'));
  });

  test('publish, re-place and unpublish change what the public API returns', async () => {
    let res = await request(app).patch(`/api/images/${created._id}`).set('Cookie', editorCookie).send({ isActive: true, alt: 'Updated alt text' });
    assert.equal(res.status, 200);
    let pub = await request(app).get('/api/images');
    assert.equal(pub.body.data.find((i) => i.page === 'healthcare' && i.section === 'telehealth')?.alt, 'Updated alt text');
    res = await request(app).patch(`/api/images/${created._id}`).set('Cookie', editorCookie).send({ page: 'service', section: 'telehealth-services' });
    assert.equal(res.status, 200);
    pub = await request(app).get('/api/images');
    assert.ok(pub.body.data.some((i) => i.page === 'service' && i.section === 'telehealth-services'));
    assert.equal(pub.body.data.some((i) => i.section === 'telehealth'), false);
    await request(app).patch(`/api/images/${created._id}`).set('Cookie', editorCookie).send({ isActive: false });
    pub = await request(app).get('/api/images');
    assert.equal(pub.body.data.some((i) => i.section === 'telehealth-services'), false);
    const all = await request(app).get('/api/images?includeInactive=true').set('Cookie', editorCookie);
    assert.equal(all.body.data.length, siteImages.length + 1);
  });

  test('every seeded image is fully configured: URL, title, alt, pixel size, display order, display settings', async () => {
    const { IMAGE_SECTIONS, imageSlotOrder } = await import('../config/constants.js');
    for (const img of siteImages) {
      assert.ok(img.title && img.alt.length >= 5, img.driveFileId);
      assert.ok(img.width > 0 && img.height > 0, `${img.title}: pixel size`);
      assert.equal(img.order, img.page ? imageSlotOrder(img.page, img.section) : 0, img.title);
      assert.deepEqual([img.fit, img.align, img.maxWidth, img.ratio, img.mobileUrl], ['cover', 'center', null, null, null]);
    }
    // Every photo position on the five main pages that has a photo is in display order.
    assert.deepEqual(IMAGE_SECTIONS.filter((s) => s.page === 'home').map((s) => imageSlotOrder('home', s.section)), [1, 2]);
    const pub = (await request(app).get('/api/images')).body.data;
    const hero = pub.find((i) => i.page === 'home' && i.section === 'hero');
    assert.deepEqual([hero.width, hero.height, hero.order], [1600, 2133, 1]);
  });

  test('display settings (fit, alignment, max width, frame ratio, mobile image) are editable and validated', async () => {
    const res = await request(app).patch(`/api/images/${created._id}`).set('Cookie', editorCookie)
      .send({ fit: 'contain', align: 'end', maxWidth: '640', ratio: '16 / 9', mobileUrl: `https://drive.google.com/file/d/${ID2}/view` });
    assert.equal(res.status, 200, JSON.stringify(res.body));
    assert.deepEqual([res.body.data.fit, res.body.data.align, res.body.data.maxWidth, res.body.data.ratio, res.body.data.mobileUrl],
      ['contain', 'end', 640, '16 / 9', `https://drive.google.com/thumbnail?id=${ID2}&sz=w800`]);
    // Blank values return the position to its designed default.
    const reset = await request(app).patch(`/api/images/${created._id}`).set('Cookie', editorCookie).send({ maxWidth: '', ratio: '', mobileUrl: '' });
    assert.deepEqual([reset.body.data.maxWidth, reset.body.data.ratio, reset.body.data.mobileUrl], [null, null, null]);
    for (const bad of [{ fit: 'stretch' }, { align: 'top' }, { maxWidth: 50 }, { maxWidth: 5000 }, { ratio: 'wide' }, { mobileUrl: 'https://example.com/a.jpg' }, { mobileUrl: 'javascript:alert(1)' }]) {
      assert.equal((await request(app).patch(`/api/images/${created._id}`).set('Cookie', editorCookie).send(bad)).status, 400, JSON.stringify(bad));
    }
  });

  test('changing the Drive file clears the stored pixel size (no stale dimensions)', async () => {
    await SiteImage.updateOne({ _id: created._id }, { $set: { width: 1600, height: 1200 } });
    let res = await request(app).patch(`/api/images/${created._id}`).set('Cookie', editorCookie).send({ title: 'Renamed only' });
    assert.equal(res.body.data.width, 1600, 'unchanged file keeps its size');
    res = await request(app).patch(`/api/images/${created._id}`).set('Cookie', editorCookie).send({ url: ID2 });
    assert.equal(res.status, 200, JSON.stringify(res.body));
    assert.deepEqual([res.body.data.width, res.body.data.height], [null, null]);
  });

  test('editors cannot delete image records; administrators can', async () => {
    assert.equal((await request(app).delete(`/api/images/${created._id}`).set('Cookie', editorCookie)).status, 403);
    assert.equal((await request(app).delete(`/api/images/${created._id}`).set('Cookie', adminCookie)).status, 200);
    assert.equal((await request(app).delete(`/api/images/${created._id}`).set('Cookie', adminCookie)).status, 404);
  });
});

describe('page builder & media library', () => {
  // Smallest valid PNG (1×1 pixel).
  const PNG = Buffer.from('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c6360000002000154a24f5d0000000049454e44ae426082', 'hex');
  let editor, admin, mediaId, mediaUrl, sectionId;

  before(async () => {
    await Admin.create({ name: 'Page Editor', email: 'pages@test.local', password: PASSWORD, role: 'editor' });
    await Admin.create({ name: 'Page Admin', email: 'pages-admin@test.local', password: PASSWORD, role: 'admin' });
    editor = await login('pages@test.local');
    admin = await login('pages-admin@test.local');
  });
  after(() => nodeFs.rmSync(process.env.UPLOAD_DIR, { recursive: true, force: true }));

  const pub = async (page) => (await request(app).get(`/api/pages/${page}`)).body.data.entries;
  const section = (over = {}) => ({ layout: 'image-text', title: 'Our community days', description: 'Monthly gatherings for senior citizens.\n\nEveryone is welcome.', ...over });

  test('an untouched page returns its built-in sections in default order', async () => {
    const entries = await pub('home');
    assert.deepEqual(entries.map((e) => e.key), ['hero', 'intro', 'purpose', 'focus', 'services', 'why', 'vision', 'join']);
    assert.equal((await request(app).get('/api/pages/unknown')).status, 404);
  });

  test('page builder APIs require a signed-in content role', async () => {
    assert.equal((await request(app).get('/api/cms/pages')).status, 401);
    assert.equal((await request(app).post('/api/cms/sections').send({ page: 'services', content: section() })).status, 401);
    assert.equal((await request(app).post('/api/cms/media/upload').set('Content-Type', 'image/png').send(PNG)).status, 401);
  });

  test('upload: real PNG accepted, stored on disk and served; only metadata in MongoDB', async () => {
    const res = await request(app).post('/api/cms/media/upload?folder=Events&alt=A%20test%20image').set('Cookie', editor)
      .set('Content-Type', 'image/png').set('X-File-Name', encodeURIComponent('community-day.png')).send(PNG);
    assert.equal(res.status, 201, JSON.stringify(res.body));
    mediaId = res.body.data._id; mediaUrl = res.body.data.url;
    assert.match(mediaUrl, /^\/api\/uploads\/[a-f0-9]{32}\.png$/);
    assert.equal(res.body.data.title, 'community day');
    assert.equal(res.body.data.folder, 'Events');
    assert.equal(res.body.data.fileSize, PNG.length);
    const file = await request(app).get(mediaUrl);
    assert.equal(file.status, 200);
    assert.match(file.headers['content-type'], /image\/png/);
    assert.equal(file.headers['x-content-type-options'], 'nosniff');
    const doc = await SiteImage.findById(mediaId).lean();
    assert.equal(Object.values(doc).some((v) => Buffer.isBuffer(v) || (typeof v === 'string' && v.length > 600)), false);
  });

  test('upload: wrong bytes, unsupported types and oversized files are rejected', async () => {
    const fake = await request(app).post('/api/cms/media/upload').set('Cookie', editor).set('Content-Type', 'image/png').send(Buffer.from('<svg onload=alert(1)>'));
    assert.equal(fake.status, 400);
    const svg = await request(app).post('/api/cms/media/upload').set('Cookie', editor).set('Content-Type', 'image/svg+xml').send(Buffer.from('<svg/>'));
    assert.equal(svg.status, 400);
    const big = await request(app).post('/api/cms/media/upload').set('Cookie', editor).set('Content-Type', 'image/png').send(Buffer.concat([PNG, Buffer.alloc(5 * 1024 * 1024)]));
    assert.equal(big.status, 413);
    assert.match(big.body.error.message, /5 MB/);
  });

  test('section validation blocks unsafe links, bad colours and empty sections', async () => {
    const post = (content) => request(app).post('/api/cms/sections').set('Cookie', editor).send({ page: 'services', content });
    assert.equal((await post(section({ buttons: [{ text: 'Go', url: 'javascript:alert(1)' }] }))).status, 400);
    assert.equal((await post(section({ backgroundColor: 'red' }))).status, 400);
    assert.equal((await post({ layout: 'video', title: 'Film' })).status, 400);
    assert.equal((await post({ layout: 'cards' })).status, 400);
    assert.equal((await post(section({ images: ['0123456789abcdef01234567'] }))).status, 400);
    assert.equal((await request(app).post('/api/cms/sections').set('Cookie', editor).send({ page: 'blog', content: section() })).status, 400);
  });

  test('a new section is a draft: hidden publicly, visible in preview', async () => {
    const res = await request(app).post('/api/cms/sections').set('Cookie', editor)
      .send({ page: 'services', content: section({ images: [mediaId], buttons: [{ text: 'Volunteer', url: '/get-involved#volunteer-form' }], backgroundColor: '#163528', textColor: '#faf7f0' }) });
    assert.equal(res.status, 201, JSON.stringify(res.body));
    sectionId = res.body.data.id;
    assert.equal((await pub('services')).some((e) => e.kind === 'section'), false);
    const preview = await request(app).get('/api/cms/pages/services/preview').set('Cookie', editor);
    const s = preview.body.data.entries.find((e) => e.id === sectionId);
    assert.equal(s.content.title, 'Our community days');
    assert.equal(s.content.images[0].url, mediaUrl);
    const state = await request(app).get('/api/cms/pages/services').set('Cookie', editor);
    assert.equal(state.body.data.hasDraftChanges, true);
    assert.equal(state.body.data.sections[0].status, 'unpublished');
  });

  test('publishing makes the section live with resolved image URL', async () => {
    assert.equal((await request(app).post('/api/cms/pages/services/publish').set('Cookie', editor)).status, 200);
    const s = (await pub('services')).find((e) => e.id === sectionId);
    assert.ok(s, 'section not public');
    assert.equal(s.content.images[0].url, mediaUrl);
    assert.equal(s.content.images[0].alt, 'A test image');
    assert.equal(s.content.buttons[0].url, '/get-involved#volunteer-form');
    assert.equal((await request(app).get('/api/cms/pages/services').set('Cookie', editor)).body.data.hasDraftChanges, false);
  });

  test('editing a live section changes only the draft until the next publish', async () => {
    const res = await request(app).patch(`/api/cms/sections/${sectionId}`).set('Cookie', editor).send({ content: section({ title: 'Community days 2027', images: [mediaId] }) });
    assert.equal(res.status, 200);
    assert.equal((await pub('services')).find((e) => e.id === sectionId).content.title, 'Our community days');
    await request(app).post('/api/cms/pages/services/publish').set('Cookie', editor);
    assert.equal((await pub('services')).find((e) => e.id === sectionId).content.title, 'Community days 2027');
  });

  test('layout: reorder and hide sections (draft first); the banner stays pinned first', async () => {
    const entries = [
      { kind: 'section', section: sectionId }, { kind: 'builtin', key: 'categories' }, { kind: 'builtin', key: 'cta', visible: false },
      { kind: 'builtin', key: 'banner', visible: false }, { kind: 'section', section: '0123456789abcdef01234567' },
    ];
    const res = await request(app).put('/api/cms/pages/services/layout').set('Cookie', editor).send({ entries });
    assert.equal(res.status, 200);
    assert.deepEqual(res.body.data.entries.slice(0, 3).map((e) => e.key || 'section'), ['banner', 'section', 'categories']);
    assert.equal(res.body.data.entries.find((e) => e.key === 'banner').visible, true);
    assert.equal(res.body.data.entries.length, 4, 'unknown section dropped');
    assert.ok((await pub('services')).some((e) => e.key === 'cta'), 'draft leaked to public');
    await request(app).post('/api/cms/pages/services/publish').set('Cookie', editor);
    const live = await pub('services');
    assert.deepEqual(live.slice(0, 3).map((e) => e.key || e.id), ['banner', sectionId, 'categories']);
    assert.equal(live.some((e) => e.key === 'cta'), false);
  });

  test('saving a layout that omits an existing section keeps that section (appended)', async () => {
    const extra = await request(app).post('/api/cms/sections').set('Cookie', editor).send({ page: 'services', content: section({ title: 'Kept section' }) });
    const res = await request(app).put('/api/cms/pages/services/layout').set('Cookie', editor).send({ entries: [{ kind: 'builtin', key: 'categories' }] });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.entries.at(-1).section, extra.body.data.id);
    assert.equal((await request(app).delete(`/api/cms/sections/${extra.body.data.id}`).set('Cookie', admin)).status, 200);
  });

  test('adding several sections keeps all of them (none dropped from the layout)', async () => {
    const ids = [];
    for (const title of ['First of two', 'Second of two']) {
      const r = await request(app).post('/api/cms/sections').set('Cookie', editor).send({ page: 'services', content: section({ title }) });
      ids.push(r.body.data.id);
    }
    const state = await request(app).get('/api/cms/pages/services').set('Cookie', editor);
    assert.deepEqual(state.body.data.entries.filter((e) => e.kind === 'section').map((e) => e.section).slice(-2), ids);
    await request(app).post('/api/cms/pages/services/publish').set('Cookie', editor);
    assert.deepEqual((await pub('services')).filter((e) => e.kind === 'section').map((e) => e.id).slice(-2), ids);
    for (const id of ids) await request(app).delete(`/api/cms/sections/${id}`).set('Cookie', admin);
  });

  test('replacing an uploaded file keeps the same media id', async () => {
    const res = await request(app).put(`/api/cms/media/${mediaId}/file`).set('Cookie', editor).set('Content-Type', 'image/png').send(PNG);
    assert.equal(res.status, 200);
    assert.notEqual(res.body.data.url, mediaUrl);
    assert.equal((await request(app).get(mediaUrl)).status, 404, 'old file removed');
    mediaUrl = res.body.data.url;
    assert.equal((await pub('services')).find((e) => e.id === sectionId).content.images[0].url, mediaUrl);
  });

  test('images used by a section cannot be deleted; editors cannot delete sections', async () => {
    const del = await request(app).delete(`/api/images/${mediaId}`).set('Cookie', admin);
    assert.equal(del.status, 409);
    assert.match(del.body.error.message, /used in 1 place on the website/);
    assert.equal((await request(app).delete(`/api/cms/sections/${sectionId}`).set('Cookie', editor)).status, 403);
    assert.equal((await request(app).delete(`/api/cms/sections/${sectionId}`).set('Cookie', admin)).status, 200);
    assert.equal((await pub('services')).some((e) => e.kind === 'section'), false, 'deleted section still live');
    assert.equal((await request(app).delete(`/api/images/${mediaId}`).set('Cookie', admin)).status, 200);
    assert.equal((await request(app).get(mediaUrl)).status, 404, 'file not removed');
    assert.equal(await PageSection.countDocuments(), 0);
    assert.ok(await PageLayout.findOne({ page: 'services' }));
  });

  test('Home, About, Get Involved and Contact cannot be managed through the admin APIs', async () => {
    // A custom section stored on a locked page before the restriction (content is kept and stays live).
    const legacy = await PageSection.create({ page: 'about', draft: section({ title: 'Legacy about section' }), published: section({ title: 'Legacy about section' }) });
    await PageLayout.updateOne({ page: 'about' }, { $set: { page: 'about', published: [{ kind: 'section', section: legacy._id, visible: true }], draft: [{ kind: 'section', section: legacy._id, visible: true }] } }, { upsert: true });
    const pages = (await request(app).get('/api/cms/pages').set('Cookie', admin)).body.data.map((p) => p.key);
    assert.deepEqual(pages, ['services']);
    const meta = (await request(app).get('/api/admin/meta').set('Cookie', admin)).body.data;
    assert.deepEqual(meta.cmsPages.map((p) => p.key), ['services']);
    assert.deepEqual(Object.keys(meta.builtinSections), ['services']);
    for (const page of ['home', 'about', 'get-involved', 'contact']) {
      for (const cookie of [editor, admin]) {
        assert.equal((await request(app).get(`/api/cms/pages/${page}`).set('Cookie', cookie)).status, 403, page);
        assert.equal((await request(app).get(`/api/cms/pages/${page}/preview`).set('Cookie', cookie)).status, 403, page);
        assert.equal((await request(app).put(`/api/cms/pages/${page}/layout`).set('Cookie', cookie).send({ entries: [] })).status, 403, page);
        assert.equal((await request(app).post(`/api/cms/pages/${page}/publish`).set('Cookie', cookie)).status, 403, page);
        assert.equal((await request(app).patch(`/api/cms/pages/${page}/builtins/banner`).set('Cookie', cookie).send({ fields: { title: 'Hacked' } })).status, 403, page);
        assert.equal((await request(app).post('/api/cms/sections').set('Cookie', cookie).send({ page, content: section() })).status, 400, page);
      }
      // Public pages are still served.
      assert.equal((await request(app).get(`/api/pages/${page}`)).status, 200, page);
    }
    assert.equal((await request(app).patch(`/api/cms/sections/${legacy._id}`).set('Cookie', editor).send({ content: section({ title: 'Hacked' }) })).status, 403);
    assert.equal((await request(app).delete(`/api/cms/sections/${legacy._id}`).set('Cookie', admin)).status, 403);
    const kept = await PageSection.findById(legacy._id).lean();
    assert.equal(kept.draft.title, 'Legacy about section');
    assert.ok((await pub('about')).some((e) => e.id === String(legacy._id)), 'existing content no longer served');
    await PageSection.deleteOne({ _id: legacy._id });
    await PageLayout.deleteOne({ page: 'about' });
  });
});

describe('database seeder (first deployment)', () => {
  const quiet = { info() {}, warn() {}, error() {} };
  let editor;
  const counts = async () => ({
    layouts: await PageLayout.countDocuments(), builtins: await PageSection.countDocuments({ key: mongoose.trusted({ $type: 'string' }) }),
    services: await Service.countDocuments(), faqs: await FAQ.countDocuments(), content: await WebsiteContent.countDocuments(), images: await SiteImage.countDocuments(),
  });

  before(async () => {
    await PageLayout.deleteMany({}); await PageSection.deleteMany({}); await SeedTracker.deleteMany({});
    await PageSection.syncIndexes(); await SeedTracker.syncIndexes();
    await Admin.create({ name: 'Seed Editor', email: 'seed@test.local', password: PASSWORD, role: 'editor' });
    editor = await login('seed@test.local');
  });

  test('backend seed content is identical to the website defaults (no drift)', async () => {
    const { SECTION_DEFAULTS } = await import('../../frontend/src/content/sectionDefaults.js');
    const { PAGE_SECTION_SEED } = await import('../data/pageSeed.js');
    assert.deepEqual(PAGE_SECTION_SEED, JSON.parse(JSON.stringify(SECTION_DEFAULTS)));
  });

  test('first run seeds every page layout and built-in section; existing content is not duplicated', async () => {
    const before = await counts();
    const r = await runSeeder({ log: quiet });
    assert.equal(r.status, 'completed');
    assert.equal(r.version, SEED_VERSION);
    const after = await counts();
    assert.equal(after.layouts, 5);
    assert.deepEqual((await TeamMember.find().sort({ order: 1 }).lean()).map((m) => [m.name, m.role]), teamMembers.map((m) => [m.name, m.role]), 'existing team kept as published');
    assert.equal(after.builtins, 27);
    for (const k of ['services', 'faqs', 'images']) assert.equal(after[k], before[k], `${k} duplicated`);
    const t = await SeedTracker.findOne({ key: 'website' }).lean();
    assert.equal(t.status, 'completed');
    assert.deepEqual(t.steps.map((s) => s.name), SEED_STEPS.map((s) => s.name));
    const home = await PageLayout.findOne({ page: 'home' }).lean();
    assert.deepEqual(home.published.map((e) => e.key), ['hero', 'intro', 'purpose', 'focus', 'services', 'why', 'vision', 'join']);
  });

  test('later start-ups do nothing (no duplicates)', async () => {
    const before = await counts();
    assert.equal((await runSeeder({ log: quiet })).status, 'up-to-date');
    assert.equal((await runSeeder({ all: true, log: quiet })).inserted, 0);
    assert.deepEqual(await counts(), before);
  });

  test('seeded sections are served with positions and fields; admin sees them', async () => {
    const res = await request(app).get('/api/pages/services');
    assert.deepEqual(res.body.data.entries.map((e) => [e.position, e.key]), [[1, 'banner'], [2, 'categories'], [3, 'cta']]);
    assert.equal(res.body.data.entries[0].fields.title, 'Holistic Care and Support for Senior Citizens');
    const admin = await request(app).get('/api/cms/pages/services').set('Cookie', editor);
    const cta = admin.body.data.builtins.find((b) => b.key === 'cta');
    assert.equal(cta.status, 'published');
    assert.equal(cta.values.buttons[0].url, '/contact-us#enquiry');
    const home = (await request(app).get('/api/pages/home')).body.data.entries.find((e) => e.key === 'hero');
    assert.equal(home.fields.buttons[0].url, '/our-services', 'locked pages keep their seeded content');
  });

  test('admin edits stay draft until published, and survive re-seeding', async () => {
    const edit = await request(app).patch('/api/cms/pages/services/builtins/cta').set('Cookie', editor).send({ fields: { title: 'Edited by admin' } });
    assert.equal(edit.status, 200, JSON.stringify(edit.body));
    let live = (await request(app).get('/api/pages/services')).body.data.entries.find((e) => e.key === 'cta');
    assert.notEqual(live.fields.title, 'Edited by admin');
    await request(app).post('/api/cms/pages/services/publish').set('Cookie', editor);
    live = (await request(app).get('/api/pages/services')).body.data.entries.find((e) => e.key === 'cta');
    assert.equal(live.fields.title, 'Edited by admin');
    assert.equal(live.fields.buttons.length, 2, 'unedited fields kept');
    await runSeeder({ all: true, log: quiet }); // e.g. a redeploy or `npm run seed`
    const doc = await PageSection.findOne({ page: 'services', key: 'cta' }).lean();
    assert.equal(doc.fieldsPublished.title, 'Edited by admin');
  });

  test('built-in fields are validated; built-in sections cannot be deleted', async () => {
    assert.equal((await request(app).patch('/api/cms/pages/services/builtins/cta').set('Cookie', editor).send({ fields: { buttons: [{ text: 'x', url: 'javascript:alert(1)' }] } })).status, 400);
    assert.equal((await request(app).patch('/api/cms/pages/services/builtins/nope').set('Cookie', editor).send({ fields: {} })).status, 404);
    const doc = await PageSection.findOne({ page: 'services', key: 'banner' }).lean();
    const adminCookie = await login('pages-admin@test.local');
    assert.equal((await request(app).delete(`/api/cms/sections/${doc._id}`).set('Cookie', adminCookie)).status, 400);
  });

  test('image-details step fills pixel size and order only on untouched seeded images', async () => {
    const HERO = '1crLKfoktJHRK8lWOqQJhcN4AsPJ4nwH8';
    const DONATE = '1ycqx4e0cV1S6oQnf4pOW2Rljmh1-anr0';
    const adminId = (await Admin.findOne({ email: 'seed@test.local' }).lean())._id;
    // As in a database seeded before this step existed: no size, order 0. The donate photo was edited by an admin.
    await SiteImage.updateMany({ driveFileId: mongoose.trusted({ $in: [HERO, DONATE] }) }, { $set: { width: null, height: null, order: 0 } });
    await SiteImage.updateOne({ driveFileId: DONATE }, { $set: { updatedBy: adminId, alt: 'Alt written by an admin' } });
    await SeedTracker.updateOne({ key: 'website' }, { $set: { version: 3 } });
    const r = await runSeeder({ log: quiet });
    assert.equal(r.status, 'completed');
    const hero = await SiteImage.findOne({ driveFileId: HERO }).lean();
    const donate = await SiteImage.findOne({ driveFileId: DONATE }).lean();
    assert.deepEqual([hero.width, hero.height, hero.order], [1600, 2133, 1]);
    assert.deepEqual([donate.width, donate.order, donate.alt], [1600, 0, 'Alt written by an admin'], 'admin-edited order/alt kept');
    assert.equal((await runSeeder({ all: true, log: quiet })).inserted, 0, 're-running changes nothing');
  });

  test('animal-welfare step adds the service to a database seeded before it existed, without touching other services', async () => {
    await Service.deleteOne({ slug: 'animal-welfare' });
    await Service.updateOne({ slug: 'physiocare' }, { $set: { title: 'Physiocare (edited by admin)' } });
    await Service.deleteOne({ slug: 'mobility-aids' }); // deleted by an admin: must not come back
    const before = await Service.countDocuments();
    await SeedTracker.updateOne({ key: 'website' }, { $set: { version: 4 } });
    const r = await runSeeder({ log: quiet });
    assert.equal(r.inserted, 1);
    assert.equal(await Service.countDocuments(), before + 1);
    assert.ok(await Service.exists({ slug: 'animal-welfare', category: 'animals', isActive: true }));
    assert.equal(await Service.exists({ slug: 'mobility-aids' }), null, 'admin-deleted service re-created');
    assert.equal((await Service.findOne({ slug: 'physiocare' }).lean()).title, 'Physiocare (edited by admin)');
    assert.equal((await runSeeder({ log: quiet })).status, 'up-to-date');
    // Restore for the remaining tests.
    await Service.updateOne({ slug: 'physiocare' }, { $set: { title: 'Physiocare' } });
    await Service.create(services.find((x) => x.slug === 'mobility-aids'));
  });

  test('animal-welfare-details step fills the page content only where it is missing', async () => {
    // As in a database that got the service before its detail content existed.
    await Service.updateOne({ slug: 'animal-welfare' }, { $unset: { details: 1 } });
    await SeedTracker.updateOne({ key: 'website' }, { $set: { version: 5 } });
    let r = await runSeeder({ log: quiet });
    assert.equal(r.inserted, 1);
    let doc = await Service.findOne({ slug: 'animal-welfare' }).lean();
    assert.equal(doc.details.initiatives.length, 6);
    assert.equal(doc.title, 'Animal Welfare');
    // Content written by an admin is never replaced.
    await Service.updateOne({ slug: 'animal-welfare' }, { $set: { 'details.heading': 'Written by an admin' } });
    await SeedTracker.updateOne({ key: 'website' }, { $set: { version: 5 } });
    r = await runSeeder({ log: quiet });
    assert.equal(r.inserted, 0);
    doc = await Service.findOne({ slug: 'animal-welfare' }).lean();
    assert.equal(doc.details.heading, 'Written by an admin');
    await Service.updateOne({ slug: 'animal-welfare' }, { $set: { 'details.heading': 'Compassion for Every Living Being' } });
  });

  test('a photo position already used by an admin image does not break seeding; the admin image stays live', async () => {
    const HERO = '1crLKfoktJHRK8lWOqQJhcN4AsPJ4nwH8';
    const OWN = '1AdminOwnHeroPhoto_regression01';
    await SiteImage.deleteOne({ driveFileId: HERO }); // e.g. the admin removed the seeded hero photo…
    await SiteImage.create({ url: `https://drive.google.com/thumbnail?id=${OWN}&sz=w1600`, driveFileId: OWN, title: 'Admin hero', alt: 'Hero photo chosen by an admin', page: 'home', section: 'hero' });
    const r = await runSeeder({ all: true, log: quiet }); // …then the seed is re-run (e.g. `npm run seed`)
    assert.equal(r.status, 'completed');
    const live = await SiteImage.find({ page: 'home', section: 'hero', isActive: true }).lean();
    assert.deepEqual(live.map((i) => i.driveFileId), [OWN]);
    const seeded = await SiteImage.findOne({ driveFileId: HERO }).lean();
    assert.equal(seeded.isActive, false, 'seeded photo kept unpublished in the library');
    await SiteImage.deleteOne({ driveFileId: OWN });
    await SiteImage.updateOne({ driveFileId: HERO }, { $set: { isActive: true } });
  });

  test('two instances starting at the same time seed exactly once', async () => {
    await PageLayout.deleteMany({}); await PageSection.deleteMany({ key: mongoose.trusted({ $type: 'string' }) }); await SeedTracker.deleteMany({});
    const results = await Promise.all([runSeeder({ log: quiet }), runSeeder({ log: quiet }), runSeeder({ log: quiet })]);
    assert.equal(results.filter((r) => r.status === 'completed').length, 1, JSON.stringify(results));
    const c = await counts();
    assert.equal(c.layouts, 5);
    assert.equal(c.builtins, 27);
  });

  test('an existing (admin-arranged) layout is preserved; a newer seed version runs only the new step', async () => {
    await PageLayout.updateOne({ page: 'about' }, { $set: { published: [{ kind: 'builtin', key: 'banner', visible: true }, { kind: 'builtin', key: 'cta', visible: false }] } });
    await SeedTracker.updateOne({ key: 'website' }, { $set: { version: 2 } });
    const r = await runSeeder({ log: quiet });
    assert.equal(r.status, 'completed');
    const t = await SeedTracker.findOne({ key: 'website' }).lean();
    assert.deepEqual(t.steps.slice(-5).map((x) => x.name), ['image-display', 'image-details', 'animal-welfare-service', 'animal-welfare-details', 'team-members']);
    const about = await PageLayout.findOne({ page: 'about' }).lean();
    assert.equal(about.published.find((e) => e.key === 'cta').visible, false, 'admin layout overwritten');
  });
});

describe('Our Team page: team members and activities & events', () => {
  const PNG = Buffer.from('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c6360000002000154a24f5d0000000049454e44ae426082', 'hex');
  let editor, admin, photoId, photoUrl, memberId, activityId;
  const quiet = { info() {}, warn() {}, error() {} };

  before(async () => {
    await Admin.create({ name: 'Team Editor', email: 'team@test.local', password: PASSWORD, role: 'editor' });
    await Admin.create({ name: 'Team Admin', email: 'team-admin@test.local', password: PASSWORD, role: 'admin' });
    editor = await login('team@test.local');
    admin = await login('team-admin@test.local');
    const up = await request(app).post('/api/cms/media/upload?folder=Team&alt=Portrait').set('Cookie', editor).set('Content-Type', 'image/png').set('X-File-Name', 'new-member.png').send(PNG);
    assert.equal(up.status, 201, JSON.stringify(up.body));
    photoId = up.body.data._id; photoUrl = up.body.data.url;
  });
  after(() => nodeFs.rmSync(process.env.UPLOAD_DIR, { recursive: true, force: true }));

  test('the seeded team is served publicly in order, with the photos shipped with the website', async () => {
    const res = await request(app).get('/api/team');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body.data.map((m) => m.name), ['Ms. Dipali Mendhe', 'Mr. Devraj Mishra', 'Mr. Dhiraj Mendhe', 'Mr. Atul Bhosale']);
    assert.match(res.body.data[0].photoUrl, /^\/images\/Img\/.+\.jpeg$/);
    assert.equal(res.body.data[0].image, null);
    assert.equal(await runSeeder({ all: true, log: quiet }).then(() => TeamMember.countDocuments()), 4, 're-seeding does not duplicate');
  });

  test('managing the team and activities requires a signed-in content role', async () => {
    assert.equal((await request(app).post('/api/team').send({ name: 'Someone', role: 'Member' })).status, 401);
    assert.equal((await request(app).post('/api/activities').send({ title: 'Camp', image: photoId })).status, 401);
    const id = (await TeamMember.findOne().lean())._id;
    assert.equal((await request(app).patch(`/api/team/${id}`).send({ name: 'Hacked' })).status, 401);
    assert.equal((await request(app).delete(`/api/team/${id}`)).status, 401);
  });

  test('team members: add with an uploaded photo, validation, edit without losing fields, hide and delete', async () => {
    const bad = [{ role: 'Member' }, { name: 'A', role: 'Member' }, { name: 'Valid Name', role: '' }, { name: 'Valid Name', role: 'Member', image: 'not-an-id' }, { name: 'Valid Name', role: 'Member', image: '0123456789abcdef01234567' }];
    for (const body of bad) assert.equal((await request(app).post('/api/team').set('Cookie', editor).send(body)).status, 400, JSON.stringify(body));
    let res = await request(app).post('/api/team').set('Cookie', editor).send({ name: 'Ms. New <b>Member</b>', role: 'Volunteer Coordinator', image: photoId, order: 5 });
    assert.equal(res.status, 201, JSON.stringify(res.body));
    memberId = res.body.data._id;
    assert.equal(res.body.data.name, 'Ms. New Member', 'tags stripped');
    let pub = (await request(app).get('/api/team')).body.data;
    assert.equal(pub.at(-1).name, 'Ms. New Member');
    assert.equal(pub.at(-1).image.url, photoUrl);
    assert.equal(pub.at(-1).image.alt, 'Portrait');
    // A partial update changes only what was sent.
    res = await request(app).patch(`/api/team/${memberId}`).set('Cookie', editor).send({ role: 'Trustee' });
    assert.equal(res.status, 200);
    assert.deepEqual([res.body.data.name, res.body.data.role, res.body.data.imageId, res.body.data.order, res.body.data.isActive], ['Ms. New Member', 'Trustee', photoId, 5, true]);
    res = await request(app).patch(`/api/team/${memberId}`).set('Cookie', editor).send({ isActive: false });
    assert.equal(res.body.data.role, 'Trustee');
    pub = (await request(app).get('/api/team')).body.data;
    assert.ok(!pub.some((m) => m._id === memberId), 'hidden member still public');
    const all = (await request(app).get('/api/team?includeInactive=true').set('Cookie', editor)).body.data;
    assert.ok(all.some((m) => m._id === memberId));
    assert.equal((await request(app).get('/api/team?includeInactive=true')).body.data.length, 4, 'anonymous cannot list hidden members');
    // An existing (seeded) member can be given a Media Library photo instead of the bundled one.
    const seeded = (await TeamMember.findOne({ name: 'Mr. Atul Bhosale' }).lean())._id;
    res = await request(app).patch(`/api/team/${seeded}`).set('Cookie', editor).send({ image: photoId });
    assert.equal(res.body.data.image.url, photoUrl);
    res = await request(app).patch(`/api/team/${seeded}`).set('Cookie', editor).send({ image: null });
    assert.equal(res.body.data.image, null);
    assert.match(res.body.data.photoUrl, /^\/images\//, 'bundled photo kept as fallback');
  });

  test('activities: add, validate, newest date first, edit, hide', async () => {
    const bad = [{ title: 'No image' }, { title: 'X', image: photoId }, { title: 'Bad date', image: photoId, date: '2026-02-30' }, { title: 'Bad date', image: photoId, date: '05/12/2026' }, { title: 'Missing image', image: '0123456789abcdef01234567' }];
    for (const body of bad) assert.equal((await request(app).post('/api/activities').set('Cookie', editor).send(body)).status, 400, JSON.stringify(body));
    let res = await request(app).post('/api/activities').set('Cookie', editor).send({ title: 'Blanket distribution drive', description: 'Winter blankets for elderly farm workers.', date: '2026-11-29', image: photoId });
    assert.equal(res.status, 201, JSON.stringify(res.body));
    activityId = res.body.data._id;
    assert.equal(res.body.data.date, '2026-11-29T00:00:00.000Z');
    await request(app).post('/api/activities').set('Cookie', editor).send({ title: 'Health awareness session', date: '2026-12-03', image: photoId });
    await request(app).post('/api/activities').set('Cookie', editor).send({ title: 'Undated community visit', image: photoId });
    let pub = (await request(app).get('/api/activities')).body.data;
    assert.deepEqual(pub.map((a) => a.title), ['Health awareness session', 'Blanket distribution drive', 'Undated community visit']);
    assert.equal(pub[1].image.url, photoUrl);
    res = await request(app).patch(`/api/activities/${activityId}`).set('Cookie', editor).send({ description: 'Updated details.' });
    assert.deepEqual([res.body.data.title, res.body.data.description, res.body.data.date, res.body.data.imageId], ['Blanket distribution drive', 'Updated details.', '2026-11-29T00:00:00.000Z', photoId]);
    res = await request(app).patch(`/api/activities/${activityId}`).set('Cookie', editor).send({ date: '' });
    assert.equal(res.body.data.date, null, 'date can be cleared');
    assert.equal((await request(app).patch(`/api/activities/${activityId}`).set('Cookie', editor).send({ image: null })).status, 400, 'image stays required');
    await request(app).patch(`/api/activities/${activityId}`).set('Cookie', editor).send({ isActive: false });
    pub = (await request(app).get('/api/activities')).body.data;
    assert.ok(!pub.some((a) => a._id === activityId));
  });

  test('a photo used by a team member or activity cannot be deleted; deleting the records keeps the photo', async () => {
    let del = await request(app).delete(`/api/images/${photoId}`).set('Cookie', admin);
    assert.equal(del.status, 409);
    assert.match(del.body.error.message, /used in 4 places on the website/);
    assert.equal((await request(app).delete(`/api/team/${memberId}`).set('Cookie', editor)).status, 200);
    assert.equal((await request(app).delete(`/api/team/${memberId}`).set('Cookie', editor)).status, 404);
    assert.equal((await request(app).delete('/api/team/not-an-id').set('Cookie', editor)).status, 404);
    for (const a of await Activity.find().lean()) assert.equal((await request(app).delete(`/api/activities/${a._id}`).set('Cookie', editor)).status, 200);
    assert.deepEqual((await request(app).get('/api/activities')).body.data, []);
    assert.equal((await request(app).get(photoUrl)).status, 200, 'photo file kept');
    del = await request(app).delete(`/api/images/${photoId}`).set('Cookie', admin);
    assert.equal(del.status, 200, JSON.stringify(del.body));
    assert.equal(await TeamMember.countDocuments(), 4, 'other members untouched');
  });
});
