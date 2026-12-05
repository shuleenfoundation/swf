// Generates public/sitemap.xml and public/robots.txt from VITE_SITE_URL at build time.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readEnv = (file) => {
  try {
    return Object.fromEntries(
      fs.readFileSync(file, 'utf8').split('\n').filter((l) => /^\s*VITE_SITE_URL=/.test(l)).map((l) => ['VITE_SITE_URL', l.split('=').slice(1).join('=').trim()])
    );
  } catch { return {}; }
};
const site = (process.env.VITE_SITE_URL || readEnv(path.join(root, '.env')).VITE_SITE_URL || readEnv(path.join(root, '../.env')).VITE_SITE_URL || 'https://www.example.org').replace(/\/$/, '');

const routes = [
  ['/', '1.0', 'monthly'],
  ['/about-us', '0.9', 'monthly'],
  ['/our-team', '0.7', 'monthly'],
  ['/our-services', '0.9', 'monthly'],
  ['/healthcare', '0.8', 'monthly'],
  ['/agecare', '0.8', 'monthly'],
  ['/awareness-advocacy', '0.8', 'monthly'],
  ['/get-involved', '0.9', 'monthly'],
  ['/contact-us', '0.8', 'yearly'],
  ['/privacy-policy', '0.3', 'yearly'],
  ['/terms-and-conditions', '0.3', 'yearly'],
  ['/disclaimer', '0.3', 'yearly'],
];
// Service detail pages (slugs mirror backend/data/seedData.js)
const serviceSlugs = [
  'primary-healthcare', 'vision-restoration-and-correction', 'telehealth-services', 'palliative-care',
  'senior-care-homes', 'elder-helpline', 'active-ageing-centres', 'physiocare', 'caregiving-support', 'mobility-aids', 'support-a-senior-citizen', 'elder-help-desk',
  'elder-self-help-groups', 'disaster-management',
  'awareness-and-training-workshops', 'intergenerational-engagement', 'policy-advocacy', 'research-and-knowledge-development',
  'animal-welfare',
];
for (const s of serviceSlugs) routes.push([`/our-services/${s}`, '0.6', 'yearly']);

const today = new Date().toISOString().slice(0, 10);
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map(([p, pr, f]) => `  <url><loc>${site}${p}</loc><lastmod>${today}</lastmod><changefreq>${f}</changefreq><priority>${pr}</priority></url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(root, 'public/sitemap.xml'), xml);
fs.writeFileSync(path.join(root, 'public/robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${site}/sitemap.xml\n`);
console.log(`[sitemap] ${routes.length} URLs written for ${site}`);
