import { CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.tsx';
import type { FormuleAbonnement, UserPublic } from '../../types.ts';

interface VitrinePlansProps {
  formules: FormuleAbonnement[];
  user: UserPublic | null;
  onNavigate: (path: string) => void;
}

export function VitrinePlans({ formules, user, onNavigate }: VitrinePlansProps) {
  const { t } = useLanguage();

  return (
    <section id="formules" className="mx-auto max-w-6xl px-4 sm:px-8 py-12 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950 dark:text-white">
            {t.vitrine.plansTitle}
          </h2>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            {t.vitrine.plansSubtitle}
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {formules.map((f, idx) => (
          <div
            key={f.id}
            className={`rounded-2xl border p-6 sm:p-8 flex flex-col justify-between gap-6 ${
              idx === 1
                ? 'border-accent/50 bg-white dark:bg-[#141923]'
                : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141923]'
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-display text-xl font-bold text-neutral-950 dark:text-white">
                  {f.nom}
                </h3>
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
                  <span>{t.vitrine.planMomo}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate(user ? '/app/profil' : '/connexion')}
              className={`w-full rounded-xl px-5 py-3 text-sm font-semibold cursor-pointer ${
                idx === 1
                  ? 'btn-sheen bg-accent text-white hover:bg-accent-hover'
                  : 'btn-magnetic bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 hover:opacity-90'
              }`}
            >
              {user ? t.vitrine.planCtaLoggedIn : t.vitrine.planCtaGuest}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
