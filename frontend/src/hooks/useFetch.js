import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../services/api.js';

/** GET a resource with loading / error / reload handling. Pass `null` as path to skip. */
export function useFetch(path, query) {
  const key = path ? path + JSON.stringify(query || {}) : null;
  const [state, setState] = useState({ data: undefined, meta: undefined, loading: Boolean(path), error: null });
  const [tick, setTick] = useState(0);
  const queryRef = useRef(query);
  queryRef.current = query;

  useEffect(() => {
    if (!key) return undefined;
    const ctrl = new AbortController();
    setState((s) => ({ ...s, loading: true, error: null }));
    api
      .get(path, { query: queryRef.current, signal: ctrl.signal })
      .then((res) => setState({ data: res.data, meta: res.meta, loading: false, error: null }))
      .catch((err) => {
        if (err.name !== 'AbortError') setState((s) => ({ ...s, loading: false, error: err }));
      });
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, reload, setData: (data) => setState((s) => ({ ...s, data })) };
}
