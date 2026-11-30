import { useState } from 'react';
import Icon from './Icon.jsx';
import { useSiteImages } from '../../context/SiteImagesContext.jsx';

// A photo position is identified by `page` + `section` (see IMAGE_SECTIONS in backend/config/constants.js).
// It is filled, in order of preference, by:
//   1. the image published for it in the CMS (Admin → Website Images; URLs point at Google Drive),
//   2. a bundled file in src/assets/images named after the position's legacy name, e.g. hero.jpg,
//   3. otherwise – or if the image fails to load – a designed placeholder panel.
// `optional` positions render nothing at all unless a CMS image is published and loads.
// Display settings saved with the image in Admin → Page Photos (fit, alignment, max width, frame ratio, mobile image)
// override the position's designed defaults; with none set the photo looks exactly as designed.
const files = import.meta.glob('../../assets/images/*.{jpg,jpeg,png,webp,avif}', { eager: true, import: 'default' });
const bundled = {};
for (const [path, url] of Object.entries(files)) bundled[path.split('/').pop().replace(/\.[^.]+$/, '')] = url;
const LEGACY_NAME = {
  'home/hero': 'hero', 'home/community': 'community', 'about/intro': 'about', 'healthcare/approach': 'healthcare',
  'agecare/livelihoods': 'agecare', 'awareness/goal': 'awareness', 'get-involved/volunteer': 'volunteer',
};

export default function PhotoFrame({ page, section, optional = false, alt, icon = 'heart-handshake', caption, tone = 'green', ratio, priority = false, className = '' }) {
  const key = `${page}/${section}`;
  const cms = useSiteImages().bySlot[key];
  const src = cms?.url || (optional ? undefined : bundled[LEGACY_NAME[key]]);
  const [failed, setFailed] = useState(null);
  const frameRatio = cms?.ratio || ratio;
  const sized = cms?.maxWidth > 0;
  const style = {
    ...(frameRatio ? { '--ratio': frameRatio } : {}),
    ...(sized ? { width: '100%', maxWidth: `${cms.maxWidth}px`, marginInline: cms.align === 'start' ? '0 auto' : cms.align === 'end' ? 'auto 0' : 'auto' } : {}),
  };
  const hasStyle = Object.keys(style).length > 0;

  if (src && failed !== src) {
    // Drive images: let phones download a smaller version (same file, 800 px wide).
    const drive = /^https:\/\/drive\.google\.com\/thumbnail\?/.test(src);
    const srcSet = drive ? `${src.replace(/([?&]sz=w)\d+/, '$1800')} 800w, ${src} 1600w` : undefined;
    const img = (
      <img
        src={src}
        srcSet={srcSet}
        sizes={srcSet ? '(max-width: 600px) 100vw, 50vw' : undefined}
        alt={cms?.alt || alt || ''}
        width={cms?.width || undefined}
        height={cms?.height || undefined}
        style={{ ...(cms?.position ? { objectPosition: cms.position } : {}), ...(cms?.fit === 'contain' ? { objectFit: 'contain' } : {}) }}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        referrerPolicy="no-referrer"
        onError={() => setFailed(src)}
      />
    );
    return (
      <figure className={`photo ${cms?.fit === 'contain' ? 'photo--contain ' : ''}${className}`} style={hasStyle ? style : undefined} data-image-key={key}>
        {cms?.mobileUrl ? <picture><source media="(max-width: 600px)" srcSet={cms.mobileUrl} />{img}</picture> : img}
      </figure>
    );
  }
  if (optional) return null;
  return (
    <div className={`photo photo--art tone-${tone} ${className}`} style={hasStyle ? style : undefined} role="img" aria-label={alt} data-image-key={key}>
      <svg className="photo-art__rings" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeWidth="1">
          <circle cx="200" cy="200" r="70" />
          <circle cx="200" cy="200" r="120" />
          <circle cx="200" cy="200" r="170" />
          <circle cx="200" cy="200" r="230" />
        </g>
      </svg>
      <div className="photo-art__body">
        <span className="photo-art__icon"><Icon name={icon} /></span>
        {caption && <span className="photo-art__caption">{caption}</span>}
      </div>
    </div>
  );
}
