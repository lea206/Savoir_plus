import { Clock, FolderTree, Home, User } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.tsx';
import type { StudentSection } from './types.ts';

interface WorkspaceBottomDockProps {
  section: StudentSection;
  onNavigate: (path: string) => void;
}

export function WorkspaceBottomDock({ section, onNavigate }: WorkspaceBottomDockProps) {
  const { t } = useLanguage();

  const bottomTabs: { id: StudentSection; label: string; path: string; icon: typeof Home }[] = [
    { id: 'accueil', label: t.workspace.navHome, path: '/app', icon: Home },
    { id: 'catalogue', label: t.workspace.navCatalog, path: '/app/catalogue', icon: FolderTree },
    { id: 'progression', label: t.workspace.navProgressShort, path: '/app/progression', icon: Clock },
    { id: 'profil', label: t.workspace.navProfileShort, path: '/app/profil', icon: User },
  ];

  return (
    <nav
      aria-label="Navigation mobile"
      className="lg:hidden fixed bottom-3 left-3 right-3 z-40 mx-auto max-w-md rounded-2xl border border-neutral-800/90 bg-neutral-950/95 dark:bg-[#141923]/95 backdrop-blur-md shadow-lg px-2 h-16 grid grid-cols-4 items-center"
    >
      {bottomTabs.map((item) => {
        const Icon = item.icon;
        const active = section === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.path)}
            className={`flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-xl transition-colors cursor-pointer ${
              active ? 'text-accent' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Icon className="h-5 w-5" />
            <span className="text-[10px] font-semibold tracking-tight leading-none">
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
