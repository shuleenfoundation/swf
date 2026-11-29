import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api.js';
import { defaultSiteContent } from '../content/defaults.js';

const SiteContentContext = createContext({ content: defaultSiteContent, refresh: () => {} });

/** Editable site content (contact details, social links, hero text…). Renders instantly with the
 *  official document defaults, then merges whatever the admin has saved in the CMS. */
export function SiteContentProvider({ children }) {
  const [content, setContent] = useState(defaultSiteContent);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let alive = true;
    api
      .get('/content')
      .then((res) => {
        if (!alive) return;
        const merged = { ...defaultSiteContent };
        for (const k of Object.keys(res.data || {})) merged[k] = { ...defaultSiteContent[k], ...res.data[k] };
        setContent(merged);
      })
      .catch(() => {});
    return () => { alive = false; };
  }, [version]);

  const value = useMemo(() => ({ content, refresh: () => setVersion((v) => v + 1) }), [content]);
  return <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>;
}

export const useSiteContent = () => useContext(SiteContentContext);
