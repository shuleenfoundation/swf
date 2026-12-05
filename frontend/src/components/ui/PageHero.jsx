import { Link } from 'react-router-dom';

/**
 * Inner-page header. With `image` ({ src, srcSmall, alt }) the heading and introduction sit beside a 16:10 photo on wide
 * screens (stacked below them on phones); without it the header is unchanged.
 */
export default function PageHero({ eyebrow, title, intro = [], crumbs = [], children, image }) {
  const text = (
    <>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1>{title}</h1>
      {intro.map((p, i) => (
        <p key={i} className={i === 0 ? 'lead' : 'muted'} style={{ maxWidth: '62ch' }}>{p}</p>
      ))}
      {children}
    </>
  );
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
        {image ? (
          <div className="page-hero__grid">
            <div>{text}</div>
            <figure className="photo service-photo page-hero__photo">
              <img src={image.src} srcSet={image.srcSmall ? `${image.srcSmall} 600w, ${image.src} 1000w` : undefined}
                sizes="(max-width: 959px) 100vw, 480px" alt={image.alt} width="1000" height="625" decoding="async" fetchPriority="high" />
            </figure>
          </div>
        ) : text}
      </div>
    </header>
  );
}
