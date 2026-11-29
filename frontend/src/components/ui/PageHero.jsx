import { Link } from 'react-router-dom';

export default function PageHero({ eyebrow, title, intro = [], crumbs = [], children }) {
  return (
    <header className="page-hero">
      <div className="container">
        <nav aria-label="Breadcrumb">
          <ol className="breadcrumb">
            <li><Link to="/">Home</Link></li>
            {crumbs.map((c) => (
              <li key={c.label}>{c.to ? <Link to={c.to}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}</li>
            ))}
          </ol>
        </nav>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {intro.map((p, i) => (
          <p key={i} className={i === 0 ? 'lead' : 'muted'} style={{ maxWidth: '62ch' }}>{p}</p>
        ))}
        {children}
      </div>
    </header>
  );
}
