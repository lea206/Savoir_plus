import { NotFoundView } from '../components/not-found/NotFoundView.tsx';
import { LanguageToggle } from '../components/shared/LanguageToggle.tsx';
import { ThemeToggle } from '../components/shared/ThemeToggle.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { useLanguage } from '../context/LanguageContext.tsx';

interface NotFoundPageProps {
  onNavigate: (path: string) => void;
}

export function NotFoundPage({ onNavigate }: NotFoundPageProps) {
  const { user } = useAuth();
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0B0E14] text-[#111827] dark:text-[#F3F4F6] flex flex-col">
      <header className="border-b border-neutral-200 dark:border-neutral-800 bg-[#FAFAFA]/90 dark:bg-[#0B0E14]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 sm:px-8 py-4">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="font-display text-xl font-extrabold tracking-tight text-neutral-950 dark:text-white cursor-pointer"
          >
            Savoir<span className="text-accent">+</span>
          </button>
          <div className="flex items-center gap-2">
            <LanguageToggle className="h-9 shadow-none" />
            <ThemeToggle className="h-9 w-9 shadow-none" />
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center">
        <NotFoundView
          ctaLabel={user ? t.notFound.backSpace : t.notFound.backHome}
          onAction={() => onNavigate(user ? '/app' : '/')}
        />
      </main>
    </div>
  );
}
