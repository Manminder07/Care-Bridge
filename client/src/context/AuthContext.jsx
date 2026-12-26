// Developer A - Authentication context with token persistence, /auth/me hydration, and auto-logout.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../api/axios.js';
import { endpoints } from '../api/endpoints.js';

const TOKEN_KEY = 'carebridge_token';
const USER_KEY = 'carebridge_user';
const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY));
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));

  const persistSession = useCallback((nextToken, nextUser) => {
    if (nextToken) {
      localStorage.setItem(TOKEN_KEY, nextToken);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
    if (nextUser) {
      localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    } else {
      localStorage.removeItem(USER_KEY);
    }
    setToken(nextToken || null);
    setUser(nextUser || null);
  }, []);

  const logout = useCallback(() => {
    persistSession(null, null);
    setLoading(false);
  }, [persistSession]);

  const refreshUser = useCallback(async () => {
    const activeToken = localStorage.getItem(TOKEN_KEY);
    if (!activeToken) {
      setLoading(false);
      return null;
    }
    try {
      const { data } = await api.get(endpoints.auth.me);
      const freshUser = data?.data?.user || data?.data || data?.user || null;
      if (!freshUser || freshUser.isBlocked) {
        logout();
        return null;
      }
      persistSession(activeToken, freshUser);
      return freshUser;
    } catch {
      logout();
      return null;
    } finally {
      setLoading(false);
    }
  }, [logout, persistSession]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(
    async (credentials) => {
      const { data } = await api.post(endpoints.auth.login, credentials);
      const nextToken = data?.data?.token || data?.token;
      const nextUser = data?.data?.user || data?.user;
      persistSession(nextToken, nextUser);
      return { token: nextToken, user: nextUser };
    },
    [persistSession]
  );

  const register = useCallback(
    async (payload) => {
      const { data } = await api.post(endpoints.auth.register, payload);
      const nextToken = data?.data?.token || data?.token;
      const nextUser = data?.data?.user || data?.user;
      if (nextToken && nextUser) {
        persistSession(nextToken, nextUser);
      }
      return { token: nextToken, user: nextUser, raw: data };
    },
    [persistSession]
  );

  const updateUser = useCallback(
    (nextUser) => {
      persistSession(localStorage.getItem(TOKEN_KEY), nextUser);
    },
    [persistSession]
  );

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      login,
      register,
      logout,
      refreshUser,
      updateUser,
      isAuthenticated: Boolean(token && user),
    }),
    [user, token, loading, login, register, logout, refreshUser, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
