import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api.js';

const OptionsContext = createContext(null);

/** Form option lists (enquiry types, volunteer interests…) served by the API so they never drift. */
export function OptionsProvider({ children }) {
  const [state, setState] = useState({ options: null, loading: true, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setState((s) => ({ ...s, loading: true, error: null }));
    api
      .get('/options')
      .then((res) => setState({ options: res.data, loading: false, error: null }))
      .catch((error) => setState({ options: null, loading: false, error }));
  }, [attempt]);

  return <OptionsContext.Provider value={{ ...state, retry: () => setAttempt((a) => a + 1) }}>{children}</OptionsContext.Provider>;
}

export const useOptions = () => useContext(OptionsContext);
