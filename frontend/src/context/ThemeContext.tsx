import React, { createContext, useContext, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { type CameroonSeason, getCameroonSeason } from '../theme/cameroonSeasons.ts';

type Theme = 'light' | 'dark';

interface ThemeContextValue {
  theme: Theme;
  season: CameroonSeason;
  toggleTheme: (e?: React.MouseEvent<HTMLElement>) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getInitialTheme(): Theme {
  if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) {
    return 'dark';
  }
  try {
    const saved = localStorage.getItem('savoirplus-theme');
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'light';
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const [season, setSeason] = useState<CameroonSeason>(() => getCameroonSeason());

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('savoirplus-theme', theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    const syncSeason = () => {
      const current = getCameroonSeason();
      setSeason((prev) => (prev.id === current.id ? prev : current));
      document.documentElement.dataset.season = current.id;
    };
    syncSeason();
    const timer = window.setInterval(syncSeason, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const toggleTheme = (e?: React.MouseEvent<HTMLElement>) => {
    const nextTheme: Theme = theme === 'light' ? 'dark' : 'light';
    const root = document.documentElement;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    if (e) {
      if (e.clientX || e.clientY) {
        x = e.clientX;
        y = e.clientY;
      } else if (e.currentTarget) {
        const rect = e.currentTarget.getBoundingClientRect();
        x = rect.left + rect.width / 2;
        y = rect.top + rect.height / 2;
      }
    }

    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    root.style.setProperty('--reveal-x', `${x}px`);
    root.style.setProperty('--reveal-y', `${y}px`);
    root.style.setProperty('--reveal-r', `${Math.ceil(maxRadius)}px`);

    const docWithVT = document as Document & {
      startViewTransition?: (cb: () => void) => { finished: Promise<void> };
    };

    if (typeof docWithVT.startViewTransition === 'function' && !prefersReduced) {
      docWithVT.startViewTransition(() => {
        flushSync(() => {
          root.classList.toggle('dark', nextTheme === 'dark');
          setTheme(nextTheme);
        });
      });
    } else {
      root.classList.add('theme-smooth-fallback');
      setTheme(nextTheme);
      window.setTimeout(() => {
        root.classList.remove('theme-smooth-fallback');
      }, 420);
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, season, toggleTheme }}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
