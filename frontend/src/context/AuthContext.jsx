import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, tokenStore } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [apiOnline, setApiOnline] = useState(true);
  const [demoSession, setDemoSession] = useState(() => localStorage.getItem('portify_demo_session') === '1');

  const checkHealth = useCallback(async () => {
    try {
      await api.health();
      setApiOnline(true);
      return true;
    } catch {
      setApiOnline(false);
      return false;
    }
  }, []);

  const loadSession = useCallback(async () => {
    const token = tokenStore.getAccess();
    if (!token) {
      await checkHealth();
      setLoading(false);
      return;
    }
    try {
      const res = await api.auth.me();
      setUser(res.data.user);
      setApiOnline(true);
    } catch (err) {
      if (err.isNetworkError) {
        setApiOnline(false);
      } else {
        tokenStore.clear();
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  }, [checkHealth]);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  const login = async (email, password) => {
    const res = await api.auth.login({ email, password });
    tokenStore.set(res.data.accessToken, res.data.refreshToken);
    localStorage.removeItem('portify_demo_session');
    setDemoSession(false);
    setUser(res.data.user);
    setApiOnline(true);
    return res;
  };

  const signup = async (fullName, email, password) => {
    const res = await api.auth.signup({ fullName, email, password });
    tokenStore.set(res.data.accessToken, res.data.refreshToken);
    localStorage.removeItem('portify_demo_session');
    setDemoSession(false);
    setUser(res.data.user);
    setApiOnline(true);
    return res;
  };

  const logout = async () => {
    try {
      if (tokenStore.getAccess()) await api.auth.logout();
    } catch {
      // ignore network failure on logout
    }
    tokenStore.clear();
    localStorage.removeItem('portify_demo_session');
    setDemoSession(false);
    setUser(null);
  };

  const enterDemoSandbox = () => {
    localStorage.setItem('portify_demo_session', '1');
    setDemoSession(true);
  };

  const exitDemoSandbox = () => {
    localStorage.removeItem('portify_demo_session');
    setDemoSession(false);
  };

  const refreshUser = async () => {
    const res = await api.auth.me();
    setUser(res.data.user);
    return res.data.user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        apiOnline,
        demoSession,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'ADMIN',
        login,
        signup,
        logout,
        refreshUser,
        checkHealth,
        enterDemoSandbox,
        exitDemoSandbox,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
