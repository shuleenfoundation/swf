import CmsLink from '../cms/CmsLink.jsx';

export default function CtaBand({ title, text, actions = [] }) {
  return (
    <div className="cta-band reveal">
      <div>
        <h2>{title}</h2>
        {text && <p>{text}</p>}
      </div>
      <div className="btn-row">
        {actions.map((a, i) => (
          <CmsLink key={`${a.label}-${i}`} to={a.to} className={`btn ${i === 0 ? 'btn--gold' : 'btn--ghost-light'}`}>{a.label}</CmsLink>
        ))}
      </div>
    </div>
  );
}
