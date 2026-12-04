import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../services/api.js';

/**
 * Section order and custom sections of a CMS-managed page. With `?preview=draft` a signed-in admin sees the
 * unpublished draft (the preview API requires an admin session; anyone else silently gets the published page).
 * Returns `entries: null` while loading or on error – callers then show the built-in sections in default order.
 */
// Pages whose drafts can still be managed (and previewed) from the admin panel. Home, About, Get Involved and
// Contact are no longer managed there, so they always show their published content.
const PREVIEWABLE_PAGES = ['services'];

export function usePageSections(page) {
  const { search } = useLocation();
  const wantsPreview = PREVIEWABLE_PAGES.includes(page) && new URLSearchParams(search).get('preview') === 'draft';
  const [state, setState] = useState({ entries: null, preview: false });

  useEffect(() => {
    const ctrl = new AbortController();
    const load = (path, preview) => api.get(path, { signal: ctrl.signal }).then((res) => setState({ entries: res.data.entries, preview }));
    const published = () => load(`/pages/${page}`, false).catch(() => {});
    (wantsPreview ? load(`/cms/pages/${page}/preview`, true).catch((e) => e.name !== 'AbortError' && published()) : published());
    return () => ctrl.abort();
  }, [page, wantsPreview]);

  return state;
}
