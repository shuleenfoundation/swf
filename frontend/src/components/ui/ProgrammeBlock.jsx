import Icon from './Icon.jsx';

/**
 * Detailed programme section used on the Healthcare / Agecare / Awareness pages.
 * With `thumb` ({ src, alt }) a small photo replaces the icon, beside the number and title (as on the service cards).
 * With `thumbLayout="stacked"` the photo instead sits below the title, at a medium size, above the description
 * (without a `thumb`, the stacked layout shows just the number and title, no icon).
 */
export default function ProgrammeBlock({ index, id, icon, title, tagline, intro = [], listLabel, items = [], outcome, thumb, thumbLayout, children }) {
  const paras = Array.isArray(intro) ? intro : [intro];
  const heading = (
    <h2 id={`${id}-title`} style={{ fontSize: 'var(--fs-xl)' }}>
      {title}
      {tagline && <span style={{ display: 'block', fontSize: '0.62em', color: 'var(--gold-600)', fontWeight: 500, marginTop: '0.35rem' }}>{tagline}</span>}
    </h2>
  );
  return (
    <article id={id} className="programme reveal" aria-labelledby={`${id}-title`}>
      <div>
        {thumbLayout === 'stacked' ? (
          <>
            {index && <span className="programme__index">{String(index).padStart(2, '0')}</span>}
            {heading}
            {thumb && <img
              className="programme__media"
              src={thumb.src}
              srcSet={thumb.wideSmall ? `${thumb.src} 180w, ${thumb.wideSmall} 600w` : undefined}
              sizes={thumb.wideSmall ? '(max-width: 600px) 92vw, 400px' : undefined}
              alt={thumb.alt}
              width="400"
              height="250"
              loading="lazy"
              decoding="async"
            />}
          </>
        ) : thumb ? (
          <div className="service-card__head programme__head">
            <img className="service-card__thumb" src={thumb.src} alt={thumb.alt} width="80" height="80" loading="lazy" decoding="async" />
            <div>
              {index && <span className="programme__index">{String(index).padStart(2, '0')}</span>}
              {heading}
            </div>
          </div>
        ) : (
          <>
            {index && <span className="programme__index">{String(index).padStart(2, '0')}</span>}
            <span className="icon-badge"><Icon name={icon} /></span>
            {heading}
          </>
        )}
        {paras.map((p) => <p key={p} className="muted">{p}</p>)}
      </div>
      <div>
        {listLabel && <p className="programme__label">{listLabel}</p>}
        {items.length > 0 && <ul className="check-list">{items.map((a) => <li key={a}>{a}</li>)}</ul>}
        {children}
        {outcome && <p className="programme__goal">{outcome}</p>}
      </div>
    </article>
  );
}
