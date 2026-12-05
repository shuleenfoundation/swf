// End-to-end browser tests (real Chrome via puppeteer-core).
//
// Prerequisites: backend + frontend running (npm run dev), database seeded, an admin account.
// Usage:
//   E2E_ADMIN_EMAIL=you@org E2E_ADMIN_PASSWORD=... npm run test:e2e
// Optional: E2E_BASE_URL (default http://localhost:5173), CHROME_PATH, E2E_SCREENSHOTS=dir
//
// The suite cleans up every record it creates and restores any content it edits.
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import QRCode from 'qrcode';

const BASE = (process.env.E2E_BASE_URL || 'http://localhost:5173').replace(/\/$/, '');
const EMAIL = process.env.E2E_ADMIN_EMAIL;
const PASSWORD = process.env.E2E_ADMIN_PASSWORD;
const SHOTS = process.env.E2E_SCREENSHOTS || '';
const CHROME =
  process.env.CHROME_PATH ||
  ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((p) => fs.existsSync(p));

if (!EMAIL || !PASSWORD) {
  console.error('Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD.');
  process.exit(2);
}
if (!CHROME) {
  console.error('Chrome not found – set CHROME_PATH.');
  process.exit(2);
}
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

const results = [];
const consoleErrors = [];
const stamp = Date.now().toString(36);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function step(name, fn) {
  const t = Date.now();
  try {
    await fn();
    results.push({ name, ok: true, ms: Date.now() - t });
    console.log(`  ✔ ${name}`);
  } catch (err) {
    results.push({ name, ok: false, err: err.message });
    if (process.env.E2E_DEBUG) {
      const errs = await page.$$eval('.field-error, .alert--error', (es) => es.map((e) => e.textContent.trim())).catch(() => []);
      if (errs.length) console.log('      [visible errors]', errs.join(' / '));
    }
    console.log(`  ✖ ${name}\n      ${err.message.split('\n')[0]}`);
  }
}
const assert = (cond, msg) => {
  if (!cond) throw new Error(msg);
};

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox'] });
await browser.defaultBrowserContext().overridePermissions(BASE, ['clipboard-read', 'clipboard-write', 'clipboard-sanitized-write']);
const page = await browser.newPage();
await page.setViewport({ width: 1366, height: 900 });
page.on('console', (m) => m.type() === 'error' && consoleErrors.push(`[${page.url()}] ${m.text()}`));
page.on('pageerror', (e) => consoleErrors.push(`[${page.url()}] pageerror: ${e.message}`));
// Aborted requests (navigation cancelling in-flight fetches) are expected and not errors.
page.on('requestfailed', (r) => {
  const reason = r.failure()?.errorText || '';
  if (!r.url().includes('google.com') && !/ERR_ABORTED/.test(reason)) consoleErrors.push(`[${page.url()}] request failed: ${r.url()} ${reason}`);
});

async function go(p) {
  const res = await page.goto(BASE + p, { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.querySelectorAll('.reveal').forEach((e) => e.classList.add('is-visible')));
  return res;
}
const location_ = (u) => new URL(u).pathname;
const text = (sel) => page.$eval(sel, (e) => e.textContent.trim());
const shot = async (name) => SHOTS && page.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: true });
async function type(sel, value) {
  await page.click(sel, { count: 3 });
  await page.keyboard.press('Backspace');
  await page.type(sel, value);
}
async function waitText(sel, re, timeout = 8000) {
  await page.waitForFunction((s, src) => [...document.querySelectorAll(s)].some((e) => new RegExp(src).test(e.textContent)), { timeout }, sel, re.source);
}
const apiCall = (method, url, body) =>
  page.evaluate(
    async (m, u, b) => {
      const r = await fetch(u, { method: m, credentials: 'include', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b ? JSON.stringify(b) : undefined });
      return { status: r.status, body: await r.json().catch(() => null) };
    },
    method, url, body
  );

if (process.env.E2E_DEBUG) page.on('response', (r) => r.request().method() !== 'GET' && r.url().includes('/api/') && r.text().then((t) => console.log('      [api]', r.request().method(), r.status(), r.url(), t.slice(0, 160))).catch(() => {}));
console.log(`\nE2E against ${BASE}\n`);

// ---------------------------------------------------------------- Public pages
const PAGES = [
  ['/', /Every Elder Deserves Care/],
  ['/about-us', /Working Towards a Society/],
  ['/our-services', /Holistic Care and Support/],
  ['/our-services/palliative-care', /Palliative Care/],
  ['/healthcare', /Better Healthcare/],
  ['/agecare', /Creating Support Systems/],
  ['/awareness-advocacy', /Creating Awareness/],
  ['/get-involved', /Together, We Can Make a Difference/],
  ['/contact-us', /We Would Love to Hear From You/],
  ['/privacy-policy', /Privacy Policy/],
  ['/terms-and-conditions', /Terms & Conditions/],
  ['/disclaimer', /Disclaimer/],
];

console.log('Public pages');
for (const [p, re] of PAGES) {
  await step(`page ${p} renders with unique title`, async () => {
    const res = await go(p);
    assert(res.status() === 200, `HTTP ${res.status()}`);
    const h1 = await text('h1');
    assert(re.test(h1), `h1 was "${h1}"`);
    const h1count = await page.$$eval('h1', (els) => els.length);
    assert(h1count === 1, `expected 1 <h1>, found ${h1count}`);
    const title = await page.title();
    assert(title.includes('Shuleen Welfare Foundation'), `title "${title}"`);
    const desc = await page.$eval('meta[name="description"]', (m) => m.content).catch(() => '');
    assert(desc.length > 50, 'missing meta description');
    const broken = await page.$$eval('img', (imgs) => imgs.filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src));
    assert(!broken.length, `broken images: ${broken.join(', ')}`);
    if (p === '/' || p === '/contact-us' || p === '/get-involved') await shot(`page${p.replace(/\//g, '_') || '_home'}`);
  });
}

await step('services page lists all 19 published services in 5 categories from the API', async () => {
  await go('/our-services');
  await page.waitForSelector('#healthcare article');
  const n = await page.$$eval('article[id]', (a) => a.length);
  assert(n === 19, `found ${n} services`);
  for (const id of ['healthcare', 'agecare', 'livelihoods', 'awareness', 'animals']) assert(await page.$(`#${id}`), `missing #${id}`);
});

await step('unknown route shows 404 page', async () => {
  await go('/this-page-does-not-exist');
  assert(/couldn.t find/i.test(await text('h1')), '404 heading missing');
});

await step('unknown service slug shows 404 page', async () => {
  await go('/our-services/not-a-service');
  await page.waitForSelector('h1');
  assert(/couldn.t find/i.test(await text('h1')), '404 heading missing');
});

// ---------------------------------------------------------------- Navigation
console.log('\nNavigation');
await step('desktop nav links navigate and mark active page', async () => {
  await go('/');
  for (const [label, url] of [['About Us', '/about-us'], ['Get Involved', '/get-involved'], ['Contact Us', '/contact-us']]) {
    const [link] = await page.$$(`xpath/.//nav[@aria-label="Main"]//a[normalize-space()="${label}"]`);
    await Promise.all([page.waitForFunction((u) => location.pathname === u, {}, url), link.click()]);
    // React Router renders navigations in a transition – wait for the UI to catch up.
    await page.waitForFunction((l) => document.querySelector('.main-nav a.active')?.textContent.trim() === l, { timeout: 5000 }, label)
      .catch(async () => { throw new Error(`active link was ${await page.$eval('.main-nav a.active', (a) => a.textContent.trim())}`); });
  }
});

await step('services dropdown opens (click + keyboard) and navigates', async () => {
  await go('/');
  const btn = '.main-nav button[aria-controls="services-menu"]';
  await page.click(btn);
  assert((await page.$eval(btn, (b) => b.getAttribute('aria-expanded'))) === 'true', 'dropdown did not open');
  await page.keyboard.press('Escape');
  assert((await page.$eval(btn, (b) => b.getAttribute('aria-expanded'))) === 'false', 'Escape did not close');
  await page.focus(btn);
  await page.keyboard.press('ArrowDown');
  await sleep(100);
  const focused = await page.evaluate(() => document.activeElement.textContent);
  assert(/All Services/.test(focused), 'ArrowDown did not focus first item');
  await page.click(btn);
  await page.waitForSelector('.nav-item--open #services-menu');
  await Promise.all([page.waitForFunction(() => location.pathname === '/healthcare'), page.click('#services-menu a[href="/healthcare"]')]);
  await page.waitForFunction((b) => document.querySelector(b).classList.contains('active'), { timeout: 5000 }, btn);
});

await step('header CTA opens the donation dialog without leaving the page', async () => {
  await go('/about-us');
  await page.click('.header-cta');
  await page.waitForSelector('.dm[role=dialog] .dm-amounts');
  assert(location_(await page.url()) === '/about-us', 'navigated away');
  assert(/Support Our Mission/.test(await text('.dm-head h2')), 'title');
  assert(/care, dignity and support to elderly people/.test(await text('.dm-head p')), 'subtitle');
  assert(await page.evaluate(() => getComputedStyle(document.body).overflow === 'hidden'), 'background scroll not locked');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('.dm'));
  assert(await page.evaluate(() => document.activeElement?.classList.contains('header-cta')), 'focus not returned to CTA');
  assert(await page.evaluate(() => getComputedStyle(document.body).overflow !== 'hidden'), 'scroll lock not released');
  await page.click('.header-cta');
  await page.waitForSelector('.dm .dm-close');
  await page.click('.dm .dm-close');
  await page.waitForFunction(() => !document.querySelector('.dm'));
});

await step('donation dialog: preset and custom amounts with validation', async () => {
  await go('/');
  await page.click('.header-cta');
  await page.waitForSelector('.dm-amounts');
  for (const label of ['₹500', '₹1,000', '₹5,000', '₹10,000']) {
    const [card] = await page.$$(`xpath/.//label[contains(@class,"dm-amount")][normalize-space()="${label}"]`);
    await card.click();
    await waitText('.dm-selected strong', new RegExp(`^${label}$`));
    assert((await page.$$('.dm-amount input:checked')).length === 1, 'more than one amount selected');
  }
  for (const bad of ['0', '-5', '10.5', 'abc']) {
    await type('#dm-custom', bad);
    await page.waitForSelector('#dm-amount-error');
    assert((await page.$$('.dm-amount input:checked')).length === 0, 'preset still selected with custom amount');
  }
  await type('#dm-custom', '0');
  await page.click('.dm .dm-primary');
  assert(await page.$('.dm-amounts'), 'continued with invalid amount');
  await type('#dm-custom', '2,500');
  await waitText('.dm-selected strong', /₹2,500/);
  assert(!(await page.$('#dm-amount-error')), 'valid amount shows error');
  await page.click('.dm .dm-close');
});

await step('donation dialog explains when payment details are not configured yet', async () => {
  const pub = (await apiCall('GET', '/api/donation-settings')).body.data;
  if (pub.configured) return; // details already configured on this installation
  const openAt = async (w, h) => {
    await page.setViewport({ width: w, height: h });
    await go('/about-us');
    if (w < 1100) {
      await page.click('.menu-toggle');
      await page.waitForSelector('#mobile-nav button.btn--gold');
      await page.click('#mobile-nav button.btn--gold');
    } else await page.click('.header-cta');
    await page.waitForSelector('.dm-amounts');
  };
  for (const [w, h] of [[1366, 900], [768, 1024], [360, 740]]) {
    await openAt(w, h);
    // ₹5,000 selected, then on to the Payment step.
    await (await page.$$('xpath/.//label[contains(@class,"dm-amount")][normalize-space()="₹5,000"]'))[0].click();
    await page.click('.dm .dm-primary');
    await page.waitForSelector('[data-testid=payment-unavailable]');
    await sleep(400);
    const steps = await page.$$eval('.dm-progress li', (ls) => ls.map((l) => [l.lastElementChild.textContent.trim(), l.getAttribute('aria-current'), getComputedStyle(l.lastElementChild).display]));
    assert(steps.map((x) => x[0]).join('|') === 'Amount|Payment|Your details', `steps ${JSON.stringify(steps)}`);
    assert(steps[1][1] === 'step', 'Payment not marked current');
    assert(steps.every((x) => x[2] !== 'none'), `a step name is hidden at ${w}px`);
    const t = (sel) => page.$eval(sel, (e) => e.textContent.replace(/\s+/g, ' ').trim());
    assert((await t('.dm-head h2')) === 'Support Our Mission', 'heading');
    assert((await t('.dm-head p')) === 'Your contribution can help us provide care, dignity and support to elderly people.', 'description');
    assert((await t('.dm-step-head h3')) === 'Choose a payment method', 'payment heading');
    assert((await t('.dm-unavailable__title')) === 'Payment details will be updated by the foundation.', 'availability message');
    assert((await t('.dm-unavailable__title + p')) === 'Online payment details are not available yet. Please check back soon, or contact us and our team will guide you.', 'main message');
    assert((await t('.dm-foot span')) === 'Payments go directly to the Foundation’s official account. This website never asks for your card details, UPI PIN or OTP.', 'security message');
    assert((await page.$eval('.dm-unavailable a', (a) => [a.textContent, a.getAttribute('href')]).then((x) => x.join(' '))) === 'contact us /contact-us?type=Donation%20%2F%20Sponsorship#enquiry', 'contact link');
    // No payment options and no way forward – only Back.
    assert(!(await page.$('.dm-methods, .dm-method, .dm-qr, .dm-details')), 'payment options shown');
    const buttons = await page.$$eval('.dm-actions button', (bs) => bs.map((b) => b.textContent.trim()));
    assert(buttons.length === 1 && buttons[0] === 'Back', `buttons ${buttons}`);
    const fit = await page.$eval('.dm', (e) => ({ x: e.scrollWidth <= e.clientWidth + 1, inView: e.getBoundingClientRect().right <= window.innerWidth && e.getBoundingClientRect().bottom <= window.innerHeight, scrollable: getComputedStyle(e).overflowY }));
    assert(fit.x && fit.inView && fit.scrollable === 'auto', `layout at ${w}px ${JSON.stringify(fit)}`);
    await shot(`donation-unavailable-${w}`);
    // Back returns to Amount with ₹5,000 still selected.
    await page.click('.dm-actions button');
    await page.waitForSelector('.dm-amounts');
    assert((await page.$eval('.dm-amount input:checked', (i) => i.value)) === '5000', 'amount lost on Back');
    assert(/₹5,000/.test(await text('.dm-selected strong')), 'selected amount label');
    // A custom amount survives Back as well.
    await type('#dm-custom', '1234');
    await page.click('.dm .dm-primary');
    await page.waitForSelector('[data-testid=payment-unavailable]');
    await page.click('.dm-actions button');
    await page.waitForSelector('#dm-custom');
    assert((await page.$eval('#dm-custom', (i) => i.value)) === '1234', 'custom amount lost on Back');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('.dm'));
  }
  // The API refuses a submission while nothing is configured (no bypass of the UI).
  const r = await apiCall('POST', '/api/donation-payments', { donorName: 'Nobody', mobile: '9800000000', amount: 500, paymentMethod: 'UPI', transactionReference: '123456789012', paymentDate: new Date().toISOString().slice(0, 10), consent: true });
  assert(r.status === 400, `unconfigured submission status ${r.status}`);
  // "contact us" opens the enquiry form with the type preselected, and closes the dialog.
  await page.setViewport({ width: 1366, height: 900 });
  await go('/about-us');
  await page.click('.header-cta');
  await page.waitForSelector('.dm-amounts');
  await page.click('.dm-amount');
  await page.click('.dm .dm-primary');
  await page.waitForSelector('.dm-unavailable a');
  await Promise.all([page.waitForFunction(() => location.pathname === '/contact-us'), page.click('.dm-unavailable a')]);
  assert(new URL(page.url()).search === '?type=Donation%20%2F%20Sponsorship' && new URL(page.url()).hash === '#enquiry', page.url());
  await page.waitForFunction(() => !document.querySelector('.dm') && !document.documentElement.classList.contains('dm-lock'));
  await page.waitForFunction(() => document.querySelector('#f-enquiryType')?.value === 'Donation / Sponsorship', { timeout: 8000 });
});

await step('home hero buttons work', async () => {
  for (const [label, url] of [['Explore Our Services', '/our-services'], ['About Us', '/about-us'], ['Get Involved', '/get-involved']]) {
    await go('/');
    const [a] = await page.$$(`xpath/.//section[contains(@class,"hero")]//a[contains(normalize-space(), "${label}")]`);
    await Promise.all([page.waitForFunction((u) => location.pathname === u, {}, url), a.click()]);
  }
});

await step('internal links on all public pages resolve (no 404s)', async () => {
  const links = new Set();
  for (const [p] of PAGES) {
    await go(p);
    (await page.$$eval('a[href^="/"]', (as) => as.map((a) => a.getAttribute('href')))).forEach((h) => links.add(h.split('#')[0].split('?')[0]));
  }
  const bad = [];
  for (const l of links) {
    if (!l || l.startsWith('/admin')) continue;
    await go(l);
    await page.waitForSelector('h1');
    if (/couldn.t find/i.test(await text('h1'))) bad.push(l);
  }
  assert(!bad.length, `broken internal links: ${bad.join(', ')}`);
});

await step('mobile menu opens, expands services and navigates', async () => {
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await go('/');
  assert(await page.$eval('.main-nav', (n) => getComputedStyle(n).display === 'none'), 'desktop nav visible on mobile');
  await page.click('.menu-toggle');
  await page.waitForSelector('#mobile-nav');
  await page.click('.mobile-nav__group-btn');
  await page.waitForSelector('#mobile-services a[href="/agecare"]', { visible: true });
  await shot('mobile-menu');
  await Promise.all([page.waitForFunction(() => location.pathname === '/agecare'), page.click('#mobile-services a[href="/agecare"]')]);
  await page.waitForFunction(() => !document.querySelector('#mobile-nav'), { timeout: 3000 }).catch(() => { throw new Error('menu did not close after navigation'); });
  await page.waitForSelector('h1');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  assert(!overflow, 'horizontal overflow on mobile');
  await page.setViewport({ width: 1366, height: 900 });
});

await step('no horizontal overflow at mobile/tablet widths', async () => {
  const bad = [];
  for (const w of [360, 768, 1024]) {
    await page.setViewport({ width: w, height: 900 });
    for (const [p] of PAGES) {
      await go(p);
      if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) bad.push(`${p}@${w}`);
    }
  }
  await page.setViewport({ width: 1366, height: 900 });
  assert(!bad.length, `overflow: ${bad.join(', ')}`);
});

// ---------------------------------------------------------------- Forms
console.log('\nForms');
let enquiryId;
let volunteerId;
let donationId;

await step('enquiry form shows validation errors and focuses first invalid field', async () => {
  await go('/contact-us');
  await page.waitForSelector('form[aria-label="Enquiry form"]');
  await page.click('form[aria-label="Enquiry form"] button[type=submit]');
  await page.waitForSelector('.field-error');
  const n = await page.$$eval('form[aria-label="Enquiry form"] .field-error', (e) => e.length);
  assert(n >= 9, `expected ≥9 errors, got ${n}`);
  assert((await page.evaluate(() => document.activeElement.name)) === 'fullName', 'focus not on first invalid field');
  await shot('enquiry-validation');
});

await step('enquiry type is preselected from ?type= links', async () => {
  await go('/contact-us?type=CSR%20Partnership#enquiry');
  await page.waitForSelector('#f-enquiryType');
  assert((await page.$eval('#f-enquiryType', (s) => s.value)) === 'CSR Partnership', 'not preselected');
});

await step('visitor submits an enquiry and receives a reference ID', async () => {
  await go('/contact-us');
  await page.waitForSelector('#f-fullName');
  await type('#f-fullName', 'Automated Test Visitor');
  await type('#f-mobile', '+91 98765 00000');
  await type('#f-email', `e2e.${stamp}@example.com`);
  await type('#f-city', 'Jaipur');
  await type('#f-state', 'Rajasthan');
  await page.select('#f-enquiryType', 'Healthcare Support');
  await type('#f-subject', `E2E subject ${stamp}`);
  await type('#f-message', 'Automated end-to-end test enquiry. Please ignore.');
  await page.click('input[name=preferredContact][value=WhatsApp]');
  await page.click('#f-consent');
  await page.click('form[aria-label="Enquiry form"] button[type=submit]');
  await page.waitForSelector('.success-panel .ref-id', { timeout: 10000 });
  enquiryId = await text('.success-panel .ref-id');
  assert(/^SWF-ENQ-\d{4}-\d{5}$/.test(enquiryId), `bad id ${enquiryId}`);
  await shot('enquiry-success');
});

await step('duplicate enquiry shows a friendly server error', async () => {
  await page.click('.success-panel button');
  await page.waitForSelector('#f-fullName');
  await type('#f-fullName', 'Automated Test Visitor');
  await type('#f-mobile', '+91 98765 00000');
  await type('#f-email', `e2e.${stamp}@example.com`);
  await type('#f-city', 'Jaipur');
  await type('#f-state', 'Rajasthan');
  await page.select('#f-enquiryType', 'Healthcare Support');
  await type('#f-subject', `E2E subject ${stamp}`);
  await type('#f-message', 'Automated end-to-end test enquiry. Please ignore.');
  await page.click('input[name=preferredContact][value=WhatsApp]');
  await page.click('#f-consent');
  await page.click('form[aria-label="Enquiry form"] button[type=submit]');
  await waitText('.alert--error', /already received/);
});

await step('visitor registers as a volunteer', async () => {
  await go('/get-involved#volunteer-form');
  await page.waitForSelector('form[aria-label="Volunteer registration form"] #f-fullName');
  const f = 'form[aria-label="Volunteer registration form"]';
  await type(`${f} #f-fullName`, 'Automated Volunteer');
  await type(`${f} #f-mobile`, '9123400000');
  await type(`${f} #f-email`, `e2e.vol.${stamp}@example.com`);
  await type(`${f} #f-location`, 'Pune, Maharashtra');
  await page.select(`${f} #f-availability`, 'Weekends');
  await page.click(`${f} input[name=areasOfInterest][value="Assisting in health and awareness camps"]`);
  await type(`${f} #f-skills`, 'First aid');
  await page.click(`${f} #f-consent`);
  await page.click(`${f} button[type=submit]`);
  await page.waitForSelector('#volunteer-form .success-panel .ref-id', { timeout: 10000 });
  volunteerId = await text('#volunteer-form .ref-id');
  assert(/^SWF-VOL-/.test(volunteerId), volunteerId);
});

await step('visitor submits a donation enquiry (no payment taken)', async () => {
  const f = 'form[aria-label="Donation and sponsorship enquiry form"]';
  await page.waitForSelector(`${f} #f-donorName`);
  await type(`${f} #f-donorName`, 'Automated Donor');
  await type(`${f} #f-email`, `e2e.don.${stamp}@example.com`);
  await type(`${f} #f-phone`, '9811100000');
  await page.select(`${f} #f-contributionInterest`, 'Donation');
  await page.select(`${f} #f-programmePreference`, 'Mobility aids');
  await page.click(`${f} #f-consent`);
  await page.click(`${f} button[type=submit]`);
  await page.waitForSelector('#donate .success-panel .ref-id', { timeout: 10000 });
  donationId = await text('#donate .ref-id');
  assert(/No payment has been collected/.test(await text('#donate .success-panel')), 'missing no-payment notice');
});

// ---------------------------------------------------------------- Admin
console.log('\nAdmin');
await step('admin pages redirect to login when signed out', async () => {
  await go('/admin/enquiries');
  await page.waitForSelector('#email');
  assert(page.url().endsWith('/admin/login'), page.url());
});

await step('unauthorised API access is blocked', async () => {
  const r = await apiCall('GET', '/api/enquiries');
  assert(r.status === 401, `status ${r.status}`);
});

await step('wrong password shows an error', async () => {
  await type('#email', EMAIL);
  await type('#password', 'definitely-wrong');
  await page.click('button[type=submit]');
  await waitText('.alert--error', /Invalid email or password/);
});

await step('admin logs in and sees the dashboard', async () => {
  await type('#password', PASSWORD);
  await page.click('button[type=submit]');
  // Returns to the page originally requested (/admin/enquiries) after sign-in.
  await page.waitForFunction(() => location.pathname === '/admin/enquiries', { timeout: 10000 });
  await page.waitForSelector('.admin-user');
  await go('/admin');
  await page.waitForSelector('.stats');
  const total = Number(await text('.stat--accent .stat__value'));
  assert(total >= 1, `total enquiries ${total}`);
  await shot('admin-dashboard');
});

await step('admin finds the enquiry by ID search', async () => {
  await go('/admin/enquiries');
  await page.waitForSelector('#q');
  await page.type('#q', enquiryId);
  await page.waitForFunction((id) => location.search.includes(id) && document.querySelectorAll('tbody tr').length === 1, { timeout: 8000 }, enquiryId);
  assert((await text('tbody tr .mono')) === enquiryId, 'wrong row');
  await shot('admin-enquiries');
});

await step('admin filters by status and type', async () => {
  await go('/admin/enquiries');
  await page.waitForSelector('#f-status option:nth-child(2)');
  await page.select('#f-status', 'New');
  await page.select('#f-enquiryType', 'Healthcare Support');
  await page.waitForFunction(() => location.search.includes('status=New') && location.search.includes('enquiryType='));
  await page.waitForSelector('tbody tr');
  const statuses = await page.$$eval('tbody .badge', (b) => b.map((x) => x.textContent));
  assert(statuses.every((s) => s === 'New'), statuses.join());
});

await step('admin opens enquiry, updates status and adds a note', async () => {
  await go(`/admin/enquiries/${enquiryId}`);
  await page.waitForSelector('#status');
  assert((await text('h1')) === 'Automated Test Visitor', 'wrong detail');
  await page.select('#status', 'In Progress');
  await page.click('form button[type=submit]');
  await waitText('.toast', /Status updated/);
  await page.type('#note', 'Called the visitor – E2E note.');
  const [addBtn] = await page.$$('xpath/.//button[normalize-space()="Add note"]');
  await addBtn.click();
  await waitText('.note', /E2E note/);
  await waitText('.timeline', /In Progress/);
  await shot('admin-enquiry-detail');
  const r = await apiCall('GET', `/api/enquiries/${enquiryId}`);
  assert(r.body.data.status === 'In Progress' && r.body.data.notes.length === 1, 'not persisted');
});

await step('CSV export downloads', async () => {
  const r = await page.evaluate(async () => {
    const res = await fetch('/api/enquiries/export?search=E2E', { credentials: 'include' });
    return { status: res.status, type: res.headers.get('content-type'), body: await res.text() };
  });
  assert(r.status === 200 && /text\/csv/.test(r.type) && r.body.includes(enquiryId), 'export failed');
});

await step('admin views volunteer registration', async () => {
  await go('/admin/volunteers');
  await page.waitForSelector('tbody tr');
  await page.type('#q', volunteerId);
  await page.waitForFunction(() => document.querySelectorAll('tbody tr').length === 1, { timeout: 8000 });
  await Promise.all([page.waitForSelector('dl.dl'), page.click('tbody tr .row-link')]);
  await waitText('dl.dl', /Assisting in health and awareness camps/);
  await page.select('#status', 'Approved');
  await page.click('form button[type=submit]');
  await waitText('.toast', /Status updated/);
});

await step('admin views donation enquiry', async () => {
  await go(`/admin/donations/${donationId}`);
  await waitText('dl.dl', /Mobility aids/);
});

// ---------------------------------------------------------------- Donations
// Obviously fictitious payee details, used only during the run and restored afterwards.
const TEST_PAYEE = {
  upiEnabled: true, upiId: `swf.e2e.${stamp}@testbank`, payeeName: 'E2E Test Payee', transactionNote: 'Donation',
  bankTransferEnabled: true, accountHolderName: 'E2E Test Payee', bankName: 'E2E Test Bank', accountNumber: '000099990000',
  ifscCode: 'TEST0E2E001', branchName: 'Test Branch', accountType: 'Current', showUpiOnBankTransfer: true,
};
let originalSettings;
const donationRefs = [];
const utrBank = `E2E${stamp}`.toUpperCase().padEnd(12, '0').slice(0, 16);
const utrUpi = String(Date.now()).slice(-12);

await step('donation settings are superadmin-only and validated before saving', async () => {
  const r = await apiCall('GET', '/api/admin/donation-settings');
  assert(r.status === 200, `status ${r.status}`);
  originalSettings = r.body.data;
  await go('/admin/donation-settings');
  await page.waitForSelector('#a-upiId');
  if (!(await page.$eval('#a-upiEnabled', (e) => e.checked))) await page.click('#a-upiEnabled');
  await type('#a-upiId', 'not-a-upi');
  await type('#a-payeeName', TEST_PAYEE.payeeName);
  await page.click('form button[type=submit]');
  await waitText('.field-error', /valid UPI ID/);
  await type('#a-upiId', TEST_PAYEE.upiId);
  await page.waitForSelector('.settings-qr img');
  if (!(await page.$eval('#a-bankTransferEnabled', (e) => e.checked))) await page.click('#a-bankTransferEnabled');
  await type('#a-accountHolderName', TEST_PAYEE.accountHolderName);
  await type('#a-bankName', TEST_PAYEE.bankName);
  await type('#a-accountNumber', TEST_PAYEE.accountNumber);
  await type('#a-confirmAccountNumber', '000099990001');
  await type('#a-ifscCode', TEST_PAYEE.ifscCode);
  await type('#a-branchName', TEST_PAYEE.branchName);
  await page.select('#a-accountType', 'Current');
  await page.click('form button[type=submit]');
  await waitText('.field-error', /do not match/);
  await type('#a-confirmAccountNumber', TEST_PAYEE.accountNumber);
  await page.click('form button[type=submit]');
  await waitText('.toast', /Donation settings saved/);
  const pub = (await apiCall('GET', '/api/donation-settings')).body.data;
  assert(pub.upi?.upiId === TEST_PAYEE.upiId && pub.bank?.ifscCode === TEST_PAYEE.ifscCode, 'public settings not updated');
  await shot('admin-donation-settings');
});

// The rendered QR image must encode exactly `uri`: build the matrix here and sample every module in the browser.
async function assertQrEncodes(uri) {
  const { size, data } = QRCode.create(uri, { errorCorrectionLevel: 'M' }).modules;
  await page.waitForFunction((u) => document.querySelector('.dm-qr')?.dataset.upiUri === u && document.querySelector('.dm-qr img')?.complete, {}, uri);
  const mismatches = await page.$eval('.dm-qr img', (img, size, bits) => {
    const c = document.createElement('canvas');
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const scale = img.naturalWidth / (size + 2); // margin: 1 module each side
    let bad = 0;
    for (let r = 0; r < size; r++) {
      for (let col = 0; col < size; col++) {
        const [R] = ctx.getImageData(Math.floor((col + 1.5) * scale), Math.floor((r + 1.5) * scale), 1, 1).data;
        if ((R < 128) !== Boolean(bits[r * size + col])) bad++;
      }
    }
    return bad;
  }, size, Array.from(data));
  assert(mismatches === 0, `QR image differs from the UPI URI in ${mismatches} modules`);
}
const clipboard = () => page.evaluate(() => navigator.clipboard.readText());

async function methodsOffered() {
  await openDialogWithAmount('₹500');
  return page.$$eval('.dm-method input', (is) => is.map((i) => i.value));
}
async function openDialogWithAmount(amountLabel, custom) {
  await go('/');
  await page.click('.header-cta');
  await page.waitForSelector('.dm-amounts');
  if (custom) await type('#dm-custom', custom);
  else await (await page.$$(`xpath/.//label[contains(@class,"dm-amount")][normalize-space()="${amountLabel}"]`))[0].click();
  await page.click('.dm .dm-primary');
  await page.waitForSelector('.dm-methods');
}
async function chooseMethod(value) {
  await page.click(`.dm-method input[value="${value}"]`);
  await page.click('.dm .dm-primary');
}

await step('only enabled payment methods are offered (UPI off / bank off / both off)', async () => {
  const put = async (over) => assert((await apiCall('PUT', '/api/admin/donation-settings', { ...TEST_PAYEE, ...over })).status === 200, 'save');
  try {
    await put({});
    let m = await methodsOffered();
    assert(m.join() === 'UPI,Bank Transfer', `both: ${m}`);
    await put({ upiEnabled: false });
    m = await methodsOffered();
    assert(m.join() === 'Bank Transfer', `UPI disabled: ${m}`);
    assert(!(await page.$('.dm-unavailable')), 'unavailable message shown although bank is enabled');
    await chooseMethod('Bank Transfer');
    await page.waitForSelector('.dm-details--bank');
    assert(!(await text('.dm-details--bank')).includes(TEST_PAYEE.upiId), 'disabled UPI ID shown with bank details');
    await put({ bankTransferEnabled: false });
    m = await methodsOffered();
    assert(m.join() === 'UPI', `bank disabled: ${m}`);
    await put({ upiEnabled: false, bankTransferEnabled: false });
    await go('/');
    await page.click('.header-cta');
    await page.waitForSelector('.dm-amounts');
    await page.click('.dm-amount');
    await page.click('.dm .dm-primary');
    await page.waitForSelector('[data-testid=payment-unavailable] a[href="/contact-us?type=Donation%20%2F%20Sponsorship#enquiry"]');
    assert(!(await page.$('.dm-method, .dm-qr')), 'payment options shown with both disabled');
    await page.keyboard.press('Escape');
  } finally {
    await put({});
  }
});

await step('UPI QR code encodes the configured UPI ID, payee and selected amount', async () => {
  await openDialogWithAmount(null, '2500');
  await chooseMethod('UPI');
  await page.waitForSelector('.dm-qr img');
  const uri = await page.$eval('.dm-qr', (e) => e.dataset.upiUri);
  const q = new URL(uri.replace('upi://pay', 'https://x/pay')).searchParams;
  assert(uri.startsWith('upi://pay?'), uri);
  assert(q.get('pa') === TEST_PAYEE.upiId, `pa=${q.get('pa')}`);
  assert(q.get('pn') === TEST_PAYEE.payeeName, `pn=${q.get('pn')}`);
  assert(q.get('am') === '2500.00' && q.get('cu') === 'INR' && q.get('tn') === 'Donation', uri);
  await assertQrEncodes(uri);
  const body = await text('.dm-body');
  assert(body.includes(TEST_PAYEE.upiId) && body.includes('₹2,500') && body.includes(TEST_PAYEE.payeeName), 'details missing');
  assert(/submit your payment reference\/UTR number for verification/.test(body), 'UTR note missing');
  assert(/Awaiting Verification/.test(body), 'status note missing');
  const below = await page.evaluate(() => {
    const qr = document.querySelector('.dm-qr').getBoundingClientRect();
    const id = [...document.querySelectorAll('.dm-details dt')].find((d) => d.textContent === 'UPI ID').getBoundingClientRect();
    return id.top >= qr.bottom;
  });
  assert(below, 'UPI ID is not shown below the QR code');
  await page.click('.dm-details .dm-copy');
  await waitText('.dm-details .dm-copy', /Copied/);
  assert((await clipboard()) === TEST_PAYEE.upiId, 'clipboard does not hold the UPI ID');
  await shot('donation-upi');
});

await step('changing the amount regenerates the QR code', async () => {
  await page.click('.dm-text-btn');
  await page.waitForSelector('.dm-amounts');
  assert((await page.$eval('#dm-custom', (i) => i.value)) === '2500', 'previous amount not kept');
  await (await page.$$('xpath/.//label[contains(@class,"dm-amount")][normalize-space()="₹1,000"]'))[0].click();
  await page.click('.dm .dm-primary');
  await page.waitForSelector('.dm-qr img'); // straight back to the UPI screen
  const uri = await page.$eval('.dm-qr', (e) => e.dataset.upiUri);
  assert(/[?&]am=1000\.00(&|$)/.test(uri) && uri.includes(`pa=${TEST_PAYEE.upiId}`), uri);
  await assertQrEncodes(uri);
  assert((await text('[data-testid=upi-amount]')) === '₹1,000', 'amount label not updated');
  // Back to ₹2,500 for the following steps.
  await page.click('.dm-text-btn');
  await page.waitForSelector('.dm-amounts');
  await type('#dm-custom', '2500');
  await page.click('.dm .dm-primary');
  await page.waitForFunction(() => /am=2500\.00/.test(document.querySelector('.dm-qr')?.dataset.upiUri || ''));
});

await step('bank transfer shows the configured bank details', async () => {
  await page.click('.dm-actions .btn--outline'); // back to method
  await chooseMethod('Bank Transfer');
  await page.waitForSelector('.dm-details--bank');
  const body = await text('.dm-details--bank');
  for (const v of [TEST_PAYEE.accountHolderName, TEST_PAYEE.bankName, TEST_PAYEE.accountNumber, TEST_PAYEE.ifscCode, TEST_PAYEE.branchName, 'Current', TEST_PAYEE.upiId]) {
    assert(body.includes(v), `missing ${v}`);
  }
  assert(/₹2,500/.test(await text('.dm-amount-banner')), 'amount');
  for (const [label, value] of [['Account Number', TEST_PAYEE.accountNumber], ['IFSC Code', TEST_PAYEE.ifscCode], ['Account Holder Name', TEST_PAYEE.accountHolderName]]) {
    await page.click(`.dm-details--bank button[aria-label="Copy ${label}"]`);
    await page.waitForSelector(`.dm-details--bank button[aria-label="${label} copied"]`);
    assert((await clipboard()) === value, `clipboard after copying ${label}`);
  }
  await shot('donation-bank');
});

await step('donation confirmation form validates and returns a reference ID', async () => {
  await page.click('.dm .dm-primary');
  await page.waitForSelector('form[aria-label="Donation payment details"]');
  assert((await page.$eval('#dm-amount', (e) => [e.value, e.readOnly])).join() === '₹2,500,true', 'amount not read-only/pre-filled');
  await page.click('.dm .dm-primary');
  await page.waitForSelector('#dm-donorName-error');
  for (const id of ['dm-mobile-error', 'dm-email-error', 'dm-transactionReference-error', 'dm-consent-error']) assert(await page.$(`#${id}`), `no ${id}`);
  assert(!(await page.$('#dm-city-error, #dm-state-error, #dm-message-error')), 'optional field marked invalid');
  assert((await page.$eval('#dm-paymentMethod', (e) => [e.value, e.readOnly])).join() === 'Bank Transfer,true', 'method not read-only');
  assert(/Bank Transaction Reference \/ UTR Number/.test(await text('label[for=dm-transactionReference]')), 'bank UTR label');
  assert((await text('label.consent span')) === "I confirm that I have transferred the donation amount to the Foundation's official account.", 'consent text');
  await type('#dm-donorName', 'Automated Donor');
  await type('#dm-mobile', '9811100001');
  await type('#dm-email', 'not-an-email');
  await type('#dm-city', 'Lucknow');
  await type('#dm-state', 'Uttar Pradesh');
  await type('#dm-transactionReference', utrBank);
  await page.click('#dm-consent');
  await page.click('.dm .dm-primary');
  await page.waitForSelector('#dm-email-error');
  await type('#dm-email', `e2e.bank.${stamp}@example.com`);
  await page.click('.dm .dm-primary');
  await page.waitForSelector('[data-testid=donation-ref]', { timeout: 10000 });
  const ref = await text('[data-testid=donation-ref]');
  assert(/^SWF-DNT-\d{4}-\d{5}$/.test(ref), ref);
  donationRefs.push(ref);
  const done = await text('.dm-done');
  assert(/Awaiting Verification/.test(done), 'status');
  assert(!/payment (was )?successful|payment verified/i.test(done), 'claims success');
  await shot('donation-success');
  const rec = await apiCall('GET', `/api/donation-payments/${ref}`);
  const d = rec.body.data;
  assert(d.status === 'Awaiting Verification' && d.amount === 2500 && d.paymentMethod === 'Bank Transfer' && d.city === 'Lucknow' && d.state === 'Uttar Pradesh' && d.email === `e2e.bank.${stamp}@example.com` && d.transactionReference === utrBank && d.verifiedAt === null, JSON.stringify(d).slice(0, 300));
  await page.click('.dm-done .dm-primary');
  await page.waitForFunction(() => !document.querySelector('.dm'));
});

await step('visitor completes a ₹500 UPI donation; duplicate UTR is refused', async () => {
  await openDialogWithAmount('₹500');
  await chooseMethod('UPI');
  await page.waitForSelector('.dm-qr img');
  await page.click('.dm .dm-primary');
  await page.waitForSelector('#dm-donorName');
  assert(/UPI Transaction ID \/ UTR Number/.test(await text('label[for=dm-transactionReference]')), 'UPI UTR label');
  assert((await page.$eval('#dm-paymentMethod', (e) => e.value)) === 'UPI', 'method');
  await type('#dm-donorName', 'Automated UPI Donor');
  await type('#dm-mobile', '9811100002');
  await type('#dm-email', `e2e.upi.${stamp}@example.com`);
  await type('#dm-transactionReference', utrUpi);
  await type('#dm-message', 'Automated test – please ignore');
  await page.click('#dm-consent');
  await page.click('.dm .dm-primary');
  await page.waitForSelector('[data-testid=donation-ref]', { timeout: 10000 });
  donationRefs.push(await text('[data-testid=donation-ref]'));
  await page.click('.dm-done .dm-primary');
  // Same UTR again → friendly server error, nothing stored.
  await openDialogWithAmount('₹500');
  await chooseMethod('UPI');
  await page.waitForSelector('.dm-qr img');
  await page.click('.dm .dm-primary');
  await page.waitForSelector('#dm-donorName');
  await type('#dm-donorName', 'Automated UPI Donor');
  await type('#dm-mobile', '9811100002');
  await type('#dm-email', `e2e.upi.${stamp}@example.com`);
  await type('#dm-transactionReference', utrUpi);
  await page.click('#dm-consent');
  await page.click('.dm .dm-primary');
  await waitText('.dm .alert--error', /already been submitted/);
  await page.click('.dm .dm-close');
});

await step('admin finds a donation, verifies it from the list (recorded with admin + time)', async () => {
  await go(`/admin/donation-payments?search=${donationRefs[0]}`);
  await waitText('table', new RegExp(donationRefs[0]));
  await shot('admin-donations');
  await page.click(`button[aria-label="Verify ${donationRefs[0]}"]`);
  await page.waitForSelector('.modal');
  await page.click('.modal__foot .btn:not(.btn--outline)');
  await waitText('.toast', /marked Verified/);
  const r = (await apiCall('GET', `/api/donation-payments/${donationRefs[0]}`)).body.data;
  assert(r.status === 'Verified' && r.verifiedByName && r.verifiedAt, 'verified fields');
  assert(r.statusHistory.at(-1).to === 'Verified' && r.statusHistory.at(-1).byName && r.statusHistory.at(-1).at, 'history');
});

await step('admin rejects a donation from its detail page with a note', async () => {
  await go(`/admin/donation-payments/${donationRefs[1]}`);
  await waitText('dl.dl', new RegExp(utrUpi));
  await waitText('dl.dl', /₹500/);
  const [btn] = await page.$$('xpath/.//button[contains(normalize-space(), "Reject payment")]');
  await btn.click();
  await page.waitForSelector('#decision-note');
  await page.type('#decision-note', 'Automated test: no matching credit.');
  await page.click('.modal__foot .btn--danger');
  await waitText('.toast', /[Mm]arked Rejected/);
  await waitText('.timeline', /Rejected/);
  const r = (await apiCall('GET', `/api/donation-payments/${donationRefs[1]}`)).body.data;
  assert(r.status === 'Rejected' && r.notes.at(-1).text.includes('no matching credit') && r.statusHistory.at(-1).byName, 'reject not saved');
});

await step('donation filters and CSV export work', async () => {
  await go('/admin/donation-payments?status=Rejected&paymentMethod=UPI');
  await waitText('table', new RegExp(donationRefs[1]));
  assert(!(await text('table')).includes(donationRefs[0]), 'filter leak');
  const csv = await page.evaluate(async () => (await fetch('/api/donation-payments/export?paymentMethod=Bank%20Transfer', { credentials: 'include' })).text());
  assert(csv.includes(donationRefs[0]) && csv.includes('UTR / Reference'), 'csv');
});

await step('mobile and tablet: donation dialog opens from the menu and fits the screen', async () => {
  for (const w of [360, 768]) {
    await page.setViewport({ width: w, height: 760 });
    await go('/');
    if (w < 1100) {
      await page.click('.menu-toggle');
      await page.waitForSelector('#mobile-nav button.btn--gold');
      await page.click('#mobile-nav button.btn--gold');
    }
    await page.waitForSelector('.dm-amounts');
    await sleep(450); // let the entrance animation finish
    const fit = await page.$eval('.dm', (e) => ({ over: e.scrollWidth > e.clientWidth + 1, right: e.getBoundingClientRect().right <= window.innerWidth }));
    assert(!fit.over && fit.right, `dialog overflows at ${w}px`);
    await page.click('.dm-amount');
    await page.click('.dm .dm-primary');
    await chooseMethod('UPI');
    await page.waitForSelector('.dm-qr img');
    await sleep(450);
    await shot(`donation-upi-${w}`);
    assert(await page.$eval('.dm', (e) => e.scrollWidth <= e.clientWidth + 1), `QR step overflows at ${w}px`);
    await page.keyboard.press('Escape');
  }
  await page.setViewport({ width: 1366, height: 900 });
});

await step('donation settings restored', async () => {
  const keys = Object.keys(TEST_PAYEE);
  const body = Object.fromEntries(keys.map((k) => [k, originalSettings[k]]));
  const r = await apiCall('PUT', '/api/admin/donation-settings', body);
  assert(r.status === 200, JSON.stringify(r.body));
});

await step('admin edits contact details and the public site updates', async () => {
  await go('/admin/content');
  await page.waitForSelector('#a-phone');
  await type('#a-phone', '+91 00000 E2E');
  await page.click('.panel__body button[type=submit]');
  await waitText('.toast', /Contact details saved/);
  await go('/contact-us');
  await waitText('.contact-list', /\+91 00000 E2E/);
  await go('/admin/content');
  await page.waitForSelector('#a-phone');
  await page.click('#a-phone', { count: 3 });
  await page.keyboard.press('Backspace');
  await page.click('.panel__body button[type=submit]');
  await waitText('.toast', /Contact details saved/);
});

await step('content validation rejects a non-Google map URL', async () => {
  await go('/admin/content');
  await page.waitForSelector('#a-mapEmbedUrl');
  await type('#a-mapEmbedUrl', 'https://evil.example/maps');
  await page.click('.panel__body button[type=submit]');
  await waitText('.field-error', /Google Maps embed/);
});

await step('admin creates, hides and deletes an FAQ (CMS round-trip)', async () => {
  await go('/admin/faqs');
  const [add] = await page.$$('xpath/.//button[contains(normalize-space(),"Add FAQ")]');
  await add.click();
  await page.waitForSelector('#a-question');
  await page.type('#a-question', `E2E question ${stamp}?`);
  await page.type('#a-answer', 'E2E answer text.');
  await page.click('.modal__foot button[type=submit]');
  await waitText('.toast', /FAQ created/);
  await go('/contact-us');
  await waitText('.accordion', new RegExp(`E2E question ${stamp}`));
  await go('/admin/faqs');
  await page.waitForSelector('tbody tr');
  const [del] = await page.$$(`xpath/.//button[@aria-label="Delete FAQ: E2E question ${stamp}?"]`);
  await del.click();
  await page.click('.modal__foot .btn--danger');
  await waitText('.toast', /FAQ deleted/);
});

await step('admin toggles a service and it disappears publicly', async () => {
  await go('/admin/services');
  await page.waitForSelector('input[aria-label="Published: Mobility Aids"]');
  await page.click('input[aria-label="Published: Mobility Aids"]');
  await waitText('.toast', /hidden/);
  const r = await apiCall('GET', '/api/services/mobility-aids');
  // signed-in editor without includeInactive still sees public view → 404
  assert(r.status === 404, `status ${r.status}`);
  await page.click('input[aria-label="Published: Mobility Aids"]');
  await waitText('.toast', /published/);
});

await step('admin deletes the test enquiry with confirmation', async () => {
  await go(`/admin/enquiries/${enquiryId}`);
  await page.waitForSelector('.page-head .btn--danger');
  await page.click('.page-head .btn--danger');
  await page.waitForSelector('[role=dialog]');
  await Promise.all([page.waitForFunction(() => location.pathname === '/admin/enquiries'), page.click('.modal__foot .btn--danger')]);
  const r = await apiCall('GET', `/api/enquiries/${enquiryId}`);
  assert(r.status === 404, 'still exists');
});

await step('cleanup volunteer and donation test records', async () => {
  // Donation payment records have no delete endpoint by design – remove only the ones this run created.
  if (donationRefs.length) {
    const { default: mongoose } = await import('mongoose');
    const { env } = await import('../backend/config/env.js');
    const conn = await mongoose.createConnection(process.env.E2E_MONGODB_URI || env.MONGODB_URI).asPromise();
    const res = await conn.collection('donations').deleteMany({ donationReferenceId: { $in: donationRefs }, donorName: /^Automated / });
    await conn.close();
    assert(res.deletedCount === donationRefs.length, `deleted ${res.deletedCount}/${donationRefs.length}`);
  }
  assert((await apiCall('DELETE', `/api/volunteers/${volunteerId}`)).status === 200, 'volunteer');
  assert((await apiCall('DELETE', `/api/donations/${donationId}`)).status === 200, 'donation');
});

await step('admin logs out and the session is invalidated', async () => {
  await go('/admin');
  await page.waitForSelector('.admin-user button');
  await Promise.all([page.waitForFunction(() => location.pathname === '/admin/login'), page.click('.admin-user button')]);
  const r = await apiCall('GET', '/api/auth/me');
  assert(r.status === 401, `status ${r.status}`);
});

await browser.close();

// ---------------------------------------------------------------- Report
// Expected 401/404/409/400 responses from deliberate negative tests are not console errors of the app.
const unexpected = consoleErrors.filter(
  (e) => !/status of (400|401|404|409)/.test(e)
);
console.log(`\nConsole errors (unexpected): ${unexpected.length}`);
unexpected.slice(0, 20).forEach((e) => console.log('  - ' + e));

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} steps passed`);
process.exit(failed.length || unexpected.length ? 1 : 0);
