// Official Shuleen Welfare Foundation logo (served from frontend/public/images).
// Files in Vite's public folder are referenced from the site root: /images/…, never /public/images/….
export const LOGO_SRC = '/images/shuleen-logo.jpeg'; // original artwork, 1254×1254
const LOGO_SRC_400 = '/images/shuleen-logo-400.jpeg'; // same artwork resized for small slots
const LOGO_ALT = 'Shuleen Welfare Foundation Official Logo';

export function LogoMark({ className = 'brand__mark', sizes = '64px', alt = LOGO_ALT, eager = true }) {
  return (
    <img
      className={className}
      src={LOGO_SRC}
      srcSet={`${LOGO_SRC_400} 400w, ${LOGO_SRC} 1254w`}
      sizes={sizes}
      width="1254"
      height="1254"
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  );
}

// variant="compact": logo + foundation name (navbar, admin sidebar).
// variant="full": the complete logo artwork on its own, including the Hindi tagline (footer, admin login).
export default function Brand({ variant = 'compact', eager = true }) {
  if (variant === 'full') {
    return <LogoMark className="brand__logo-full" sizes="(max-width: 600px) 170px, 200px" eager={eager} />;
  }
  return (
    <>
      <LogoMark />
      <span className="brand__text">
        <span className="brand__name">Shuleen</span>
        <span className="brand__sub">Welfare Foundation</span>
      </span>
    </>
  );
}
