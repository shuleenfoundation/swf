import { useState } from 'react';
import Icon from './Icon.jsx';
import { useSiteImages } from '../../context/SiteImagesContext.jsx';

// A photo position is identified by `page` + `section` (see IMAGE_SECTIONS in backend/config/constants.js).
// It is filled, in order of preference, by:
//   1. the image published for it in the CMS (Admin → Website Images; URLs point at Google Drive),
//   2. a bundled file in src/assets/images named after the position's legacy name, e.g. hero.jpg,
//   3. otherwise – or if the image fails to load – a designed placeholder panel.
// `optional` positions render nothing at all unless a CMS image is published and loads.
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
  const style = ratio ? { '--ratio': ratio } : undefined;

  if (src && failed !== src) {
    return (
      <figure className={`photo ${className}`} style={style} data-image-key={key}>
        <img
          src={src}
          alt={cms?.alt || alt || ''}
          style={cms?.position ? { objectPosition: cms.position } : undefined}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
          referrerPolicy="no-referrer"
          onError={() => setFailed(src)}
        />
      </figure>
    );
  }
  if (optional) return null;
  return (
    <div className={`photo photo--art tone-${tone} ${className}`} style={style} role="img" aria-label={alt} data-image-key={key}>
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
