import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.tsx';
import { useTheme } from '../../context/ThemeContext.tsx';
import type { UserPublic } from '../../types.ts';

interface VitrineHeroProps {
  user: UserPublic | null;
  onNavigate: (path: string) => void;
}

export function VitrineHero({ user, onNavigate }: VitrineHeroProps) {
  const { lang, t } = useLanguage();
  const { season } = useTheme();

  const seasonalTag =
    season.id === 'default'
      ? t.vitrine.heroTag
      : lang === 'en'
        ? season.tagEn || t.vitrine.heroTag
        : season.tagFr || t.vitrine.heroTag;

  return (
    <section
      className={`relative w-full min-h-[620px] sm:min-h-[680px] lg:min-h-[760px] overflow-hidden flex items-start ${
        season.pinkFilter ? 'bg-pink-50 dark:bg-[#170914]' : 'bg-white dark:bg-[#0B0E14]'
      }`}
    >
      <img
        src={season.heroImage}
        alt="Savoir+"
        referrerPolicy="no-referrer"
        style={
          season.pinkFilter
            ? { filter: 'sepia(0.28) hue-rotate(296deg) saturate(1.5) brightness(1.02)' }
            : undefined
        }
        className="hero-bg-drift absolute inset-0 h-full w-full object-cover object-bottom"
      />
      {season.pinkFilter ? (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-pink-200/35 via-pink-300/20 to-pink-500/30 dark:from-[#1B0915]/88 dark:via-pink-900/45 dark:to-pink-950/35 mix-blend-multiply pointer-events-none"
        />
      ) : (
        <div
          aria-hidden="true"
          className="hidden dark:block absolute inset-0 bg-gradient-to-b from-[#0B0E14]/90 via-[#0B0E14]/45 to-transparent pointer-events-none"
        />
      )}

      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-8 pt-24 sm:pt-28 pb-56 sm:pb-64">
        <div className="max-w-xl space-y-5">
          <p className="text-xs font-semibold tracking-wide text-accent uppercase">{seasonalTag}</p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.06] text-neutral-950 dark:text-white [text-wrap:balance]">
            {t.vitrine.heroTitle}
          </h1>
          <p className="max-w-md text-base sm:text-lg leading-relaxed text-neutral-700 dark:text-neutral-200">
            {t.vitrine.heroSubtitle}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => onNavigate(user ? '/app' : '/connexion')}
              className="btn-sheen group inline-flex items-center gap-2.5 rounded-xl bg-accent px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-accent-hover whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span>{user ? t.vitrine.heroCtaLoggedIn : t.vitrine.heroCtaGuest}</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
            <a
              href="#apercu"
              className="btn-magnetic inline-flex items-center gap-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white/85 dark:bg-[#141923]/85 backdrop-blur-sm px-5 py-3.5 text-sm font-semibold text-neutral-900 dark:text-neutral-100 hover:border-neutral-500 dark:hover:border-neutral-500 whitespace-nowrap shrink-0"
            >
              {t.vitrine.heroSecondary}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
