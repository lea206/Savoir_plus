import { Moon, Sun } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.tsx';
import { useTheme } from '../../context/ThemeContext.tsx';

interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className = '' }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={(e) => toggleTheme(e)}
      aria-label={isDark ? t.common.lightThemeAria : t.common.darkThemeAria}
      title={isDark ? t.common.lightThemeTitle : t.common.darkThemeTitle}
      className={`group relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white/90 dark:bg-[#141923]/90 text-neutral-700 dark:text-neutral-200 shadow-sm backdrop-blur-md transition-transform duration-200 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer ${className}`}
    >
      <Sun
        className={`h-4 w-4 transition-all duration-300 ${
          isDark ? 'rotate-0 scale-100 opacity-100 text-amber-400' : '-rotate-90 scale-0 opacity-0 absolute'
        }`}
      />
      <Moon
        className={`h-4 w-4 transition-all duration-300 ${
          !isDark ? 'rotate-0 scale-100 opacity-100 text-neutral-800' : 'rotate-90 scale-0 opacity-0 absolute'
        }`}
      />
    </button>
  );
}
