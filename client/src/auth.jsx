import { createContext, useContext, useEffect, useState } from 'react';
import { api, getToken, setToken, clearToken } from './api.js';

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      if (getToken()) {
        try {
          const { user } = await api('/auth/me');
          setUser(user);
        } catch { clearToken(); }
      }
      setReady(true);
    })();
  }, []);

  const login = async (name, pin) => {
    const { token, user } = await api('/auth/login', { method: 'POST', body: { name, pin } });
    setToken(token); setUser(user);
    return user;
  };
  const setup = async (name, pin, pin_confirm) => {
    const { token, user } = await api('/auth/setup', { method: 'POST', body: { name, pin, pin_confirm } });
    setToken(token); setUser(user);
    return user;
  };
  const register = async (name, pin, pin_confirm) => {
    const { token, user } = await api('/auth/register', { method: 'POST', body: { name, pin, pin_confirm } });
    setToken(token); setUser(user);
    return user;
  };
  const logout = () => { clearToken(); setUser(null); };

  return (
    <AuthCtx.Provider value={{ user, ready, login, setup, register, logout }}>
      {children}
    </AuthCtx.Provider>
  );
}
