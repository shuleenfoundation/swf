import { Link } from 'react-router-dom';

export default function CtaBand({ title, text, actions = [] }) {
  return (
    <div className="cta-band reveal">
      <div>
        <h2>{title}</h2>
        {text && <p>{text}</p>}
      </div>
      <div className="btn-row">
        {actions.map((a, i) => (
          <Link key={a.label} to={a.to} className={`btn ${i === 0 ? 'btn--gold' : 'btn--ghost-light'}`}>{a.label}</Link>
        ))}
      </div>
    </div>
  );
}
