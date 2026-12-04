# Shuleen Welfare Foundation – Website

A full-stack website for **Shuleen Welfare Foundation**: a public site with all eight content pages taken from the official content document, and a secure admin panel for managing enquiries, volunteers, donation enquiries and website content.

| Layer    | Technology |
|----------|------------|
| Frontend | React 19, React Router 7, Vite 7, plain CSS design system, Lucide icons, self-hosted fonts (Fraunces + Inter) |
| Backend  | Node.js (≥ 20), Express 5, Mongoose 8, Zod 4 validation |
| Database | MongoDB (6 or newer) |
| Auth     | JWT in an `httpOnly`, `SameSite=Strict` cookie, bcrypt password hashing, role-based access |
| Tests    | `node:test` + Supertest (API), puppeteer-core with real Chrome (E2E) |

---

## 1. Project structure

```
shuleen-welfare-foundation/
├── .env.example               # all configuration (copy to .env)
├── package.json               # npm workspaces + root scripts
├── tests/e2e.mjs              # browser end-to-end suite (45 steps)
├── backend/
│   ├── server.js              # starts DB connection + HTTP server
│   ├── app.js                 # Express app (security middleware, routes, optional static frontend)
│   ├── config/                # env loading, DB connection, shared constants/enums
│   ├── models/                # Admin, Enquiry, Volunteer, DonationEnquiry, Service, FAQ, WebsiteContent, Counter
│   ├── validators/            # Zod schemas for every request body / query
│   ├── middleware/            # auth (JWT + roles), validation, sanitising, rate limits, errors
│   ├── services/              # generic submission service (create / list / search / export …)
│   ├── controllers/           # route handlers
│   ├── routes/                # REST routers
│   ├── data/seedData.js       # official document content (services, FAQs, text blocks)
│   ├── scripts/               # seed.js, createAdmin.js
│   └── tests/api.test.js      # 37 API integration tests
└── frontend/
    ├── index.html
    ├── vite.config.js         # dev proxy /api → backend
    ├── scripts/generate-sitemap.mjs
    ├── public/                # favicon, robots.txt + sitemap.xml (generated at build)
    └── src/
        ├── main.jsx, App.jsx  # providers + routes (admin is code-split)
        ├── content/           # page copy from the official document, navigation
        ├── components/        # layout (Header, Footer), ui, forms
        ├── pages/             # public pages
        ├── admin/             # admin layout, pages, components
        ├── context/           # site content, form options, auth, toasts
        ├── hooks/             # useFetch, useForm, useReveal
        ├── services/api.js    # fetch wrapper
        ├── routes/            # ProtectedRoute
        ├── styles/            # tokens, base, components, layout, forms, admin
        └── assets/images/     # drop photographs here (see §8)
```

---

## 2. Pages

### Public website
| URL | Page | Source in document |
|-----|------|--------------------|
| `/` | Home: hero, introduction, Our Purpose, six focus areas, programme cards, Why Elderly Care Matters, Vision/Mission, Join Our Mission | Page 1 |
| `/about-us` | About, Vision, Mission, six Core Values, Our Approach, Our Commitment | Page 2 |
| `/our-services` | All 4 programme categories and 18 published services with activities (**loaded from the database**) | Page 3 |
| `/our-services/:slug` | Detail page for each service, with related services and an enquiry link | Page 3 |
| `/healthcare` | Primary Healthcare, Vision, Telehealth, Palliative Care, Healthcare Approach, Our Goal | Page 4 |
| `/agecare` | Senior care, Active ageing, Self-help groups, Financial & digital empowerment, Disaster management (3 phases), Resilient communities | Page 5 |
| `/awareness-advocacy` | Workshops, Intergenerational engagement, Rights & policy awareness, Research, Our Goal | Page 6 |
| `/get-involved` | Five ways to get involved, **volunteer registration form**, **donation/sponsorship enquiry form**, transparency commitment | Page 7 |
| `/contact-us` | Contact information, **enquiry form**, map, social links, FAQs (from DB), policy links | Page 8 |
| `/privacy-policy`, `/terms-and-conditions`, `/disclaimer` | Legal pages (**drafts, see §10**) | Footer |
| anything else | 404 page | – |

The header has a sticky main nav, an Our Services dropdown (mouse- and keyboard-accessible, closes on Escape), a mobile drawer and a "Support Our Mission" CTA. Enquiry links can preselect the enquiry type, e.g. `/contact-us?type=CSR%20Partnership#enquiry`.

### Admin panel (`/admin`)
| Page | Roles |
|------|-------|
| Dashboard: stat cards, recent enquiries, enquiries by type, recent volunteers | superadmin, admin |
| Enquiries: search (name / email / phone / ID), filter by status, type and date range, sort, paginate, CSV export, delete with confirmation | superadmin, admin |
| Enquiry detail: all fields, status update with history, internal notes, delete | superadmin, admin |
| Volunteers and Donation Enquiries: same list and detail features | superadmin, admin |
| Donations: donor-reported UPI / bank transfer payments. Search (name, email, mobile, UTR, reference ID), filter by status, payment method and date, CSV export, Verify / Reject with confirmation and optional note, internal notes, status history. Records cannot be deleted | superadmin, admin |
| Donation Settings: UPI ID, payee name, optional UPI description, bank account details, enable/disable each method, QR preview | superadmin |
| Services: add, edit, publish/hide, delete | all roles |
| Website Images: add a Google Drive link (file ID extracted automatically), preview, choose page and section, alt text, description, crop focal point and display order, publish/hide, edit. Save is allowed only when the image loads; duplicates and a second published image in one section are rejected. Only the URL is stored | all roles (delete: superadmin, admin) |
| FAQs: add, edit, publish/hide, delete | all roles |
| Site Content & Contact: contact details, map, social links, home hero, vision/mission, footer | all roles |
| Administrators: create, change role, activate/deactivate, delete | superadmin |
| My Profile: change name and password | all roles |

**Roles:** `superadmin` (everything), `admin` (submissions + content), `editor` (website content only).

---

### Donation flow ("Support Our Mission")
The header button (and **Donate Now** on Get Involved) opens a dialog: amount (₹500 / ₹1,000 / ₹5,000 / ₹10,000 or a custom whole-rupee amount), then UPI / QR code or bank transfer, then the payment details shown, then a form (name, mobile, email; optional city, state and message; read-only amount and method; UTR / reference number; payment date; transfer confirmation), then a reference ID (`SWF-DNT-YYYY-NNNNN`). **Change amount** on the payment screens regenerates the QR code. Only methods that are enabled *and* validly configured are offered; if none are, donors see "Payment details will be updated by the foundation" with a contact link.

* The QR code is generated in the browser from the standard `upi://pay?pa=…&pn=…&am=…&cu=INR&tn=…` link, using **only** the UPI ID and payee name saved in Admin → Donation Settings.
* Until a method is enabled and fully configured, donors see "Payment details will be updated by the foundation" and cannot submit.
* **Submitting a UTR does not confirm a payment.** Every record starts as *Awaiting Verification*. An administrator must match it with the bank / UPI statement and mark it *Verified* or *Rejected*. Each change is stored with the administrator and the time.
* A UTR / reference number can be submitted only once. UPI is limited to ₹1,00,000 per transaction and the site maximum is ₹10,00,000.
* Gateway-ready: each record stores `verificationSource: "manual"` and a snapshot of the payee details shown to the donor. A gateway such as Razorpay can add its own source and webhook-based verification later.

---

## 3. Installation

**Requirements:** Node.js 20+ (tested on 23), npm 10+, MongoDB 6+ (local or MongoDB Atlas).

```bash
cd shuleen-welfare-foundation
npm install                     # installs root, backend and frontend (npm workspaces)
cp .env.example .env            # then edit .env – at minimum MONGODB_URI and JWT_SECRET
```

Generate a strong JWT secret:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Start MongoDB locally (macOS / Homebrew):
```bash
brew services start mongodb-community
```

Load the official content and create the first administrator:
```bash
npm run seed                    # services, FAQs, content blocks (safe to re-run; never overwrites edits)
npm run create-admin            # prompts for name, email and password (role: superadmin)
```
`create-admin` can also read `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `ADMIN_ROLE` from the environment. Running it again for an existing email resets that account's password. `npm run seed -- --force` restores all seeded content to the document text.

---

## 4. Running

### Development (two servers, hot reload)
```bash
npm run dev
```
* Website: http://localhost:5173 (Vite proxies `/api` to the backend)
* API: http://localhost:5050/api/health
* Admin: http://localhost:5173/admin

> Port 5000 is avoided on purpose: macOS uses it for AirPlay Receiver.

You can also run the servers separately with `npm run dev -w backend` and `npm run dev -w frontend`.

### Production (single server)
```bash
npm run build                   # builds frontend/dist and regenerates sitemap.xml + robots.txt
SERVE_FRONTEND=true npm start   # Express serves the API and the built site on PORT
```

---

## 5. Environment variables (`.env.example`)

| Variable | Purpose |
|----------|---------|
| `PORT` | API port (default 5050) |
| `MONGODB_URI` | MongoDB connection string **(required)** |
| `JWT_SECRET` | Token signing secret, ≥ 32 characters in production **(required)** |
| `JWT_EXPIRES_IN` | Session length (default `8h`) |
| `COOKIE_SECURE` | `true` when served over HTTPS. Also enables HSTS and `upgrade-insecure-requests`. Defaults to true in production |
| `TRUST_PROXY` | Number of reverse proxies in front of the app (needed for correct client IPs and rate limits) |
| `CORS_ORIGINS` | Comma-separated allowed origins (only needed if the frontend is on a different origin) |
| `RATE_LIMIT_*`, `SUBMIT_RATE_LIMIT_MAX`, `LOGIN_RATE_LIMIT_MAX` | Rate limits: general API (1000 per 15 min), public form submissions (10 per hour per IP), sign-ins (10 failures per 15 min) |
| `SERVE_FRONTEND`, `FRONTEND_DIST` | Serve the built React app from Express |
| `ADMIN_*` | Optional input for `npm run create-admin` only |
| `VITE_SITE_URL` | Public URL used for canonical links, Open Graph tags and the sitemap |
| `VITE_API_URL` | API origin, only if the API is hosted on a different domain |

No secrets are present in frontend code. Only `VITE_*` variables reach the browser.

---

## 6. REST API

All responses use the shape `{ success, data, message?, meta? }` or `{ success: false, error: { code, message, details? } }`. Validation errors list each failing field in `details`.

### Public
| Method | Endpoint | Notes |
|--------|----------|-------|
| GET | `/api/health` | Server and DB status |
| GET | `/api/options` | Form option lists (enquiry types, volunteer interests …) |
| POST | `/api/enquiries` | Contact/enquiry form. Rate-limited, honeypot, duplicate check |
| POST | `/api/volunteers` | Volunteer registration |
| POST | `/api/donations` | Donation/sponsorship **enquiry** (no payment) |
| GET | `/api/donation-settings` | Donor-facing payment details (only enabled, fully configured methods) |
| POST | `/api/donation-payments` | Donor's payment report (amount, method, UTR, date). Always saved as *Awaiting Verification* |
| GET | `/api/services` | Published services (`?category=healthcare`) |
| GET | `/api/services/:idOrSlug` | Single service |
| GET | `/api/faqs` | Published FAQs |
| GET | `/api/images` | Published website photos placed on a page (URL, alt, page, section, focal point) |
| GET | `/api/content`, `/api/content/:key` | Site content blocks (`contact`, `social`, `home`, `about`, `footer`) |

### Authentication
| Method | Endpoint | Auth |
|--------|----------|------|
| POST | `/api/auth/login` | – (sets the cookie; 5 failures lock the account for 15 minutes) |
| POST | `/api/auth/logout` | Invalidates every token issued to the admin and clears the cookie |
| GET | `/api/auth/me` | Required |
| GET | `/api/auth/session` | Optional (returns 200 with `admin` or `null`) |
| PATCH | `/api/auth/profile` | Required |
| POST | `/api/auth/change-password` | Required (signs out other sessions) |

### Admin: superadmin / admin
| Method | Endpoint |
|--------|----------|
| GET | `/api/admin/dashboard` |
| GET | `/api/enquiries` (`page, limit, search, status, enquiryType, from, to, sort`) |
| GET | `/api/enquiries/export` (same filters → CSV) |
| GET / PATCH / DELETE | `/api/enquiries/:id` (Mongo id or `SWF-ENQ-…`). PATCH body: `{ status?, note? }` |
| GET / GET export / GET :id / PATCH / DELETE | `/api/volunteers…` (filters: `interest, availability`) |
| GET / GET export / GET :id / PATCH / DELETE | `/api/donations…` (filters: `contributionInterest, programmePreference`) |
| GET / GET export / GET :id / PATCH | `/api/donation-payments…` (filters: `status, paymentMethod, from, to, search`). PATCH `{ status?: "Awaiting Verification" \| "Verified" \| "Rejected", note? }`. No DELETE |

### Admin: any role
| Method | Endpoint |
|--------|----------|
| GET | `/api/admin/meta` (enumerations for admin forms) |
| POST, PATCH, DELETE | `/api/services`, `/api/services/:id` |
| POST, PATCH, DELETE | `/api/faqs`, `/api/faqs/:id` |
| POST, PATCH | `/api/images`, `/api/images/:id`: Google Drive links or file IDs only, normalised to `https://drive.google.com/thumbnail?id=<FILE_ID>&sz=w1600`; the server verifies the file is publicly viewable (422 otherwise). DELETE: superadmin and admin only |
| PUT | `/api/content/:key` |
| GET | `/api/services?includeInactive=true`, `/api/faqs?includeInactive=true`, `/api/images?includeInactive=true` |

### Superadmin only
`GET/POST /api/admin/users`, `PATCH/DELETE /api/admin/users/:id`, `GET/PUT /api/admin/donation-settings`

---

## 7. Database models

| Model | Key fields | Notes |
|-------|-----------|-------|
| **Admin** | name, email (unique), password (bcrypt, hidden), role, isActive, tokenVersion, failedLoginAttempts, lockUntil, lastLoginAt | `tokenVersion` enables server-side logout |
| **Enquiry** | enquiryId (`SWF-ENQ-YYYY-NNNNN`, unique), fullName, mobile, email, city, state, enquiryType, subject, message, preferredContact, consent + consentAt, status, notes[], statusHistory[] | Indexed by createdAt, status, type, email, mobile |
| **Volunteer** | volunteerId (`SWF-VOL-…`), fullName, mobile, email, location, areasOfInterest[], skills, availability, message, consent, status, notes[], statusHistory[] | |
| **DonationEnquiry** | donationId (`SWF-DON-…`), donorName, organisation, email, phone, contributionInterest, programmePreference, preferredContact, message, consent, status, notes[] | Expression of interest only |
| **Donation** | donationReferenceId (`SWF-DNT-…`), donorName, mobile, email (required), city, state, amount (whole ₹), paymentMethod, transactionReference (unique), paymentDate, message, consent, status, verifiedBy/verifiedByName/verifiedAt, verificationSource, paidTo snapshot, notes[], statusHistory[] | A donor's report of a manual payment |
| **DonationSettings** | single document: upiEnabled, upiId, payeeName, transactionNote, bankTransferEnabled, accountHolderName, bankName, accountNumber, ifscCode, branchName, accountType, showUpiOnBankTransfer, updatedBy | No secrets, only what donors need to see |
| **Service** | slug (unique), category, title, summary, activities[], icon, order, isActive | Seeded with the 18 document services plus Animal Welfare (its own `animals` category; seed step 5 adds it to databases seeded earlier). Mental Health has been removed: it is not seeded, and any stored record is never served, listed in the admin or re-created (`REMOVED_SERVICE_SLUGS`) |
| **FAQ** | question, answer, order, isActive | Seeded with the 5 document FAQs |
| **SiteImage** | url (unique, Drive thumbnail URL), driveFileId (unique), title, alt, description, page, section (both null = library), position (crop focal point), order, isActive, updatedBy | Image **URLs only**: files stay in Google Drive. One published image per page section. Seeded with 19 records: 7 displayed, 6 in the library, and 6 caregiving video frames unpublished pending approval |
| **WebsiteContent** | key (unique: contact, social, home, about, footer), value, updatedBy | Each key's shape is validated |
| **Counter** | `_id` (prefix-year), seq | Atomic sequence for human-readable IDs |

Submissions also store a one-way HMAC of the submitter IP and the browser user-agent for abuse tracking. Neither is ever returned by the API.

*Design note:* a separate `ContactMessage` collection was deliberately **not** created, because the contact form is the enquiry form (its "General Enquiry" type covers general messages). Contact details are managed through `WebsiteContent.contact`.

---

## 8. Content and images

* **Official text** lives in `backend/data/seedData.js` (editable in the CMS) and `frontend/src/content/pages.js` (programme pages 4–7). Wording follows the document. Initiatives the document calls "proposed" are labelled that way.
* **Contact details are blank on purpose.** The document only has `[Insert …]` placeholders, so the site shows clearly marked placeholders (e.g. "[Official contact number – to be added]"). Fill them in at **Admin → Site Content & Contact**, including the Google Maps embed URL and social links.
* **Photographs** come from the foundation's Google Drive folder and are managed at **Admin → Website Images**. Only the image URL and metadata are stored in MongoDB; the files stay in Drive and must be shared as "Anyone with the link – Viewer". Paste a Drive share link: the file ID is extracted, the image is previewed, and it can only be saved once it loads. The server also checks that Google serves the file publicly. Links are stored as Drive's thumbnail endpoint (`https://drive.google.com/thumbnail?id=<FILE_ID>&sz=w1600`), which serves the image itself and is derived from the permanent file ID. Photo review and placement decisions are in `docs/SWF_IMAGE_INVENTORY_AND_QA_REPORT.md`.

  Each image is placed by **page + section** (`IMAGE_SECTIONS` in `backend/config/constants.js`; service detail pages use the service slug as the section). Each section shows at most one published image.
  * **Main positions** (Home hero and introduction, About introduction, Healthcare approach, Agecare self-help groups, Awareness goal, Get Involved volunteer) show a designed illustrated panel when no image is published or the image fails to load. A bundled file in `frontend/src/assets/images/` named `hero`, `community`, `about`, `healthcare`, `agecare`, `awareness` or `volunteer` is still used as a fallback before the panel.
  * **Additional positions** (each Healthcare, Agecare and Awareness programme block, Agecare disaster management, Get Involved donations, Contact Us, and every service detail page) render **nothing** until an image is published, so pages never show empty frames.

  Use only photos the Foundation has the rights, and the subjects' consent, to publish.
* **Logo:** `frontend/src/components/ui/Logo.jsx` and `frontend/public/favicon.svg` contain a simple placeholder mark. Replace them with the official logo.

---

## 9. Security measures

* Server-side Zod validation on every input. Unknown fields are stripped, HTML tags are removed from text, and lengths and enums are enforced.
* NoSQL-injection protection: Mongoose `sanitizeFilter`, `$`- and dot-key stripping on request bodies, and the "simple" query parser (no nested query objects).
* Passwords hashed with bcrypt (12 rounds). Strong password policy. Account lockout after 5 failed sign-ins.
* JWT in an `httpOnly`, `SameSite=Strict` cookie scoped to `/api` (not readable by JavaScript, so XSS cannot steal it; protected against CSRF). Server-side invalidation on logout, password change and deactivation.
* Role-based authorisation on every admin endpoint.
* Helmet security headers, including a strict Content-Security-Policy (only Google Maps is allowed as a frame source).
* CORS allow-list, request body limit (50 kb), `Cache-Control: no-store` on API responses.
* Rate limiting (general, form submissions, sign-in). Spam protection with a honeypot field and duplicate-submission detection.
* CSV export protects against spreadsheet formula injection.
* Generic error messages in production (no stack traces). The admin panel is excluded from search engines (`robots.txt` and `noindex`).

---

## 10. Testing

```bash
npm test                        # backend API tests (needs MongoDB; uses a separate swf_test database)
npm run dev                     # in another terminal, for E2E
E2E_ADMIN_EMAIL=you@org E2E_ADMIN_PASSWORD='…' npm run test:e2e
```
The E2E suite uses an installed Chrome (`CHROME_PATH` to override) and can run against a production build with `E2E_BASE_URL`. It cleans up every record it creates. Restart the API before re-running it, because each run makes public form submissions that count toward the 10-per-hour limit.

**Latest results**

* **API: 37/37 passed.** Covers health and security headers, services/FAQs/content, enquiry validation, HTML stripping, NoSQL injection, honeypot, duplicates, auth required, RBAC, search/filter/pagination, status and note updates with history, CSV export, dashboard, deletion, volunteers, donations (no payment), wrong password, cookie flags, tampered token, lockout, logout invalidation, session probe, FAQ/service/content CMS, URL and map validation, admin-user management, password change.
* **E2E (real Chrome): 45/45 passed, against both the dev server and the production build, with 0 unexpected console errors.** Covers all 12 public pages (single `<h1>`, unique title, meta description, no broken images); all 19 services loaded from the API; 404 handling; desktop nav with active state; services dropdown by mouse and keyboard; header CTA; hero buttons; every internal link resolving; mobile menu; no horizontal overflow at 360/768/1024 px; enquiry form validation and focus management; preselected enquiry type; enquiry, volunteer and donation submissions; duplicate handling; admin redirect when signed out; 401 for anonymous API calls; wrong password; sign-in with return to the original page; search by ID; filters; status update and note; CSV export; volunteer and donation views; contact details edited in the CMS appearing on the public site; map URL validation; FAQ create and delete round-trip; service hide/publish; delete with confirmation; logout invalidating the session.

---

## 11. Deployment

### Option A: single server (VPS, Render, Railway, etc.)
1. Create a MongoDB database (for example MongoDB Atlas) and set `MONGODB_URI`.
2. Set `NODE_ENV=production`, `JWT_SECRET`, `SERVE_FRONTEND=true`, `COOKIE_SECURE=true`, `TRUST_PROXY=1` (behind a proxy or load balancer) and `VITE_SITE_URL=https://your-domain`.
3. Build command: `npm ci && npm run build`. Start command: `npm start`.
4. Once: `npm run seed` and `npm run create-admin`.
5. Serve over HTTPS (the platform's TLS, or Nginx/Caddy in front of `PORT`).

Example Nginx block:
```nginx
server {
  server_name your-domain.org;
  location / { proxy_pass http://127.0.0.1:5050; proxy_set_header Host $host;
               proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for; proxy_set_header X-Forwarded-Proto $scheme; }
}
```
Use a process manager such as `pm2 start backend/server.js --name swf` with `NODE_ENV=production`.

### Option B: separate frontend and API
Deploy `frontend/dist` to any static host with an SPA fallback to `index.html`. Build it with `VITE_API_URL=https://api.your-domain.org`. On the API, set `CORS_ORIGINS=https://your-domain.org`. Keep both on the same parent domain: the admin cookie is `SameSite=Strict`, so a reverse proxy that serves `/api` from the same origin is simplest.

After deployment, submit `https://your-domain/sitemap.xml` to Google Search Console.

---

## 12. Still needed from the Foundation

| Item | Where to add it |
|------|-----------------|
| Registered office address, phone, WhatsApp, email, working hours, website URL | Admin → Site Content & Contact |
| Google Maps embed URL | Admin → Site Content & Contact |
| Facebook, Instagram, LinkedIn, YouTube links | Admin → Site Content → Social media |
| Official logo | `Logo.jsx`, `favicon.svg` |
| Photographs for Healthcare, Awareness and Agecare. The Drive folder has no matching photos; 6 caregiving video frames await approval (see `docs/SWF_IMAGE_INVENTORY_AND_QA_REPORT.md`) | Admin → Website Images |
| Legal review of the Privacy Policy, Terms & Conditions and Disclaimer (currently drafts, marked as such on each page), plus the governing jurisdiction and "last updated" date | `frontend/src/pages/Legal.jsx` |
| Foundation UPI ID and registered payee name | Admin → Donation Settings (superadmin). Until then donors see "Payment details will be updated by the foundation" |
| Bank account details: account holder, bank, account number, IFSC, branch, account type | Admin → Donation Settings |
| Payment gateway credentials and donation legal details (e.g. registration, 80G / tax-exemption details for receipts) | Manual UPI / bank transfer with admin verification is implemented. A gateway (Razorpay, PayU …) can be added once verified credentials are available |
| Optional: email notifications for new enquiries (SMTP credentials) | Can be added in `backend/services/` |
| Optional: CAPTCHA (e.g. Cloudflare Turnstile) if spam appears despite the honeypot and rate limits | – |
