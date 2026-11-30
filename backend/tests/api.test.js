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

const { default: request } = await import('supertest');
const { default: mongoose } = await import('mongoose');
const { connectDB, disconnectDB } = await import('../config/db.js');
const { createApp } = await import('../app.js');
const { Admin, Service, FAQ, SiteImage } = await import('../models/index.js');
const { services, faqs, siteImages } = await import('../data/seedData.js');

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

  test('GET /api/services returns the 18 published document services', async () => {
    const res = await request(app).get('/api/services');
    assert.equal(res.status, 200);
    assert.equal(res.body.data.length, 18);
    assert.ok(!res.body.data.some((x) => x.slug === 'mental-health-and-emotional-well-being'));
    assert.equal(res.body.meta.categories.length, 4);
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
    assert.deepEqual(Object.keys(stored).sort(), ['__v', '_id', 'alt', 'createdAt', 'description', 'driveFileId', 'isActive', 'order', 'page', 'position', 'section', 'title', 'updatedAt', 'updatedBy', 'url'].sort());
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

  test('editors cannot delete image records; administrators can', async () => {
    assert.equal((await request(app).delete(`/api/images/${created._id}`).set('Cookie', editorCookie)).status, 403);
    assert.equal((await request(app).delete(`/api/images/${created._id}`).set('Cookie', adminCookie)).status, 200);
    assert.equal((await request(app).delete(`/api/images/${created._id}`).set('Cookie', adminCookie)).status, 404);
  });
});
