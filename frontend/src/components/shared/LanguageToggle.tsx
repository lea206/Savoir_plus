import { useLanguage } from '../../context/LanguageContext.tsx';

interface LanguageToggleProps {
  className?: string;
}

export function LanguageToggle({ className = '' }: LanguageToggleProps) {
  const { lang, toggleLang, t } = useLanguage();

  return (
    <button
      type="button"
      onClick={toggleLang}
      aria-label={t.common.switchLangAria}
      title={t.common.switchLangAria}
      className={`inline-flex h-10 items-center gap-1 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white/90 dark:bg-[#141923]/90 px-2.5 text-xs font-bold tracking-wide text-neutral-700 dark:text-neutral-200 shadow-sm backdrop-blur-md transition-transform duration-200 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer ${className}`}
    >
      <span className={lang === 'fr' ? 'text-accent' : 'opacity-50'}>FR</span>
      <span className="opacity-30">/</span>
      <span className={lang === 'en' ? 'text-accent' : 'opacity-50'}>EN</span>
    </button>
  );
}
