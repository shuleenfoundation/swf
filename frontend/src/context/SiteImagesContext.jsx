import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api.js';

const SiteImagesContext = createContext({ bySlot: {}, refresh: () => {} });

/** Website photos managed in the CMS (URLs pointing at Google Drive). Pages render their designed
 *  placeholder panels until – and unless – a published image exists for a slot. */
export function SiteImagesProvider({ children }) {
  const [bySlot, setBySlot] = useState({});
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let alive = true;
    api
      .get('/images')
      .then((res) => {
        if (!alive) return;
        const map = {};
        for (const img of res.data || []) if (img.slot && !map[img.slot]) map[img.slot] = img;
        setBySlot(map);
      })
      .catch(() => {});
    return () => { alive = false; };
  }, [version]);

  const value = useMemo(() => ({ bySlot, refresh: () => setVersion((v) => v + 1) }), [bySlot]);
  return <SiteImagesContext.Provider value={value}>{children}</SiteImagesContext.Provider>;
}

export const useSiteImages = () => useContext(SiteImagesContext);
