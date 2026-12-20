import { Bookmark, LogOut, Search } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.tsx';
import type { UserPublic } from '../../types.ts';
import { LanguageToggle } from '../shared/LanguageToggle.tsx';
import { ThemeToggle } from '../shared/ThemeToggle.tsx';
import type { StudentSection } from './types.ts';

interface WorkspaceHeaderProps {
  user: UserPublic | null;
  section: StudentSection;
  searchQ: string;
  onChangeSearch: (q: string) => void;
  onNavigate: (path: string) => void;
  onLogout: () => void;
}

export function WorkspaceHeader({
  user,
  section,
  searchQ,
  onChangeSearch,
  onNavigate,
  onLogout,
}: WorkspaceHeaderProps) {
  const { lang, t } = useLanguage();

  const sectionTitles: Record<StudentSection, string> = {
    accueil: 'Savoir+',
    catalogue: t.workspace.navCatalog,
    annales: lang === 'en' ? 'Past Papers' : 'Annales & Formules',
    'plus-tard': t.workspace.navWatchLater,
    progression: t.workspace.navProgress,
    profil: t.workspace.navProfile,
  };

  const initials = `${user?.prenom?.[0] || ''}${user?.nom?.[0] || ''}`.toUpperCase() || 'S';

  return (
    <>
      {/* Mobile / Tablet Compact Native App Top Bar (< lg) */}
      <header className="lg:hidden sticky top-0 z-30 border-b border-neutral-200/80 dark:border-neutral-800/80 bg-[#FAFAFA]/92 dark:bg-[#000000]/92 backdrop-blur-md">
        <div className="flex h-14 items-center justify-between gap-2 px-3 sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => onNavigate('/app/profil')}
              aria-label={t.workspace.navProfile}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neutral-950 dark:bg-white text-xs font-bold text-white dark:text-neutral-950 cursor-pointer"
            >
              {initials}
            </button>
            <div className="min-w-0">
              <span className="font-display text-sm sm:text-base font-bold text-neutral-950 dark:text-white truncate block leading-tight">
                {section === 'accueil' ? (
                  <>
                    Savoir<span className="text-accent">+</span>
                  </>
                ) : (
                  sectionTitles[section]
                )}
              </span>
              {user?.classeNom && (
                <span className="block text-[10px] font-medium text-neutral-500 dark:text-neutral-400 truncate leading-tight">
                  {user.cycleNom} · {user.classeNom}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-0.5 shrink-0">
            <LanguageToggle compact />
            <ThemeToggle compact />
            <button
              type="button"
              onClick={() => onNavigate('/app/plus-tard')}
              aria-label={t.workspace.navWatchLater}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-neutral-700 dark:text-neutral-200 cursor-pointer"
            >
              <Bookmark className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                onLogout();
                onNavigate('/');
              }}
              aria-label={t.common.logout}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-neutral-700 dark:text-neutral-200 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Desktop Top Bar (lg+) */}
      <header className="hidden lg:block sticky top-0 z-30 border-b border-neutral-200 dark:border-neutral-800 bg-[#FAFAFA]/90 dark:bg-[#000000]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-8 py-3.5">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="font-display text-xl font-extrabold tracking-tight text-neutral-950 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            Savoir<span className="text-accent">+</span>
          </button>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (section !== 'accueil') onNavigate('/app');
            }}
            className="flex flex-1 max-w-md items-center gap-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111111] px-3 py-2"
          >
            <Search className="h-4 w-4 text-neutral-400 shrink-0" />
            <input
              type="search"
              value={searchQ}
              onChange={(e) => {
                onChangeSearch(e.target.value);
                if (section !== 'accueil') onNavigate('/app');
              }}
              placeholder={t.workspace.searchPlaceholder}
              className="w-full bg-transparent text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none"
            />
          </form>

          <div className="flex items-center gap-2.5 shrink-0">
            <LanguageToggle className="h-9 shadow-none" />
            <ThemeToggle className="h-9 w-9 shadow-none" />
            <button
              type="button"
              onClick={() => {
                onLogout();
                onNavigate('/');
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 px-3 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 whitespace-nowrap cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{t.common.logout}</span>
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
