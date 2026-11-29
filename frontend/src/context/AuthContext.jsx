import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, setUnauthorizedHandler } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [status, setStatus] = useState('checking'); // checking | authenticated | anonymous

  useEffect(() => {
    let alive = true;
    api
      .get('/auth/session')
      .then((res) => {
        if (!alive) return;
        setAdmin(res.data.admin);
        setStatus(res.data.admin ? 'authenticated' : 'anonymous');
      })
      .catch(() => alive && (setAdmin(null), setStatus('anonymous')));
    setUnauthorizedHandler(() => {
      setAdmin(null);
      setStatus('anonymous');
    });
    return () => {
      alive = false;
      setUnauthorizedHandler(null);
    };
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    setAdmin(res.data.admin);
    setStatus('authenticated');
    return res.data.admin;
  }, []);

  const logout = useCallback(async () => {
    try { await api.post('/auth/logout'); } finally {
      setAdmin(null);
      setStatus('anonymous');
    }
  }, []);

  const value = useMemo(
    () => ({ admin, status, login, logout, setAdmin, can: (...roles) => Boolean(admin && roles.includes(admin.role)) }),
    [admin, status, login, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
