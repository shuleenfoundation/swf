import { useLocation } from 'react-router-dom';

const SITE = 'Shuleen Welfare Foundation';
// eslint-disable-next-line no-undef
const SITE_URL = (typeof __SITE_URL__ !== 'undefined' && __SITE_URL__) || '';

/** Per-page metadata. React 19 hoists <title>/<meta>/<link> into <head>. */
export default function Seo({ title, description, noindex = false }) {
  const { pathname } = useLocation();
  const fullTitle = title ? `${title} | ${SITE}` : `${SITE} – Care, Respect and Dignity for Every Elder`;
  const url = SITE_URL ? `${SITE_URL.replace(/\/$/, '')}${pathname}` : undefined;
  return (
    <>
      <title>{fullTitle}</title>
      {description && <meta name="description" content={description} />}
      <meta property="og:title" content={fullTitle} />
      {description && <meta property="og:description" content={description} />}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE} />
      {url && <meta property="og:url" content={url} />}
      {url && <link rel="canonical" href={url} />}
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={fullTitle} />
      {description && <meta name="twitter:description" content={description} />}
      {noindex && <meta name="robots" content="noindex, nofollow" />}
    </>
  );
}
