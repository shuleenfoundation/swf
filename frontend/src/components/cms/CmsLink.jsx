import { Link } from 'react-router-dom';

/** A link whose target is edited in the CMS: site paths use the router, "#anchor" stays on the page,
 *  https:// opens in a new tab, mailto:/tel: are plain links. */
export default function CmsLink({ to, className, children, ...rest }) {
  const href = String(to || '');
  if (href.startsWith('/')) return <Link to={href} className={className} {...rest}>{children}</Link>;
  if (href.startsWith('https://')) {
    return <a href={href} className={className} target="_blank" rel="noopener noreferrer" {...rest}>{children}<span className="sr-only"> (opens in a new tab)</span></a>;
  }
  return <a href={href || '#'} className={className} {...rest}>{children}</a>;
}
