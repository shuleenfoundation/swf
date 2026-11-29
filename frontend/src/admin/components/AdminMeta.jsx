import { createContext, useContext } from 'react';
import { useFetch } from '../../hooks/useFetch.js';

const MetaContext = createContext(null);

/** Enumerations (statuses, types…) from GET /api/admin/meta. */
export function AdminMetaProvider({ children }) {
  const { data } = useFetch('/admin/meta');
  return <MetaContext.Provider value={data}>{children}</MetaContext.Provider>;
}
export const useAdminMeta = () => useContext(MetaContext);
