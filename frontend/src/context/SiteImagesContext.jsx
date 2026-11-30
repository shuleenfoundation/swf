import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api.js';

const SiteImagesContext = createContext({ bySlot: {}, loaded: false, refresh: () => {} });

/** Website photos managed in the CMS (URLs pointing at Google Drive), keyed "page/section". */
export function SiteImagesProvider({ children }) {
  const [bySlot, setBySlot] = useState({});
  const [loaded, setLoaded] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let alive = true;
    api
      .get('/images')
      .then((res) => {
        if (!alive) return;
        const map = {};
        for (const img of res.data || []) {
          const key = `${img.page}/${img.section}`;
          if (img.page && img.section && !map[key]) map[key] = img;
        }
        setBySlot(map);
      })
      .catch(() => {})
      .finally(() => alive && setLoaded(true));
    return () => { alive = false; };
  }, [version]);

  const value = useMemo(() => ({ bySlot, loaded, refresh: () => setVersion((v) => v + 1) }), [bySlot, loaded]);
  return <SiteImagesContext.Provider value={value}>{children}</SiteImagesContext.Provider>;
}

export const useSiteImages = () => useContext(SiteImagesContext);
