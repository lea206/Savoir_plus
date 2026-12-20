import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext.tsx';
import type { UserPublic } from '../../types.ts';
import { LanguageToggle } from '../shared/LanguageToggle.tsx';
import { ThemeToggle } from '../shared/ThemeToggle.tsx';

interface VitrineNavbarProps {
  user: UserPublic | null;
  scrolled: boolean;
  onNavigate: (path: string) => void;
}

export function VitrineNavbar({ user, scrolled, onNavigate }: VitrineNavbarProps) {
  const { lang, t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { href: '#apercu', label: t.vitrine.navCatalog },
    { href: '#atouts', label: lang === 'en' ? 'Tools' : 'Atouts' },
    { href: '#methode', label: t.vitrine.navMethod },
    { href: '#formules', label: t.vitrine.navPlans },
    { href: '#faq', label: 'FAQ' },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-30 px-2.5 sm:px-6 pt-3 sm:pt-4 pointer-events-none">
      <div
        className={`pointer-events-auto mx-auto flex w-full max-w-6xl min-w-0 items-center justify-between gap-2 sm:gap-4 overflow-hidden rounded-full border bg-white/95 dark:bg-[#111111]/92 backdrop-blur-md pl-2.5 pr-1.5 sm:pl-4 sm:pr-2 lg:pl-5 lg:pr-2.5 py-1.5 sm:py-2 transition-all duration-300 ${
          scrolled
            ? 'border-neutral-300/90 dark:border-white/20 shadow-[0_8px_30px_rgba(2,6,23,0.10)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.55)]'
            : 'border-white/60 dark:border-white/10 shadow-[0_6px_24px_rgba(2,6,23,0.08)] dark:shadow-[0_6px_24px_rgba(0,0,0,0.4)]'
        }`}
      >
        <button
          type="button"
          onClick={() => {
            setMenuOpen(false);
            onNavigate('/');
          }}
          className="inline-flex min-w-0 items-center gap-2 font-display text-base sm:text-lg lg:text-xl font-extrabold tracking-tight text-neutral-950 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span
            aria-hidden="true"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-extrabold text-white"
          >
            S+
          </span>
          <span className="hidden min-[390px]:inline">
            Savoir<span className="text-accent">+</span>
          </span>
        </button>

        <nav className="hidden lg:flex items-center gap-5 xl:gap-7 text-sm font-medium text-neutral-700 dark:text-neutral-200 min-w-0">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-neutral-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-0.5 sm:gap-1.5 shrink-0">
          <LanguageToggle compact />
          <ThemeToggle compact />
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onNavigate(user ? '/app' : '/connexion');
            }}
            className="btn-sheen inline-flex h-8 sm:h-9 items-center justify-center rounded-full bg-accent hover:bg-accent-hover px-3 sm:px-5 text-xs sm:text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {user ? t.vitrine.openSpace : t.vitrine.signIn}
          </button>
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-label={lang === 'en' ? 'Open menu' : 'Ouvrir le menu'}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="lg:hidden inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Compact mobile anchor menu */}
      {menuOpen && (
        <nav
          aria-label={lang === 'en' ? 'Page sections' : 'Sections de la page'}
          className="pointer-events-auto lg:hidden mx-auto mt-2 max-w-6xl rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/98 dark:bg-[#111111]/98 backdrop-blur-md p-2 shadow-xl flex flex-col"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800/80"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onNavigate(user ? '/app' : '/connexion');
            }}
            className="mt-1 rounded-xl px-4 py-2.5 text-left text-sm font-semibold text-accent hover:bg-accent/10 cursor-pointer"
          >
            {t.vitrine.navWorkspace}
          </button>
        </nav>
      )}
    </header>
  );
}
