import { Fragment } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Eye } from 'lucide-react';
import { usePageSections } from '../../hooks/usePageSections.js';
import DynamicSection from './DynamicSection.jsx';
import { sectionFields } from '../../content/sectionDefaults.js';

/**
 * Renders a CMS-managed page from MongoDB: built-in sections (render functions keyed as in BUILTIN_SECTIONS on the
 * server, called with that section's published text fields) and custom sections, in the published order and
 * visibility. Until the page has loaded (or if the API is unreachable) built-in sections render with their
 * default content in default order.
 */
export default function PageBuilder({ page, builtins }) {
  const { entries, preview } = usePageSections(page);
  const { pathname } = useLocation();
  const list = entries || Object.keys(builtins).map((key) => ({ kind: 'builtin', key }));
  return (
    <>
      {preview && (
        <div className="preview-bar" role="status">
          <Eye aria-hidden="true" /> <strong>Draft preview</strong> – unpublished changes are shown. Visitors still see the published page.
          <Link to={pathname} className="preview-bar__exit">Exit preview</Link>
        </div>
      )}
      {list.map((e) =>
        e.kind === 'builtin'
          ? <Fragment key={`b-${e.key}`}>{builtins[e.key] ? builtins[e.key](sectionFields(page, e.key, e.fields)) : null}</Fragment>
          : <DynamicSection key={`s-${e.id}`} id={e.id} content={e.content} />
      )}
    </>
  );
}
