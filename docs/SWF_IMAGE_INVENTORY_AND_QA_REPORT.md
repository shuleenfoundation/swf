# SWF – Google Drive Image Inventory and Website QA Report

Date: 30 November 2026 · Branch: `feature/swf-google-drive-images-qa`

Source folder: <https://drive.google.com/drive/folders/12kSlMn430cbQafKgjz5mNBNIc-9QtaNp>

## Summary

| | |
|---|---|
| Files in the folder | 50 (36 images, 14 videos, no subfolders). The listing was cross-checked with Drive's embedded folder view. |
| Images reviewed | **36**, each opened and inspected individually |
| Suitable for public display | **24** (21 field photos, 1 group photo, 1 collage, 1 logo) |
| Stored in MongoDB (URL only) | **13**: 4 displayed on the website, 9 in the CMS library |
| Suitable near-duplicates (not stored) | **9** field photos. #4 is also a near-duplicate, of #3, but is counted under unsuitable. |
| Unsuitable for public display | **12**: award posters and ads for a different business, a social-media screenshot, unidentified portraits, third-party ceremony photos |
| Suitable but not used | **2**: logo (#7) and collage (#9) |
| Total | 13 stored + 9 near-duplicates + 2 unused + 12 unsuitable = **36** |
| Sharing permission | All 36 images can be fetched publicly ("Anyone with the link"). **No permissions were changed.** |
| Videos | 14 `.mp4` files are listed below but were outside this image task, so they were not reviewed or integrated |

## How the images are served

```
Google Drive file → https://drive.google.com/thumbnail?id=<FILE_ID>&sz=w1600
                 → MongoDB (SiteImage: URL + metadata only)
                 → GET /api/images → React PhotoFrame <img>
```

* A Drive share link (`/file/d/<id>/view`) opens an HTML viewer page, not an image, so it can't be used in `<img>`. `uc?export=view` returns the full-size original, which is 5.5 MB for some of these photos, so it was rejected.
* The `thumbnail?id=…&sz=w1600` endpoint returns the image itself (`image/jpeg` or `image/png`, HTTP 200), resized to at most 1600 px wide. It redirects to `lh3.googleusercontent.com/d/<id>=w1600`. The URL comes from the **permanent file ID**, so it has no expiring token and needs no API key or credentials. Every stored URL was fetched successfully and checked in real `<img>` elements in Chrome.
* **Limitation:** this endpoint is widely used but not formally documented by Google. Images stop loading if a file's sharing is turned off or the file is deleted. When that happens, the site falls back to the existing designed placeholder panel (tested by forcing a 403), and the admin preview reports the problem. If Google ever changes the endpoint, the supported fallback is a backend proxy using the Drive API with a server-side key. That was not needed because public access works.
* The production API's CSP already allows `img-src https:`, and the Vercel frontend sets no CSP, so no security headers were loosened.
* No image files, base64 or binary data are stored in MongoDB or the repository.

## Placement decisions

The existing site already had 7 photo positions (`PhotoFrame` slots), each showing a designed panel. Images were placed only where the photo genuinely matches the section, and the layout was not changed.

| Slot | Page and section | Frame | Image | Reason |
|---|---|---|---|---|
| `hero` | Home: Hero | 4:5 arch | #21 IMG-20261129-WA0034 | An elderly couple receiving a Shuleen blanket pack from a volunteer. This matches the hero's message "a senior citizen receiving care". |
| `community` | Home: About the Foundation | 4:3 | #31 IMG-20261129-WA0056 | The only landscape field photo, so it fits the 4:3 frame without cropping out people. Shows volunteers distributing to a family. |
| `about` | About Us: Introduction | 4:3 | #11 file_…28d48208….png | Group photo of volunteers with elderly villagers and families, the best "who we are" image |
| `volunteer` | Get Involved: Become a Volunteer | 4:3 | #22 IMG-20261129-WA0035 | A volunteer handing supplies to an elderly man, which directly illustrates volunteering |
| `healthcare` | Healthcare: Our Healthcare Approach | 16:10 | **none** | No photo shows a health camp, doctor or medical activity. Using a blanket distribution here would misrepresent the programme. |
| `agecare` | Agecare: Elder Self-Help Groups | 16:9 | **none** | No photo shows a self-help group meeting |
| `awareness` | Awareness: Our Goal | 16:10 | **none** | No photo shows a workshop or intergenerational activity |

Our Services, the service detail pages, Contact Us and the legal pages have no photo positions. Adding new ones would be a design change, so none were added. The 9 library photos are available in **Admin → Images** for any slot. Because there are far more suitable distribution photos than slots, showing more of them would need a new gallery section, which is recommended but not built (see "Outstanding").

## Image inventory

Image URL for every file: `https://drive.google.com/thumbnail?id=<Drive file ID>&sz=w1600`.

Dimensions are as served by Drive at up to 4000 px. Originals larger than 4000 px are reported at the 4000 px cap.

Status key:
* **Displayed:** stored in MongoDB and shown on the page listed.
* **Library:** stored in MongoDB, not assigned to a page.
* **Near-dup:** near-duplicate of the image named, not stored.
* **Not suitable:** see the reason.

| # | Filename | Drive file ID | Size (px) | What the image shows | Public use? | Status, page and section |
|---|---|---|---|---|---|---|
| 1 | Dipali Mendhe.jpg | 1YLnVL1BpYJyNhzLqh-GYfUlKtQ3y2knO | 3375×3375 | "AIWAA – All India Women Achievers Awards" nominee poster for Dipali Mendhe, describing her as founder of *Shulin Home Caretaker Services*, Nagpur | No | Not suitable. Third-party award promotion for a different organisation. The award isn't in the approved content. |
| 2 | DSC05688.JPG | 1T1ntM4F_XTdrQWj2Kkb8YyuarvP-B0Ef | 4000×2667 | Stage at a "Be The Change Foundation" state-level award ceremony 2026 (Marathi banner), with people photographing the stage | No | Not suitable. A third-party event, not a foundation activity. |
| 3 | DSC05689.JPG | 18srwEqyMnFX7xlgeovm6KiUzhGLSjwXx | 4000×2667 | Two women and a man on stage with a certificate and plaque at the same ceremony | No | Not suitable. Third-party award, not in the approved content. |
| 4 | DSC05690 (1).JPG | 1MXLeI5Xg1XgW2It95-n4CKFJrBkIFeSW | 4000×2667 | Same moment as #3 | No | Near-dup of #3, and not suitable |
| 5 | file_00000000a2448208ac8047599802755a.png | 1SsVbmufg2sKHZpduZzUmnbhv9fQQ3JRC | 1080×1457 | Studio portrait of a man in a black suit | Needs confirmation | Not used. The person's name and role are unknown, and the site has no team section. |
| 6 | file_00000000a6548208a9b687b0f6b70a03.png | 14DwGzggfecD7DBcdZ5iUAJWd1a2kVyag | 1254×1254 | Hindi promotional graphic "शुलिन के लिए गर्व का पल" (a proud moment for Shulin) for the Maharashtra Gun Gaurav Samman 2026, showing trophies and certificates for *Shulin Home Health Caretaker Services* | No | Not suitable. A different brand's award promotion. |
| 7 | file_00000000ca5882089e09d3644f7f167c.png | 1Mq7fRWC0tzfDr8_wsHUShr9xy-yDFZAT | 1254×1254 | Shuleen Welfare Foundation logo: a tree, an elderly couple and pets, with the Hindi tagline "हमारी सेवा आपके, अपनो के लिए" | Yes (branding) | Suitable but not used. Changing the header or footer logo was out of scope. Recommended as the official logo source (README §12). |
| 8 | file_000000002a4c8208923e80d623f24d2c.png | 1WYuwftk17OVW8YY3g5HQlrstysahMBeC | 1024×1536 | "Proud Moment for SHULIN" poster for the Maharashtra Gun Gaurav Award 2026, with a phone number and social handles | No | Not suitable. A different brand, with commercial contact details. |
| 9 | file_000000006e2882088b76c5c8f7159ab1.png | 1sEKQt5BdXjGWwbxAV0c__4Hs4M_O4Vjl | 1536×1024 | Collage of three blanket-distribution photos | Yes | Suitable but not used. It's a composite that repeats individual photos, which crop better on their own. |
| 10 | file_0000000020a0821199babdea1f7f50d0.png | 1jhAsxECJ1-4i8vN7wWIK7_STjCCsqXtv | 1024×1536 | Advertisement for *Shulin Home Care Taker Services* ("More Than Care, It's Family"), with a phone number | No | Not suitable. A commercial advertisement for a different business. |
| 11 | file_0000000028d48208856b7f659a29cb46.png | 1hqxVsr34WlTnovxnegx18hs_G9uuOjck | 1195×1316 | Group photo: foundation volunteers with elderly villagers and families holding Shuleen blanket packs in a sugarcane field | Yes | **Displayed: About Us, Introduction** |
| 12 | file_0000000066c08208be801604c14a954b.png | 1TqwHyJtIJWFHcoCUjsMdNUoIaBwryQVo | 1086×1448 | Studio portrait of a young man in a black jacket | Needs confirmation | Not used. Identity and role unknown. |
| 13 | file_0000000005988208b4046faf99b70e90.png | 1L6P-Gu08r8Ak17FDeVhzhf-sSCA9bfW_ | 1024×1536 | Studio portrait of a man in a suit | Needs confirmation | Not used. Identity and role unknown. |
| 14 | file_0000000074788208ace614ad7510486b.png | 1-zqkNQ-1x4TezBNBM3qDs_buxMwMXN0B | 1148×1370 | Studio portrait of a woman in a blazer | Needs confirmation | Not used. Identity and role unknown. |
| 15 | IMG_20261129_165933_592.jpg | 1wjL6Uf01T4_7uP7xzJjSqfMgFTld8ypa | 1080×1920 | Instagram screenshot of a TWELL / AIWAA-2026 magazine feature on Dipali Mendhe, with app interface visible and an "AI content" label | No | Not suitable. A screenshot of a third-party post. |
| 16 | IMG-20261129-WA0022.jpg | 1l_hF2ItAMYBNl1OCFLPapFMmtTOn_Bxh | 3120×4160 | A volunteer handing a Shuleen blanket pack to a woman, with a young man beside her | Yes | Library |
| 17 | IMG-20261129-WA0026.jpg | 1ycqx4e0cV1S6oQnf4pOW2Rljmh1-anr0 | 3120×4160 | A volunteer giving a blanket pack to an elderly man in a turban, with an elderly woman nearby | Yes | **Displayed: Get Involved, Support Our Cause (donations)** |
| 18 | IMG-20261129-WA0027.jpg | 15BZ0Q1D52Hy5D6QIRAKrgB9z5K4CEt8Z | 3120×4160 | A volunteer handing a blanket pack to a woman and a man among harvested sugarcane | Yes | Library |
| 19 | IMG-20261129-WA0029.jpg | 1yPXMIhNHHe5RHsDhvNCw0lVbwv1SCULY | 3120×4160 | Same scene as #16 | Yes | Near-dup of #16. Used temporarily during CMS QA, then removed. |
| 20 | IMG-20261129-WA0033.jpg | 1_-1Sbc0Mx8QbaRN0aE7yev-1MZL86X1M | 3120×4160 | Portrait-orientation shot of the scene in #31 | Yes | Near-dup of #31 |
| 21 | IMG-20261129-WA0034.jpg | 1crLKfoktJHRK8lWOqQJhcN4AsPJ4nwH8 | 3120×4160 | An elderly woman and an elderly man receiving a Shuleen blanket pack from a volunteer | Yes | **Displayed: Home, Hero** |
| 22 | IMG-20261129-WA0035.jpg | 1jog8U0z9cVOHoMrQiIPvMrEt6Xnc9MvJ | 3120×4160 | A volunteer handing a blanket pack to an elderly man, with an elderly woman beside him | Yes | **Displayed: Get Involved, Become a Volunteer** |
| 23 | IMG-20261129-WA0036.jpg | 1rLAYfELuCHdCJ-PDfE551ydXRLfUnuY9 | 3120×4160 | Two volunteers with a farm-worker family during the distribution (wide shot) | Yes | Library |
| 24 | IMG-20261129-WA0046.jpg | 1r5Z6SdBVupkIN8Qy8_ycfyaVqr4AxJp4 | 3120×4160 | Same moment as #21 | Yes | Near-dup of #21 |
| 25 | IMG-20261129-WA0047.jpg | 1u1MxA8uJMdBaFVKXJUjmoWKDfS5gnmSN | 3120×4160 | A volunteer with a woman and a man holding a blanket pack | Yes | Library |
| 26 | IMG-20261129-WA0049.jpg | 1xPcsUTzGM-Gd0oXsMONwro4HZyrkXYG3 | 3024×4032 | A volunteer handing a blanket pack to an elderly woman and a young man | Yes | **Displayed: Support a Senior Citizen service page** |
| 27 | IMG-20261129-WA0050.jpg | 1Ifrv5pIaFPiA9HdwxDPblkVQsvlsmGTm | 3120×4160 | Two volunteers with an elderly man and his family holding a blanket pack | Yes | Library |
| 28 | IMG-20261129-WA0051.jpg | 1j6AhgPN2aV58dzjeU8G_KLnVMTYkGvDB | 3120×4160 | A volunteer giving a blanket pack to a young man and a girl | Yes (includes a minor) | Library. Confirm consent before displaying. |
| 29 | IMG-20261129-WA0054.jpg | 1apzFrVsvGPUHC1V5uhSpgemtrxTr8wdo | 3120×4160 | Two volunteers with an elderly man and a family | Yes | **Displayed: Contact Us, Connect With Us** |
| 30 | IMG-20261129-WA0055.jpg | 1IY_TJWv2m4YBJNXK8cRFk7Z1m6pEOmOT | 3024×4032 | Same group as #29 | Yes | Near-dup of #29 |
| 31 | IMG-20261129-WA0056.jpg | 1uWvfcLleWw2BGnP_Mt9JKD9B80bmGZ8Y | 4000×3000 | Landscape: volunteers handing blanket packs to a farm-worker family in a sugarcane field | Yes | **Displayed: Home, About the Foundation** |
| 32 | IMG-20261129-WA0058.jpg | 113TpbD3yjDUHIw5Kcr1ZhsblN6qw7PvJ | 3024×4032 | Same moment as #26 | Yes | Near-dup of #26 |
| 33 | IMG-20261129-WA0059.jpg | 1RtQLwJUdjhA0sjaBJHJjapbe2vpYjA0s | 3120×4160 | Same scene as #23 | Yes | Near-dup of #23 |
| 34 | IMG-20261129-WA0060.jpg | 1qiqMZkUBUx4Mb3uF1hWF7iOfBbW_KaOO | 3120×4160 | Same moment as #28 | Yes | Near-dup of #28 |
| 35 | IMG-20261129-WA0061.jpg | 1fnI4pKOAigeu-Ove6P6V00Bmyezex8vC | 3120×4160 | Same three people as #18, a moment later | Yes | Near-dup of #18 and #36 |
| 36 | IMG-20261129-WA0062.jpg | 103mC7X5TXdr2WrQxSU7hawU86siTs8W1 | 3120×4160 | Same as #35 | Yes | Near-dup of #35 |

No file was low-resolution for its use. The smallest displayed image (#11, 1195 px wide) fills a frame of about 600 px.

The photos show identifiable beneficiaries, so the foundation should confirm it has their consent to publish (README §8).

**Videos (poster frames reviewed on 30 Nov 2026).** Drive serves each video's poster frame as an image at the same thumbnail endpoint. Frames 1–10 are 356×640 and frames 11–14 are 720×1280.

The caregivers in these videos wear navy uniforms matching the "Shulin Home Care Taker Services" advertisement (#10). The owner chose to store the usable frames **unpublished** until they confirm these show foundation activities and that the people shown have consented.

| Filename | Drive file ID | What the frame shows | Status |
|---|---|---|---|
| VID-20261119-WA0003.mp4 | 1s177DxLxUVtRc4uqQf8VMBS7CGXOXm6u | Caregiver in a mask combing an elderly woman's hair | Unpublished, suggested for Caregiving Support (service) |
| VID-20261119-WA0005.mp4 | 1LcUDf_mbAvD7yboOImycHY5sb6uIc7eJ | Caregiver attending to a seated man with a bandaged leg | Unpublished, suggested for Healthcare › Primary Healthcare |
| VID-20261119-WA0006.mp4 | 1zEHAEy-sHHD3plR6MRb_aLyAMVGQLCZ4 | Caregiver and another woman attending to a bedridden person | Unpublished, suggested for Healthcare › Palliative Care |
| VID-20261119-WA0007.mp4 | 1DpaYL2CyxReYRdhEZnW64jw18dXv46O- | Caregiver making a bed, with the subject unclear | Not stored |
| VID-20261119-WA0008.mp4 | 1paGV3TQLSaSjDB5X0SfY57G0xPc8e0lI | Bedside care, same scene as WA0006 | Not stored (near-duplicate) |
| VID-20261119-WA0011.mp4 | 1hOsVdSEA2p2jzjp_tZqSV7bpvrE4DNAX | Close-up of a caregiver and a woman beside a bed | Not stored (tight crop) |
| VID-20261119-WA0012.mp4 | 1vd8vag4DFmzG1pT-IKXN37bqme6fWjuU | Caregiver assisting an elderly woman, mid-motion | Not stored (blurred) |
| VID-20261119-WA0014.mp4 | 1_urrtoU48JOjBx8JKQ2apSkvMajcJcnW | Bedside care, same scene as WA0006 | Not stored (near-duplicate) |
| VID-20261119-WA0016.mp4 | 1mkwlrAtbSbgZx4JDDSAAaeBCBjLtHH9x | A man speaking to camera (testimonial-style) | Not stored. Identity and context unknown. |
| VID-20261119-WA0017.mp4 | 1EgfmEJTLRGffn0FRBJaOhFaoevBCdYRG | A woman speaking to camera (testimonial-style) | Not stored. Identity and context unknown. |
| VID-20261119-WA0018.mp4 | 1m71fE9UAx9mrE7qTqMsYtWJXWfJ1bo-D | Caregiver assisting an elderly woman seated in her room | Unpublished, suggested for Caregiving Support (service) |
| VID-20261119-WA0019.mp4 | 1_tehAWa8gawezhw0TIEcf4yjQv8txVLT | Caregiver helping an elderly woman in a bedroom | Unpublished, suggested for Agecare › Senior Care |
| VID-20261119-WA0020.mp4 | 1LkZV3f1OnQvxQCzc8GagwdYj2Ojrof0I | Elderly woman walking with a walking frame, caregiver beside her | Unpublished, suggested for Mobility Aids (service) |
| VID-20261119-WA0021.mp4 | 1vAOAD13Nl0BT7Z89p4MD73zgyGGHi_Vp | Blurred close-up of a caregiver's arm | Not stored |

## Implementation

The work extends the existing CMS (same pattern as Services and FAQs). It is not a second CMS.

* **Model:** `backend/models/SiteImage.js` stores the URL, Drive file ID, title, alt text, description, slot, focal point, order, published flag and `updatedBy`. It uses unique indexes on `url` and `driveFileId` (no duplicates), plus a partial unique index on `slot` among published images (one published image per section).
* **API:** `GET /api/images` returns only published, slotted images (public). `POST`, `PATCH` and `DELETE /api/images[/:id]` are for editors and above. Drive share links and bare IDs are normalised server-side by `backend/utils/driveImage.js`. Non-https URLs are rejected.
* **Admin → Images** (`frontend/src/admin/pages/ImagesAdmin.jsx`) lists records by section and shows a live preview at the section's crop ratio. Save is blocked when the image can't be loaded. It also supports publish/hide, edit and delete. Deleting removes only the database record, never the Drive file.
* **Public site:** `SiteImagesContext` loads `/api/images` once. `PhotoFrame` uses the CMS image, then a bundled image, then the existing designed panel. A load error (e.g. permission removed) falls back to the panel. Alt text and focal point come from the CMS.
* **Seed:** `npm run seed` inserts the 13 image records idempotently, keyed on `driveFileId`. Existing records are never overwritten.

## Database changes

Local project database `shuleen_welfare_foundation`:
* A new `siteimages` collection with 13 documents, URLs and metadata only, and 3 indexes.
* No other collection was modified. Services (19, with Mental Health still unpublished), FAQs (5), content blocks (5), the admin account and donation settings are unchanged.
* All QA test records were tagged `QA TEST <stamp>` and deleted afterwards. These were one editor account, one image, one service, one FAQ and one enquiry. A check confirmed no QA records remain.

The staging database (Render) was **not** modified.

## Tests

### Backend: `npm test`

**63/63 passed.** That's 54 existing tests plus 9 new image API tests: seed URL format, the public list, anonymous 401, share-link normalisation (checked in MongoDB), duplicate 409, invalid/`http`/`javascript:` URLs giving 400, one image per section (409), publish/unpublish visibility, and delete.

### Production build: `npm run build`

Passed (Vite 7).

### Frontend tests

The project has no frontend unit-test suite. Frontend behaviour was tested in real Chrome (below).

The existing `npm run test:e2e` suite was **not run**, because it temporarily overwrites live donation payment settings, which this task forbids.

### Public pages: real Chrome, local, desktop 1366, tablet 768 and mobile 390

Pages checked:
* Home, About Us, Our Services, Healthcare, Agecare (including the Livelihoods anchor), Awareness, Get Involved and Contact Us
* Privacy Policy, Terms & Conditions and Disclaimer
* All 18 published service detail pages
* The Mental Health URL, which shows the 404 page

Results:
* **No problems found:** no console errors, failed requests, error or empty states, broken images or horizontal overflow, and no Mental Health text or links.
* Our Services shows 18 cards: healthcare 4, agecare 8, livelihoods 2, awareness 4.
* The four Drive images load at all three viewports: three at 1600 px, and the About image at 1195 px (its native size).
* Healthcare, Agecare and Awareness keep their designed panels.
* If Drive returns 403, or the images API is down, the pages fall back to the designed panels without errors.

### Admin and CMS: real Chrome, local, 46/46 passed

| Area | Result |
|---|---|
| Authentication | Invalid login shows an error. Super-admin login works, the session persists across reload, and logout ends the session (`/api/auth/me` signed out, admin pages redirect to login). |
| Roles | Super admin sees every section, including Images, Donation Settings and Administrators. A temporary editor got 403 on enquiries, donation settings and administrators, 200 on images, and saw "Access restricted" on the Donation Settings page. |
| Images | 13 records listed. An inaccessible Drive ID fails the preview and is blocked from saving. A duplicate Drive image is rejected. A Drive share link was saved as the thumbnail URL (verified in MongoDB) and displayed on /healthcare. Editing alt text and focal point is saved and shown. A second image in an occupied section is rejected. Unpublishing restores the placeholder. Delete removes the record while the Drive file still serves. |
| Content | A service was created unpublished (hidden publicly), published (listed and detail page shown), edited (change visible) and deleted. An FAQ was created (shown on Contact Us), hidden and deleted. All of this was verified in MongoDB. |
| Forms | An empty enquiry shows 10 field errors. A QA enquiry was submitted and got a reference ID. In admin it was found, its status set to "In Progress" and a note added (verified in MongoDB), then deleted with confirmation. |
| Donations | The donation dialog opens. The Donation Settings page loads, and its `updatedAt` was unchanged before and after. No payments were made. |

### Staging / testing environment

* From `frontend/vercel.json`, the deployment is a Vercel frontend with its API proxied to **https://swf-ht3s.onrender.com**. The Vercel frontend URL **could not be identified**: the Vercel connector needs team authorisation, and no URL is recorded in the repository. Admin testing on staging was **not performed**, because the frontend URL and staging admin credentials weren't available and changes to a shared database need the owner's approval.
* Read-only checks against the staging API:
  * Health: OK, database connected.
  * Services: 19. **Mental Health is still published on staging**: it is in the list and its detail URL returns 200.
  * FAQs: 5. Content blocks: OK. Donation settings: OK.
  * `/api/images`: 404, because this branch isn't deployed.

## Completed vs. incomplete

**Completed**
* The Drive folder was inventoried. All 36 images were inspected, and the duplicate, unsuitable and suitable ones identified.
* Drive images are integrated as URL-only MongoDB records, managed through Admin → Images, and shown on the Home, About and Get Involved pages with alt text, focal points and fallbacks.
* Backend tests, the production build, local public-page QA (3 viewports) and local admin/CMS QA all pass.
* Mental Health stays removed in the code. The seed keeps it unpublished.

**Incomplete or needs the owner**
1. **Staging frontend URL and staging admin testing:** please provide the Vercel URL (or authorise Vercel team access) and confirm testing may use the staging admin account.
2. **After deploying this branch to staging/production:**
   * Run `npm run seed` against that database. It only inserts the 13 image records.
   * Unpublish **Mental Health** in Admin → Services, because the existing staging record is still published.
3. There are no suitable photos for Healthcare, Awareness or Agecare (self-help groups). Photos of health camps, workshops or self-help group meetings are needed.
4. The many suitable distribution photos could support a gallery section. That's a design addition and was not built.
5. Confirm consent for identifiable beneficiaries, especially the minor in #28/#34. Confirm the identities and roles of the people in the portraits (#5, #12–#14) if they are meant for a team section.
6. The official logo (#7) is available if the owner wants to replace the placeholder mark.

## Git

* Branch: `feature/swf-google-drive-images-qa`, based on `origin/main`. The local `main` has an unrelated history, so the branch was based on GitHub's `main` to allow a PR.
* Commit, PR: see the end of this file.

### Commit and pull request

* Branch `feature/swf-google-drive-images-qa`, pushed to GitHub. Feature commit: `d55802b`.
* GitHub reports that the repository has moved to `shuleenfoundation/swf`. The `startuphealertech/swf` remote redirects there.
* Pull request `feature/swf-google-drive-images-qa` → `main`, titled "SWF: Google Drive Image Integration and Website QA". GitHub CLI isn't installed in this environment, so the PR is opened from <https://github.com/shuleenfoundation/swf/compare/main...feature/swf-google-drive-images-qa?expand=1>. **Do not merge without review.**

---

# Update: Website Images management (branch `feature/swf-drive-image-management`)

## What changed

* **Drive re-checked:** still 50 files (36 images, 14 videos), with no additions or subfolders. All 36 images and all 14 video poster frames have now been reviewed.
* **No healthcare, eye-camp, telehealth, physiotherapy, workshop, care-home or self-help-group photographs exist in the folder.** To avoid implying activities that aren't documented, Healthcare, Agecare and Awareness show no new photos yet. The caregiving video frames are stored **unpublished** with suggested placements, so they can be published with one click once approved.
* **Placement model:** placement moved from 7 fixed "slots" to **page + section**:
  * 21 fixed positions (`IMAGE_SECTIONS`), plus every service detail page, keyed by service slug
  * New positions sit inside each Healthcare, Agecare and Awareness programme block, the Agecare disaster section, Get Involved donations and Contact Us
  * New positions render nothing until an image is published, so there are no empty frames. The 7 original positions keep their designed placeholder panels.
* **Sources:** Google Drive only. Share links and file IDs are accepted. Any other URL is rejected (400). The server checks that Google serves the file publicly before saving (422 with a fix-it message otherwise).
* **Admin → Website Images:**
  * Paste a Drive link to see the file ID and display URL extracted automatically, with a live preview cropped at the section's ratio
  * Save is enabled only after the preview loads
  * Fields: page and section (service sections come from the Services CMS), title, alt text, description, focal point, display order, published toggle
  * Edit, plus delete with confirmation, which is limited to **superadmin and admin**. Editors can hide images but not delete them.
* **Public API** (`GET /api/images`) returns only published, placed images and no admin fields (no `driveFileId`, `isActive` or `updatedBy`).

## Page-wise placement (published)

| Page | Section | Image |
|---|---|---|
| Home | Hero | #21 IMG-20261129-WA0034: elderly couple receiving a blanket pack (unchanged) |
| Home | About the Foundation | #31 IMG-20261129-WA0056: volunteers distributing to a family (unchanged) |
| About Us | Introduction | #11: volunteers with elderly villagers and families (unchanged) |
| Get Involved | Become a Volunteer | #22 IMG-20261129-WA0035: volunteer with an elderly man (unchanged) |
| Get Involved | Support Our Cause (donations) | **new:** #17 IMG-20261129-WA0026, an elderly man in a turban receiving essentials, showing what support provides |
| Support a Senior Citizen (service page) | Below the service activities | **new:** #26 IMG-20261129-WA0049, an elderly woman receiving essentials. This service sponsors essential needs. |
| Contact Us | Connect With Us | **new:** #29 IMG-20261129-WA0054, volunteers with a family. Focal point set to 50% 15% so faces aren't cropped. |
| Healthcare, Agecare, Awareness | All sections | No approved photo. Main sections keep their designed panels, and programme sections show no frame. |

Unpublished and awaiting approval: 6 caregiving video frames, with suggested sections listed in the video table above.

Library (not placed): 6 distribution photos.

## MongoDB

* `siteimages` documents contain only: `url`, `driveFileId`, `title`, `alt`, `description`, `page`, `section`, `position`, `order`, `isActive`, `updatedBy`, `createdAt` and `updatedAt`. A backend test asserts this exact field list.
* **No image files, binary or base64 data** are stored in MongoDB, the repository or `frontend/dist`. A browser test checks that there are no bundled photos and that every page photo has a Drive URL.
* Indexes: unique `url`, unique `driveFileId`, and a partial unique index on (`page`, `section`) among published images.
* **Changes to the local database:**
  1. The 13 existing records were migrated from `slot` to `page`/`section`, and the obsolete `slot_1` index was dropped.
  2. Then, **through the CMS API** (the same calls the admin page makes, including the Drive accessibility check):
     * 3 library photos were placed (donations, the Support a Senior Citizen service and Contact)
     * 6 video frames were added as unpublished records
     * The Contact focal point was set
  3. Total: 19 records. No other collection was changed. QA test records were tagged `QA TEST <stamp>` and removed afterwards.

## Tests (this branch)

* **Backend** (`npm test`): **64/64 passed**. The 10 image tests cover:
  * Drive-only sources and all supported link formats
  * Duplicates, invalid page and section, and service-slug sections
  * One published image per section, placement moves and publish/unpublish
  * Delete permissions (editor 403, admin 200), and the stored field list
* **Production build** (`npm run build`): passed.
* **Browser QA** (real Chrome, local): **57/57 passed**.
  * Drive photos load in the right sections at desktop 1366, tablet 768 and mobile 390, with matching alt text, `object-fit: cover` (no distortion) and no horizontal overflow.
  * Healthcare, Agecare and Awareness show only their designed panels.
  * Unpublished video frames don't appear publicly.
  * There are no local image copies.
  * A Drive 403 makes main positions fall back to their panel and optional positions disappear, and the pages render if the images API is down.
  * Admin flows passed:
    * Login (invalid and valid), session persistence and logout
    * Roles: an editor gets 403 on submissions, donation settings, administrators and image delete, and sees no delete buttons
    * Image add, validate, preview, save, edit, change placement, publish, unpublish and delete
    * Non-Drive links blocked, inaccessible files blocked in the UI and by the API (422), duplicates rejected
    * Service and FAQ create, publish, edit and delete
    * Enquiry validation, submission, status, note and delete
    * The donation dialog opens and donation settings were not modified
* **Regression sweep:** all public pages, legal pages and 18 service pages at 3 viewports. No console or network errors, empty or error states, broken images or overflow, and Mental Health is still absent (its URL gives a 404).
* The project has no separate frontend unit-test suite; frontend behaviour was tested in the browser as above. `npm run test:e2e` was not run because it overwrites live donation settings.

## Needs the owner's approval

1. **Caregiving video frames:** confirm they show foundation activities (the uniforms match the Shulin business's ad) and that the patients have consented. Then publish them in Admin → Website Images. Note that 3 of the 6 are low-resolution (356×640).
2. **Genuine photos** of health camps, eye screening, telehealth, palliative care, workshops, intergenerational activities and self-help groups. Add them to the Drive folder, then add them in Admin → Website Images.
3. **Deployment:** after this branch is deployed, run `npm run seed` on that database (it only inserts missing image records) and unpublish Mental Health in Admin → Services on staging.

---

# Update: Drive images, three themes and layout (branch `feature/swf-drive-images-and-layout`)

## Review

* **Drive folder** re-checked: unchanged, with 50 files (36 images and 14 videos) and no subfolders. Every file was inspected earlier (see the inventory above). For this update, each candidate was also previewed at its exact on-page crop (16:10) at several focal points before being chosen.
* **Pages reviewed:**
  * Home, About Us, Our Services, Healthcare, Agecare & Livelihoods, Awareness & Advocacy, Get Involved and Contact Us
  * Privacy Policy, Terms and Disclaimer
  * All 18 service detail pages
* **Existing image management** (Admin → Website Images, the `SiteImage` collection and `/api/images`) already covers this brief: add a Drive link, preview, page and section, title, alt text, edit or replace, publish/hide, and delete. So it was reused, not duplicated.

## The three themes

The three themes already exist on the site as the captions of the three main designed photo panels. They were filled with genuine photos where one exists, and no duplicate sections were added.

| Theme | Page › section | Image |
|---|---|---|
| **Accessible and Compassionate Care** | Healthcare › Our Healthcare Approach | Video still VID-20261119-WA0018 (720×1280): a caregiver attending an elderly woman. Focal point 50% 70%. |
| **Respected, Protected, Included** | Awareness & Advocacy › Our Goal | IMG-20261129-WA0050: two volunteers with an elderly man and his family |
| **Mutual Support and Savings** | Agecare › Elder Self-Help Groups | IMG-20261129-WA0055: volunteers standing together with an elderly man, women and children from a farm-worker community. Focal point 50% 45%. This is the closest available photo: the folder has no image of a self-help or savings group, so the alt text describes only what is shown. Added at the owner's request. |

## Service pages

Images were added only where a photo genuinely explains the service, with no repeated images:

| Service page | Image |
|---|---|
| Mobility Aids | VID-20261119-WA0020 still: an elderly woman walking with a walker, a caregiver beside her |
| Caregiving Support | VID-20261119-WA0019 still: a caregiver helping an elderly woman at home |
| Disaster Management | IMG-20261129-WA0036: volunteers with a family at a relief blanket distribution. The foundation confirmed this was relief work. |
| Support a Senior Citizen | IMG-20261129-WA0049 (unchanged) |

No image was added to:
* **Primary Healthcare and Palliative Care:** the only matching stills are 356×640 and too low-resolution to display well.
* **Vision, Telehealth, Senior Care Homes, Elder Helpline, Active Ageing, Physiocare, Elder Help Desk, Self-Help Groups, and the four Awareness services:** no photo shows these activities. Their pages already explain the service clearly in text.

The site has no separate "Livelihood Support" or "Senior Citizens' Rights" service pages. These are covered by Elder Self-Help Groups and by Policy Advocacy and the Awareness page.

## Layout fixes

* **Photo alignment (site-wide).** Photos are rendered in `<figure>` elements, which kept the browser's default 40 px side margins. So every photo was inset from its text column, and on mobile shrank to about 270 px instead of the full 350 px column, unlike the designed panels in the same positions. `figure.photo { margin: 0 }` fixes this. Photos now align with the text column on every page (measured before and after).
* **Home › What We Do.** At the owner's request, the "Explore all our services" card now uses exactly the same card design as the six focus cards. That means a white card with an icon badge, "All" in the number position, the same heading and text styles, a "View services" arrow link and the same hover. Its text and `/our-services` link are unchanged.

No other design, content, navigation or footer changes were made.

## MongoDB

* Same `siteimages` model: URL, Drive file ID and metadata only. There are no binaries or base64, and `/api/images` exposes published, placed records only.
* **Local database changes**, made through the admin API: 5 records placed and published (the two theme images and three service images). Together with the Mutual Support image, that's 13 published images (4 in the library, 3 unpublished stills). Nothing was deleted.
* **Note on Mobility Aids:** the local service record has an empty activities list, from an admin CMS edit made on 28 Nov. Staging still has its 4 activities. This was left unchanged.
* `npm run seed` refreshes Mongoose's `updatedAt` timestamp on existing records that it doesn't otherwise change. That is existing seed behaviour, and no content was changed.

## Staging

* The only staging address recorded in the project is the API, `https://swf-ht3s.onrender.com` (from `frontend/vercel.json`). The Vercel frontend URL isn't recorded in the repository.
* **Read-only checks:** health OK, 19 services, 5 FAQs, content and donation settings OK. `/api/images` returns 404 because this work isn't deployed. Mental Health is still published on staging.
* **Not tested:** admin login and staging writes, because no staging admin credentials or write authorisation were provided.
