import { Bookmark, BookOpenCheck, Clock, FolderTree, Home, User } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.tsx';
import type { UserPublic } from '../../types.ts';
import type { StudentSection } from './types.ts';

interface WorkspaceSidebarProps {
  user: UserPublic | null;
  hasSub: boolean;
  section: StudentSection;
  onNavigate: (path: string) => void;
}

export function WorkspaceSidebar({
  user,
  hasSub,
  section,
  onNavigate,
}: WorkspaceSidebarProps) {
  const { lang, t } = useLanguage();

  const navItems: { id: StudentSection; label: string; path: string; icon: typeof Home }[] = [
    { id: 'accueil', label: t.workspace.navHome, path: '/app', icon: Home },
    { id: 'catalogue', label: t.workspace.navCatalog, path: '/app/catalogue', icon: FolderTree },
    {
      id: 'annales',
      label: lang === 'en' ? 'Past Papers' : 'Annales',
      path: '/app/annales',
      icon: BookOpenCheck,
    },
    { id: 'plus-tard', label: t.workspace.navWatchLater, path: '/app/plus-tard', icon: Bookmark },
    { id: 'progression', label: t.workspace.navProgress, path: '/app/progression', icon: Clock },
    { id: 'profil', label: t.workspace.navProfile, path: '/app/profil', icon: User },
  ];

  const isFreeClass = user?.classeNom === '6e' || user?.classeNom === '5e';

  return (
    <aside className="hidden lg:block lg:col-span-3 space-y-6">
      <div className="border-b border-neutral-200 dark:border-neutral-800 pb-4 px-2 space-y-1">
        <p className="font-display text-sm font-bold text-neutral-950 dark:text-white truncate">
          {user?.prenom} {user?.nom}
        </p>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
          {user?.systemeNom} · {user?.cycleNom}
        </p>
        <p className="text-xs font-semibold text-neutral-700 dark:text-neutral-200">
          {user?.classeNom}
          <span aria-hidden="true"> · </span>
          <span className="text-accent">
            {hasSub ? t.workspace.subscribed : isFreeClass ? t.common.free : t.common.free}
          </span>
        </p>
      </div>

      <nav className="flex flex-col gap-1.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.path)}
              className={`inline-flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-accent text-white'
                  : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800/70 hover:text-neutral-950 dark:hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
