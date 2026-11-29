import Icon from './Icon.jsx';

// Any image placed in src/assets/images is bundled (hashed, cache-friendly) and picked up by slot name,
// e.g. src/assets/images/hero.jpg fills the slot "hero". When no photo exists, a designed panel is shown.
const files = import.meta.glob('../../assets/images/*.{jpg,jpeg,png,webp,avif}', { eager: true, import: 'default' });
const bySlot = {};
for (const [path, url] of Object.entries(files)) {
  const name = path.split('/').pop().replace(/\.[^.]+$/, '');
  bySlot[name] = url;
}

export const hasPhoto = (slot) => Boolean(bySlot[slot]);

export default function PhotoFrame({ slot, alt, icon = 'heart-handshake', caption, tone = 'green', ratio, priority = false, className = '' }) {
  const src = bySlot[slot];
  const style = ratio ? { '--ratio': ratio } : undefined;
  if (src) {
    return (
      <figure className={`photo ${className}`} style={style}>
        <img src={src} alt={alt} loading={priority ? 'eager' : 'lazy'} decoding="async" fetchPriority={priority ? 'high' : 'auto'} />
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
