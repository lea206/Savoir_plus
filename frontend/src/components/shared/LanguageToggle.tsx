import { useLanguage } from '../../context/LanguageContext.tsx';

interface LanguageToggleProps {
  className?: string;
  compact?: boolean;
}

export function LanguageToggle({ className = '', compact = false }: LanguageToggleProps) {
  const { lang, toggleLang, t } = useLanguage();

  if (compact) {
    return (
      <button
        type="button"
        onClick={toggleLang}
        aria-label={t.common.switchLangAria}
        title={t.common.switchLangAria}
        className={`inline-flex h-8 shrink-0 items-center justify-center rounded-full px-2 text-[11px] font-bold tracking-wide text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer ${className}`}
      >
        <span className="sm:hidden text-accent">{lang.toUpperCase()}</span>
        <span className="hidden sm:inline-flex items-center gap-1">
          <span className={lang === 'fr' ? 'text-accent' : 'opacity-50'}>FR</span>
          <span className="opacity-30">/</span>
          <span className={lang === 'en' ? 'text-accent' : 'opacity-50'}>EN</span>
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleLang}
      aria-label={t.common.switchLangAria}
      title={t.common.switchLangAria}
      className={`inline-flex h-10 shrink-0 items-center gap-1 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white/90 dark:bg-[#111111]/90 px-2.5 text-xs font-bold tracking-wide text-neutral-700 dark:text-neutral-200 shadow-sm backdrop-blur-md transition-transform duration-200 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer ${className}`}
    >
      <span className={lang === 'fr' ? 'text-accent' : 'opacity-50'}>FR</span>
      <span className="opacity-30">/</span>
      <span className={lang === 'en' ? 'text-accent' : 'opacity-50'}>EN</span>
    </button>
  );
}
