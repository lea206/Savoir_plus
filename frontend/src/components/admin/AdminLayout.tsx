import { BarChart3, BookOpen, CreditCard, GraduationCap, LayoutDashboard, MessageSquare, Settings2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useLanguage } from '../../context/LanguageContext.tsx';
import { LanguageToggle } from '../shared/LanguageToggle.tsx';
import { ThemeToggle } from '../shared/ThemeToggle.tsx';

interface AdminLayoutProps {
  title: string;
  children: ReactNode;
  onNavigate: (path: string) => void;
}

export function AdminLayout({ title, children, onNavigate }: AdminLayoutProps) {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const currentPath = window.location.pathname;

  const items = [
    { label: t.admin.navDashboard, path: '/admin', icon: LayoutDashboard },
    { label: t.admin.navTaxonomy, path: '/admin/taxonomie', icon: Settings2 },
    { label: t.admin.navLessons, path: '/admin/lecons', icon: BookOpen },
    { label: t.admin.navSubscriptions, path: '/admin/abonnements', icon: CreditCard },
    { label: t.admin.navStudents, path: '/admin/utilisateurs', icon: GraduationCap },
    { label: t.admin.navComments, path: '/admin/commentaires', icon: MessageSquare },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0B0E14] text-neutral-950 dark:text-white">
      <header className="sticky top-0 z-30 border-b border-neutral-200/80 dark:border-neutral-800/80 bg-[#FAFAFA]/92 dark:bg-[#0B0E14]/92 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-3 sm:px-6">
          <button type="button" onClick={() => onNavigate('/')} className="font-display text-base font-extrabold cursor-pointer">
            Savoir<span className="text-accent">+</span>
          </button>
          <div className="flex items-center gap-2">
            <LanguageToggle className="h-9 px-2 shadow-none" />
            <ThemeToggle className="h-9 w-9 shadow-none" />
            <button type="button" onClick={() => { logout(); onNavigate('/'); }} className="rounded-xl px-3 py-2 text-xs font-semibold text-neutral-600 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white cursor-pointer">
              {t.common.logout}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-3 sm:px-6 py-5 pb-24 sm:py-8 sm:pb-24 lg:pb-8">
        <div className="grid gap-5 lg:grid-cols-12">
          <aside className="lg:col-span-3">
            <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141923] p-4">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-950 dark:bg-white text-xs font-bold text-white dark:text-neutral-950">AD</div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">{user?.prenom} {user?.nom}</p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">{t.admin.roleAdmin}</p>
                </div>
              </div>
              <nav className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
                {items.map((item) => {
                  const Icon = item.icon;
                  const active = item.path === '/admin'
                    ? currentPath === '/admin'
                    : currentPath.startsWith(item.path);
                  return (
                    <button
                      key={item.path}
                      type="button"
                      onClick={() => onNavigate(item.path)}
                      className={`inline-flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold whitespace-nowrap cursor-pointer ${active ? 'bg-accent text-white' : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800/70 hover:text-neutral-950 dark:hover:text-white'}`}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </button>
                  );
                })}
              </nav>
            </div>
          </aside>

          <main className="min-w-0 lg:col-span-9">
            <div className="mb-5 flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-accent" />
              <h1 className="font-display text-xl sm:text-2xl font-bold">{title}</h1>
            </div>
            {children}
          </main>
        </div>
      </div>

      <nav className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-6 border-t border-neutral-200 dark:border-neutral-800 bg-[#FAFAFA]/95 dark:bg-[#0B0E14]/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
        {items.map((item) => {
          const Icon = item.icon;
          const active = item.path === '/admin' ? currentPath === '/admin' : currentPath.startsWith(item.path);
          return (
            <button
              key={item.path}
              type="button"
              onClick={() => onNavigate(item.path)}
              className={`flex min-w-0 flex-col items-center gap-1 px-1 py-2 text-[10px] font-semibold cursor-pointer ${active ? 'text-accent' : 'text-neutral-500 dark:text-neutral-400'}`}
            >
              <Icon className="h-5 w-5" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
