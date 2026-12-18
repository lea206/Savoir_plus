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
  const { t } = useLanguage();

  return (
    <header className="fixed top-0 left-0 right-0 z-30 px-3 sm:px-6 transition-all duration-300">
      <div
        className={`mx-auto flex max-w-6xl items-center justify-between gap-4 sm:gap-8 transition-all duration-300 ${
          scrolled
            ? 'mt-3 rounded-xl border border-neutral-950 dark:border-white/35 bg-[#FAFAFA]/92 dark:bg-[#0B0E14]/92 px-4 sm:px-6 py-3 backdrop-blur-md shadow-sm'
            : 'mt-0 rounded-xl border border-transparent bg-transparent px-1 sm:px-2 py-5'
        }`}
      >
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="font-display text-xl font-extrabold tracking-tight text-neutral-950 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
        >
          Savoir<span className="text-accent">+</span>
        </button>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-neutral-700 dark:text-neutral-200">
          <a
            href="#apercu"
            className="hover:text-neutral-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            {t.vitrine.navCatalog}
          </a>
          <a
            href="#methode"
            className="hover:text-neutral-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            {t.vitrine.navMethod}
          </a>
          <a
            href="#formules"
            className="hover:text-neutral-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            {t.vitrine.navPlans}
          </a>
          <button
            type="button"
            onClick={() => onNavigate(user ? '/app' : '/connexion')}
            className="hover:text-neutral-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.vitrine.navWorkspace}
          </button>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <LanguageToggle className="h-9 shadow-none" />
          <ThemeToggle className="h-9 w-9 shadow-none" />
          <button
            type="button"
            onClick={() => onNavigate(user ? '/app' : '/connexion')}
            className="btn-sheen inline-flex items-center gap-2 rounded-xl border border-neutral-950 dark:border-white bg-neutral-950 dark:bg-white px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white dark:text-neutral-950 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {user ? t.vitrine.openSpace : t.vitrine.signIn}
          </button>
        </div>
      </div>
    </header>
  );
}
