import { Link } from 'react-router-dom';
import { ArrowRight, Quote } from 'lucide-react';

// Renders one custom section created in the admin page builder, using the site's existing design classes.
// All text is plain text from the API (no HTML), so it is rendered as React text nodes.

const paragraphs = (text) => String(text || '').split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);

/** Relative luminance of #rrggbb (WCAG). */
function luminance(hex) {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex || '');
  if (!m) return null;
  const [r, g, b] = m.slice(1).map((h) => { const v = parseInt(h, 16) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function SmartLink({ href, className, children }) {
  if (href.startsWith('/')) return <Link to={href} className={className}>{children}</Link>;
  const external = href.startsWith('https://');
  return <a href={href} className={className} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{children}{external && <span className="sr-only"> (opens in a new tab)</span>}</a>;
}

function Photo({ image, ratio = '4 / 3', className = '' }) {
  if (!image?.url) return null;
  return (
    <figure className={`photo ${className}`} style={{ '--ratio': ratio }}>
      <img src={image.url} alt={image.alt || ''} loading="lazy" decoding="async" referrerPolicy="no-referrer" />
    </figure>
  );
}

function Buttons({ buttons, dark, center }) {
  if (!buttons?.length) return null;
  return (
    <div className="btn-row" style={{ marginTop: '1.75rem', ...(center ? { justifyContent: 'center' } : {}) }}>
      {buttons.map((b, i) => (
        <SmartLink key={`${b.url}-${i}`} href={b.url} className={`btn ${dark ? (i === 0 ? 'btn--gold' : 'btn--ghost-light') : i === 0 ? '' : 'btn--outline'}`}>{b.text}</SmartLink>
      ))}
    </div>
  );
}

function Head({ c, id, center }) {
  if (!c.title && !c.subtitle && !c.description) return null;
  const [first, ...rest] = paragraphs(c.description);
  return (
    <div className={`section-head reveal ${center ? 'section-head--center' : ''}`}>
      {c.subtitle && <p className="eyebrow">{c.subtitle}</p>}
      {c.title && <h2 id={id}>{c.title}</h2>}
      {first && <p className="lead">{first}</p>}
      {rest.map((p) => <p key={p}>{p}</p>)}
    </div>
  );
}

export default function DynamicSection({ id, content: c }) {
  const headingId = `dyn-${id}`;
  const bgImage = c.backgroundImage?.url && c.layout !== 'banner' ? c.backgroundImage : null;
  const lum = luminance(c.backgroundColor);
  const dark = Boolean(bgImage) || c.layout === 'banner' || (lum !== null && lum < 0.3);
  const style = {};
  if (c.backgroundColor) style.backgroundColor = c.backgroundColor;
  if (c.textColor) style.color = c.textColor;
  if (bgImage) style.backgroundImage = `linear-gradient(rgba(15, 36, 28, 0.78), rgba(15, 36, 28, 0.78)), url("${bgImage.url}")`;
  const cls = ['section', 'dyn-section', `dyn--${c.layout}`, dark ? 'dyn-section--dark' : '', c.textColor ? 'dyn-section--custom-text' : '', bgImage ? 'dyn-section--bg-image' : ''].filter(Boolean).join(' ');
  const labelled = c.title ? { 'aria-labelledby': headingId } : { 'aria-label': c.subtitle || 'Section' };

  switch (c.layout) {
    case 'image-text': {
      const [main] = c.images;
      const [first, ...rest] = paragraphs(c.description);
      return (
        <section className={cls} style={style} {...labelled}>
          <div className={`container ${main ? `split${c.imagePosition === 'left' ? ' split--reverse' : ''}` : ''}`}>
            <div className="reveal">
              {c.subtitle && <p className="eyebrow">{c.subtitle}</p>}
              {c.title && <h2 id={headingId}>{c.title}</h2>}
              {first && <p className="lead">{first}</p>}
              {rest.map((p) => <p key={p}>{p}</p>)}
              <Buttons buttons={c.buttons} dark={dark} />
            </div>
            {main && <div className="reveal"><Photo image={main} /></div>}
          </div>
        </section>
      );
    }
    case 'banner': {
      const img = c.backgroundImage || c.images[0];
      const bannerStyle = { ...style, ...(img?.url ? { backgroundImage: `linear-gradient(rgba(15, 36, 28, 0.7), rgba(15, 36, 28, 0.7)), url("${img.url}")` } : {}) };
      return (
        <section className={`${cls} dyn-banner`} style={bannerStyle} {...labelled}>
          <div className="container container--narrow" style={{ textAlign: 'center' }}>
            <Head c={c} id={headingId} center />
            <Buttons buttons={c.buttons} dark center />
          </div>
          {img?.alt && <span className="sr-only">Background image: {img.alt}</span>}
        </section>
      );
    }
    case 'gallery':
      return (
        <section className={cls} style={style} {...labelled}>
          <div className="container">
            <Head c={c} id={headingId} />
            <div className="grid grid-3 dyn-gallery">
              {c.images.map((img) => <Photo key={img.id} image={img} className="reveal" />)}
            </div>
            <Buttons buttons={c.buttons} dark={dark} />
          </div>
        </section>
      );
    case 'cards':
      return (
        <section className={cls} style={style} {...labelled}>
          <div className="container">
            <Head c={c} id={headingId} />
            <div className="grid grid-3">
              {c.items.map((it, i) => (
                <article key={i} className={`card reveal ${it.image ? 'card--media' : ''}`}>
                  {it.image && <Photo image={it.image} ratio="16 / 10" className="card__media" />}
                  <div className={it.image ? 'card__body' : undefined}>
                    {it.subtitle && <p className="eyebrow" style={{ marginBottom: '0.5rem' }}>{it.subtitle}</p>}
                    {it.title && <h3>{it.title}</h3>}
                    {paragraphs(it.text).map((p) => <p key={p} className="muted">{p}</p>)}
                    {it.link?.url && <SmartLink href={it.link.url} className="link-arrow">{it.link.text || 'Learn more'} <ArrowRight aria-hidden="true" /></SmartLink>}
                  </div>
                </article>
              ))}
            </div>
            <Buttons buttons={c.buttons} dark={dark} />
          </div>
        </section>
      );
    case 'stats':
      return (
        <section className={cls} style={style} {...labelled}>
          <div className="container">
            <Head c={c} id={headingId} center />
            <dl className="grid grid-4 dyn-stats">
              {c.items.map((it, i) => (
                <div key={i} className="dyn-stat reveal">
                  <dt>{it.title}</dt>
                  <dd className="dyn-stat__value">{it.value}</dd>
                  {it.text && <dd className="dyn-stat__text">{it.text}</dd>}
                </div>
              ))}
            </dl>
            <Buttons buttons={c.buttons} dark={dark} center />
          </div>
        </section>
      );
    case 'testimonials':
      return (
        <section className={cls} style={style} {...labelled}>
          <div className="container">
            <Head c={c} id={headingId} />
            <div className="grid grid-3">
              {c.items.map((it, i) => (
                <figure key={i} className="card card--cream dyn-quote reveal">
                  <Quote aria-hidden="true" className="dyn-quote__icon" />
                  <blockquote>{paragraphs(it.text).map((p) => <p key={p}>{p}</p>)}</blockquote>
                  <figcaption>
                    {it.image?.url && <img src={it.image.url} alt="" loading="lazy" className="dyn-quote__avatar" />}
                    <span><strong>{it.title}</strong>{it.subtitle && <small>{it.subtitle}</small>}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      );
    case 'cta':
      return (
        <section className="section dyn-section dyn--cta" {...labelled}>
          <div className="container">
            <div className="cta-band reveal" style={style}>
              <div>
                {c.title && <h2 id={headingId}>{c.title}</h2>}
                {paragraphs(c.description).map((p) => <p key={p}>{p}</p>)}
              </div>
              {c.buttons.length > 0 && (
                <div className="btn-row">
                  {c.buttons.map((b, i) => <SmartLink key={`${b.url}-${i}`} href={b.url} className={`btn ${i === 0 ? 'btn--gold' : 'btn--ghost-light'}`}>{b.text}</SmartLink>)}
                </div>
              )}
            </div>
          </div>
        </section>
      );
    case 'video':
      return (
        <section className={cls} style={style} {...labelled}>
          <div className="container container--narrow">
            <Head c={c} id={headingId} center />
            {c.videoEmbed && (
              <div className="dyn-video reveal">
                <iframe src={c.videoEmbed} title={c.title || 'Video'} loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
              </div>
            )}
            <Buttons buttons={c.buttons} dark={dark} center />
          </div>
        </section>
      );
    case 'team':
      return (
        <section className={cls} style={style} {...labelled}>
          <div className="container">
            <Head c={c} id={headingId} />
            <div className="grid grid-4">
              {c.items.map((it, i) => (
                <article key={i} className="card card--media dyn-member reveal">
                  {it.image ? <Photo image={it.image} ratio="4 / 5" className="card__media" /> : null}
                  <div className="card__body">
                    <h3 style={{ marginBottom: '0.25rem' }}>{it.title}</h3>
                    {it.subtitle && <p className="dyn-member__role">{it.subtitle}</p>}
                    {paragraphs(it.text).map((p) => <p key={p} className="muted">{p}</p>)}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      );
    case 'timeline':
      return (
        <section className={cls} style={style} {...labelled}>
          <div className="container container--narrow">
            <Head c={c} id={headingId} />
            <ol className="dyn-timeline">
              {c.items.map((it, i) => (
                <li key={i} className="reveal">
                  {(it.subtitle || it.value) && <span className="dyn-timeline__when">{it.subtitle || it.value}</span>}
                  {it.title && <h3>{it.title}</h3>}
                  {paragraphs(it.text).map((p) => <p key={p} className="muted">{p}</p>)}
                </li>
              ))}
            </ol>
          </div>
        </section>
      );
    default:
      return null;
  }
}
