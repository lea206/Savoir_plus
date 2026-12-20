import { CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.tsx';
import type { FormuleAbonnement, UserPublic } from '../../types.ts';

interface VitrinePlansProps {
  formules: FormuleAbonnement[];
  user: UserPublic | null;
  onNavigate: (path: string) => void;
}

export function VitrinePlans({ formules, user, onNavigate }: VitrinePlansProps) {
  const { lang, t } = useLanguage();

  // Compute genuine savings vs the highest price-per-day plan
  const rates = formules.map((f) => (f.dureeJours > 0 ? f.montant / f.dureeJours : 0));
  const maxDailyRate = rates.length > 0 ? Math.max(...rates) : 0;

  return (
    <section id="formules" className="mx-auto max-w-6xl px-4 sm:px-8 py-12 border-t border-neutral-200 dark:border-neutral-800">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-accent mb-2">
            {lang === 'en' ? 'Simple pricing' : 'Tarifs transparents'}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950 dark:text-white">
            {t.vitrine.plansTitle}
          </h2>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            {lang === 'en'
              ? '6e and 5e lessons are free. Unlock upper classes (4e–Terminale, Form 1–Upper Sixth) anytime.'
              : 'Les cours de 6e et 5e sont gratuits. Débloque les autres classes (4e à Terminale, Form 1 à Upper Sixth) sans engagement.'}
          </p>
        </div>
      </div>

      <div className="grid gap-10 md:grid-cols-2 md:gap-12 border-t border-neutral-200 dark:border-neutral-800 pt-8">
        {formules.map((f, idx) => {
          const dailyRate = f.dureeJours > 0 ? f.montant / f.dureeJours : 0;
          const savingsPct =
            maxDailyRate > 0 && dailyRate < maxDailyRate
              ? Math.round(((maxDailyRate - dailyRate) / maxDailyRate) * 100)
              : 0;
          const isBestValue = savingsPct > 0 || (formules.length > 1 && idx === 1);

          return (
            <div
              key={f.id}
              className={`flex flex-col justify-between gap-6 ${
                idx === 1
                  ? 'border-t border-neutral-200 dark:border-neutral-800 pt-8 md:border-t-0 md:border-l md:pt-0 md:pl-12'
                  : ''
              }`}
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <h3 className="font-display text-xl font-bold text-neutral-950 dark:text-white">
                      {f.nom}
                    </h3>
                    {savingsPct > 0 && (
                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 font-mono-num">
                        {lang === 'en' ? `Save ${savingsPct}%` : `Économisez ${savingsPct}%`}
                      </span>
                    )}
                    {!savingsPct && isBestValue && (
                      <span className="text-xs font-semibold text-accent">
                        {lang === 'en' ? 'Recommended' : 'Recommandé'}
                      </span>
                    )}
                  </div>
                  <span className="font-mono-num text-2xl font-extrabold text-neutral-950 dark:text-white">
                    {f.montant.toLocaleString('fr-FR')} FCFA
                  </span>
                </div>

                <p className="text-sm text-neutral-600 dark:text-neutral-400">{f.description}</p>

                <div className="pt-2 space-y-2 text-sm text-neutral-700 dark:text-neutral-300">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-accent shrink-0" />
                    <span>{t.vitrine.planValidity.replace('{days}', String(f.dureeJours))}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-accent shrink-0" />
                    <span>
                      {lang === 'en'
                        ? 'MTN MoMo & Orange Money · Cancel anytime'
                        : 'MTN MoMo & Orange Money · Résiliable à tout moment'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-accent shrink-0" />
                    <span>
                      {lang === 'en'
                        ? 'Includes videos, mini-quizzes, PDF sheets & past papers'
                        : 'Inclut vidéos, mini-QCM, fiches PDF et annales corrigées'}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigate(user ? '/app/profil' : '/connexion')}
                className={`w-full rounded-full px-5 py-3 text-sm font-semibold cursor-pointer ${
                  isBestValue
                    ? 'btn-sheen bg-accent text-white hover:bg-accent-hover'
                    : 'btn-magnetic bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 hover:opacity-90'
                }`}
              >
                {user ? t.vitrine.planCtaLoggedIn : t.vitrine.planCtaGuest}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
