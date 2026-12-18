import React, { createContext, useCallback, useContext, useState } from 'react';
import type { UserPublic } from '../types.ts';

interface AuthContextValue {
  user: UserPublic | null;
  token: string | null;
  setSession: (token: string, user: UserPublic) => void;
  updateUser: (user: UserPublic) => void;
  logout: () => void;
  apiFetch: <T>(url: string, options?: RequestInit) => Promise<T>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Keep JWT strictly in React memory (never persisted in localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserPublic | null>(null);

  const setSession = useCallback((nextToken: string, nextUser: UserPublic) => {
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const updateUser = useCallback((nextUser: UserPublic) => {
    setUser(nextUser);
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  const apiFetch = useCallback(
    async <T,>(url: string, options: RequestInit = {}): Promise<T> => {
      const headers = new Headers(options.headers || {});
      if (!headers.has('Content-Type') && options.body) {
        headers.set('Content-Type', 'application/json');
      }
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      const res = await fetch(url, { ...options, headers });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 401) {
          // Clear expired/invalid in-memory session so RouterView returns cleanly to /connexion
          setToken(null);
          setUser(null);
        }
        const msg = (data as { error?: string }).error || `Erreur (${res.status})`;
        const err = new Error(msg) as Error & { status?: number; payload?: unknown };
        err.status = res.status;
        err.payload = data;
        throw err;
      }
      return data as T;
    },
    [token]
  );

  return (
    <AuthContext.Provider value={{ user, token, setSession, updateUser, logout, apiFetch }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
