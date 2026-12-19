import React, { createContext, useCallback, useContext, useState } from 'react';
import type { UserPublic } from '../types.ts';
import { classesEducatives, cyclesEducatifs, systemesEducatifs } from '../data/niveaux.ts';
import { backendUrl, isBackendConfigured, updateLocalAccount } from '../services/localAuth.ts';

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
      if (!isBackendConfigured()) {
        const loadVitrine = async () => {
          const response = await fetch('/vitrine.json');
          if (!response.ok) throw new Error('Impossible de charger les données locales.');
          return await response.json() as {
            taxonomie: { systemes: typeof systemesEducatifs; cycles: typeof cyclesEducatifs; classes: typeof classesEducatives; matieres: unknown[]; chapitres: unknown[] };
            apercuLecons: Array<Record<string, unknown> & { classeId: string; id: string }>;
            formules: unknown[];
          };
        };

        const pathname = url.split('?')[0];
        const vitrine = await (async () => {
          if (pathname === '/api/catalogue/taxonomie' || pathname === '/api/accueil' || pathname === '/api/catalogue/lecons' || pathname === '/api/recherche' || pathname.startsWith('/api/lecons/') || pathname === '/api/plus-tard') {
            return await loadVitrine();
          }
          return null;
        })();

        const localClasses = vitrine?.taxonomie?.classes || classesEducatives;
        const localLessons = vitrine?.apercuLecons || [];
        const filtered = user
          ? localLessons.filter((lesson) => lesson.classeId === user.classeId)
          : localLessons;

        if (pathname === '/api/catalogue/taxonomie') {
          return (vitrine?.taxonomie || { systemes: systemesEducatifs, cycles: cyclesEducatifs, classes: classesEducatives, matieres: [], chapitres: [] }) as T;
        }
        if (pathname === '/api/accueil') {
          return { nouveautesClasse: filtered.slice(0, 6), enCours: [], hasActiveSubscription: false } as T;
        }
        if (pathname === '/api/catalogue/lecons' || pathname === '/api/recherche') {
          return { lecons: filtered.slice(0, 9), pagination: { total: filtered.length, totalPages: Math.max(1, Math.ceil(filtered.length / 9)) } } as T;
        }
        if (pathname === '/api/plus-tard') {
          return { lecons: [] } as T;
        }
        if (pathname === '/api/historique') {
          return { historique: [], chapterProgress: [] } as T;
        }
        if (pathname === '/api/abonnements') {
          const data = vitrine || await loadVitrine();
          return { formules: data.formules, abonnements: [], paiements: [], hasActiveSubscription: false } as T;
        }
        if (pathname === '/api/profil' && options.method === 'PUT') {
          const body = options.body ? JSON.parse(String(options.body)) as { prenom?: string; nom?: string; classeId?: string; motDePasse?: string } : {};
          const nextUser = user ? updateLocalAccount(user, body) : user;
          if (nextUser) setUser(nextUser);
          return { user: nextUser } as T;
        }
        if (pathname === '/api/profil') {
          return { user } as T;
        }
        if (pathname.startsWith('/api/lecons/')) {
          const id = pathname.split('/').pop();
          const lesson = localLessons.find((item) => item.id === id) || filtered[0];
          if (!lesson) throw new Error('Leçon introuvable.');
          return { lecon: lesson, commentaires: [], suggestions: filtered.filter((item) => item.id !== lesson.id).slice(0, 3) } as T;
        }
        if (pathname.startsWith('/api/')) {
          if (pathname.includes('/jaime')) return { likedByMe: false, likesCount: 0 } as T;
          if (pathname.includes('/plus-tard/')) return { inWatchLater: false } as T;
          if (pathname.includes('/progression')) return { progression: { terminee: false } } as T;
          if (pathname.includes('/commentaires')) return { commentaire: null } as T;
          if (pathname.startsWith('/api/commentaires/')) return {} as T;
        }

        return {} as T;
      }

      const headers = new Headers(options.headers || {});
      if (!headers.has('Content-Type') && options.body) headers.set('Content-Type', 'application/json');
      if (token) headers.set('Authorization', `Bearer ${token}`);
      const res = await fetch(backendUrl(url), { ...options, headers });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 401) {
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
    [token, user]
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
