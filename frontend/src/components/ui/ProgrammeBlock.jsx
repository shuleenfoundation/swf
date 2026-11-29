import Icon from './Icon.jsx';

/** Detailed programme section used on the Healthcare / Agecare / Awareness pages. */
export default function ProgrammeBlock({ index, id, icon, title, tagline, intro = [], listLabel, items = [], outcome, children }) {
  const paras = Array.isArray(intro) ? intro : [intro];
  return (
    <article id={id} className="programme reveal" aria-labelledby={`${id}-title`}>
      <div>
        {index && <span className="programme__index">{String(index).padStart(2, '0')}</span>}
        <span className="icon-badge"><Icon name={icon} /></span>
        <h2 id={`${id}-title`} style={{ fontSize: 'var(--fs-xl)' }}>
          {title}
          {tagline && <span style={{ display: 'block', fontSize: '0.62em', color: 'var(--gold-600)', fontWeight: 500, marginTop: '0.35rem' }}>{tagline}</span>}
        </h2>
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
