import { useLanguage } from '../../context/LanguageContext.tsx';
import { useTheme } from '../../context/ThemeContext.tsx';
import type { UserPublic } from '../../types.ts';

interface VitrineHeroProps {
  user: UserPublic | null;
  onNavigate: (path: string) => void;
}

const SUBJECT_BADGES = [
  { letter: 'M', bg: 'bg-blue-600 text-white' },
  { letter: 'P', bg: 'bg-emerald-600 text-white' },
  { letter: 'S', bg: 'bg-amber-500 text-neutral-950' },
  { letter: 'F', bg: 'bg-neutral-900 dark:bg-neutral-200 text-white dark:text-neutral-950' },
];

export function VitrineHero({ user, onNavigate }: VitrineHeroProps) {
  const { lang, t } = useLanguage();
  const { season } = useTheme();

  return (
    <section className="relative w-full bg-[#FAFAFA] dark:bg-[#000000] overflow-hidden">
      {/* Unfiltered full-bleed photo stage */}
      <div className="relative w-full h-[360px] sm:h-[440px] lg:h-[520px] overflow-hidden">
        <img
          src={season.heroImage}
          alt="Savoir+"
          width={1248}
          height={831}
          fetchPriority="high"
          decoding="async"
          referrerPolicy="no-referrer"
          style={
            season.pinkFilter
              ? { filter: 'sepia(0.28) hue-rotate(296deg) saturate(1.5) brightness(1.02)' }
              : undefined
          }
          className="hero-bg-drift absolute inset-0 h-full w-full object-cover object-[center_28%]"
        />

        {season.pinkFilter && (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-pink-200/20 via-pink-300/10 to-pink-400/20 pointer-events-none"
          />
        )}

        {/* Organic sweeping wave cutout into the clean canvas below */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 180"
          preserveAspectRatio="none"
          className="pointer-events-none absolute bottom-0 left-0 right-0 w-full h-[90px] sm:h-[130px] lg:h-[160px] text-[#FAFAFA] dark:text-[#000000] fill-current"
        >
          <path d="M0,78 C160,18 320,46 540,94 C820,154 1140,186 1350,124 C1395,110 1425,92 1440,78 L1440,181 L0,181 Z" />
        </svg>

        {/* Right floating curriculum card nestled in the wave valley */}
        <div className="hidden sm:flex items-center gap-3 absolute right-6 lg:right-[max(2rem,calc((100%-72rem)/2+2rem))] bottom-5 lg:bottom-8 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-[#111111] px-4 py-2.5 shadow-[0_14px_38px_rgba(2,6,23,0.12)] dark:shadow-[0_14px_38px_rgba(0,0,0,0.65)]">
          <div className="flex items-center -space-x-2" aria-hidden="true">
            {SUBJECT_BADGES.map((badge) => (
              <span
                key={badge.letter}
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-extrabold ring-2 ring-white dark:ring-[#111111] ${badge.bg}`}
              >
                {badge.letter}
              </span>
            ))}
          </div>
          <div className="leading-tight">
            <p className="font-mono-num text-sm font-extrabold text-neutral-950 dark:text-white">
              14 {lang === 'en' ? 'classes' : 'classes'}
            </p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {lang === 'en' ? 'Form 1–Upper Sixth · GCE & FR' : 'Francophone & Anglophone'}
            </p>
          </div>
        </div>
      </div>

      {/* Clean solid headline, actions & real curriculum metrics band */}
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-8 pt-2 pb-12 sm:pb-16">
        <div className="max-w-xl space-y-4">
          <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.06] text-neutral-950 dark:text-white [text-wrap:balance]">
            {t.vitrine.heroTitle}
          </h1>
          <p className="text-sm sm:text-[15px] leading-relaxed text-neutral-600 dark:text-neutral-400 max-w-lg">
            {t.vitrine.heroSubtitle}
          </p>
        </div>

        <div className="mt-7 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate(user ? '/app' : '/connexion')}
              className="btn-sheen inline-flex items-center justify-center rounded-full bg-accent hover:bg-accent-hover px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {user ? t.vitrine.heroCtaLoggedIn : t.vitrine.heroCtaGuest}
            </button>
            <a
              href="#apercu"
              className="btn-magnetic inline-flex items-center justify-center rounded-full border border-neutral-300 dark:border-neutral-700 bg-transparent px-6 py-3 text-sm font-semibold text-neutral-900 dark:text-neutral-100 hover:border-neutral-950 dark:hover:border-white whitespace-nowrap shrink-0"
            >
              {t.vitrine.heroSecondary}
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-x-9 gap-y-4">
            <div className="flex items-center gap-2.5">
              <span className="font-display font-mono-num text-2xl sm:text-3xl font-extrabold text-neutral-950 dark:text-white">
                14
              </span>
              <span className="text-xs leading-tight text-neutral-500 dark:text-neutral-400">
                {lang === 'en' ? (
                  <>
                    Official
                    <br />
                    Classes
                  </>
                ) : (
                  <>
                    Classes
                    <br />
                    officielles
                  </>
                )}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="font-display font-mono-num text-2xl sm:text-3xl font-extrabold text-neutral-950 dark:text-white">
                2
              </span>
              <span className="text-xs leading-tight text-neutral-500 dark:text-neutral-400">
                {lang === 'en' ? (
                  <>
                    School
                    <br />
                    Systems
                  </>
                ) : (
                  <>
                    Systèmes
                    <br />
                    éducatifs
                  </>
                )}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="font-display font-mono-num text-2xl sm:text-3xl font-extrabold text-neutral-950 dark:text-white">
                6e–5e
              </span>
              <span className="text-xs leading-tight text-neutral-500 dark:text-neutral-400">
                {lang === 'en' ? (
                  <>
                    Free
                    <br />
                    Access
                  </>
                ) : (
                  <>
                    Accès
                    <br />
                    gratuit
                  </>
                )}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
