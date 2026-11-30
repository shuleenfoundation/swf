import { useState } from 'react';
import Icon from './Icon.jsx';
import { useSiteImages } from '../../context/SiteImagesContext.jsx';

// A slot is filled, in order of preference, by:
//   1. the image published for it in the CMS (Admin → Images; URLs point at Google Drive),
//   2. a bundled file in src/assets/images named after the slot, e.g. hero.jpg,
//   3. otherwise – or if the image fails to load – a designed placeholder panel.
const files = import.meta.glob('../../assets/images/*.{jpg,jpeg,png,webp,avif}', { eager: true, import: 'default' });
const bySlot = {};
for (const [path, url] of Object.entries(files)) {
  const name = path.split('/').pop().replace(/\.[^.]+$/, '');
  bySlot[name] = url;
}

export const hasPhoto = (slot) => Boolean(bySlot[slot]);

export default function PhotoFrame({ slot, alt, icon = 'heart-handshake', caption, tone = 'green', ratio, priority = false, className = '' }) {
  const cms = useSiteImages().bySlot[slot];
  const src = cms?.url || bySlot[slot];
  const [failed, setFailed] = useState(null);
  const style = ratio ? { '--ratio': ratio } : undefined;
  if (src && failed !== src) {
    return (
      <figure className={`photo ${className}`} style={style}>
        <img
          src={src}
          alt={cms?.alt || alt}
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
  return (
    <div className={`photo photo--art tone-${tone} ${className}`} style={style} role="img" aria-label={alt}>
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
