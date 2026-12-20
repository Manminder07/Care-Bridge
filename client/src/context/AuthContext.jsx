// Developer A owns the final auth flow; this scaffold keeps the app renderable.
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../api/axios.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('carebridge_token'));
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('carebridge_user'));
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (token) localStorage.setItem('carebridge_token', token);
    else localStorage.removeItem('carebridge_token');
  }, [token]);

  useEffect(() => {
    if (user) localStorage.setItem('carebridge_user', JSON.stringify(user));
    else localStorage.removeItem('carebridge_user');
  }, [user]);

  const login = async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);
    setToken(data.data?.token || data.token);
    setUser(data.data?.user || data.user);
    return data;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
  };

  const value = useMemo(
    () => ({ user, token, login, logout, isAuthenticated: Boolean(token) }),
    [user, token],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);