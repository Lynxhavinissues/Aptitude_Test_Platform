import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../api';

const STORAGE_KEYS = {
  apiBase: 'aptitude_api_base',
  token: 'aptitude_auth_token',
  user: 'aptitude_auth_user',
};

const AuthContext = createContext(null);

const DEFAULT_API_BASE =
  import.meta.env.VITE_API_URL || 'https://aptitude-test-platform-backend-4.onrender.com';

function getInitialApiBase() {
  const saved = localStorage.getItem(STORAGE_KEYS.apiBase);
  const isLocalHost =
    window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  if (saved && (isLocalHost || !saved.includes('localhost'))) {
    return saved;
  }
  return DEFAULT_API_BASE;
}

export function AuthProvider({ children }) {
  const [apiBase, setApiBaseState] = useState(getInitialApiBase);
  const [token, setToken] = useState(() => localStorage.getItem(STORAGE_KEYS.token) || '');
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.user);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [loadingSession, setLoadingSession] = useState(Boolean(token));
  const [backendStatus, setBackendStatus] = useState('checking'); // checking | online | offline
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const setApiBase = useCallback((url) => {
    const cleaned = url.trim().replace(/\/+$/, '');
    localStorage.setItem(STORAGE_KEYS.apiBase, cleaned);
    setApiBaseState(cleaned);
  }, []);

  const setSession = useCallback((nextToken, nextUser) => {
    setToken(nextToken || '');
    setUser(nextUser || null);
    if (nextToken && nextUser) {
      localStorage.setItem(STORAGE_KEYS.token, nextToken);
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(nextUser));
    } else {
      localStorage.removeItem(STORAGE_KEYS.token);
      localStorage.removeItem(STORAGE_KEYS.user);
    }
  }, []);

  const logout = useCallback(() => {
    setSession('', null);
    addToast('Signed out.');
  }, [setSession, addToast]);

  const api = useCallback(
    (path, options = {}) => apiRequest(apiBase, path, options, token),
    [apiBase, token]
  );

  // Check backend health whenever apiBase changes
  useEffect(() => {
    let active = true;
    setBackendStatus('checking');
    fetch(`${apiBase.replace(/\/+$/, '')}/health`)
      .then((res) => {
        if (!active) return;
        setBackendStatus(res.ok ? 'online' : 'offline');
      })
      .catch(() => {
        if (!active) return;
        setBackendStatus('offline');
      });
    return () => {
      active = false;
    };
  }, [apiBase]);

  // Verify stored token on initial load
  useEffect(() => {
    if (!token) {
      setLoadingSession(false);
      return;
    }
    let active = true;
    apiRequest(apiBase, '/api/auth/me', {}, token)
      .then((data) => {
        if (!active) return;
        setSession(token, data.user);
      })
      .catch(() => {
        if (!active) return;
        setSession('', null);
      })
      .finally(() => {
        if (active) setLoadingSession(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AuthContext.Provider
      value={{
        apiBase,
        setApiBase,
        token,
        user,
        setSession,
        logout,
        api,
        loadingSession,
        backendStatus,
        toasts,
        addToast,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
