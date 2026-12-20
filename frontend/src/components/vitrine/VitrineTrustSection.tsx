import { CheckCircle2, RefreshCw, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.tsx';

export function VitrineTrustSection() {
  const { lang } = useLanguage();

  const pillars =
    lang === 'en'
      ? [
          {
            icon: ShieldCheck,
            title: 'Official MINESEC & GCE Board alignment',
            desc: 'Every lesson follows the official Cameroonian Francophone and Anglophone syllabuses, organized chapter by chapter.',
          },
          {
            icon: RefreshCw,
            title: 'Switch class or track anytime',
            desc: 'Moving from Form 5 to Lower Sixth or from 3e to 2nde? Update the profile in one click without losing progress.',
          },
          {
            icon: CheckCircle2,
            title: 'Clear, commitment-free pricing',
            desc: '6e and 5e stay free with no card required. Paid plans work via MTN MoMo & Orange Money with easy cancellation.',
          },
        ]
      : [
          {
            icon: ShieldCheck,
            title: 'Aligné sur les programmes officiels',
            desc: 'Chaque cours suit la progression camerounaise (MINESEC & GCE Board), du premier cycle jusqu’à la Terminale / Upper Sixth.',
          },
          {
            icon: RefreshCw,
            title: 'Changement de classe en un clic',
            desc: 'Passage en classe supérieure ou erreur de filière ? Le profil s’adapte instantanément sans perdre l’historique.',
          },
          {
            icon: CheckCircle2,
            title: 'Sans engagement pour les parents',
            desc: 'Les classes de 6e et 5e sont gratuites sans carte bancaire. Abonnement clair via MTN MoMo & Orange Money, résiliable à tout moment.',
          },
        ];

  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-8 py-12 border-t border-neutral-200 dark:border-neutral-800">
      <div className="max-w-xl mb-9">
        <p className="text-xs font-semibold uppercase tracking-wide text-accent mb-2">
          {lang === 'en' ? 'Built for students & parents' : 'Pensé pour les élèves et les parents'}
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950 dark:text-white">
          {lang === 'en'
            ? 'Transparent, structured, and safe for home study'
            : 'Un cadre sérieux, structuré et rassurant pour réviser à la maison'}
        </h2>
      </div>

      <div className="grid gap-8 md:grid-cols-3">
        {pillars.map((p) => {
          const Icon = p.icon;
          return (
            <div
              key={p.title}
              className="border-t border-neutral-200 dark:border-neutral-800 pt-5 space-y-2"
            >
              <Icon className="h-5 w-5 text-accent" />
              <h3 className="font-display text-base font-bold text-neutral-950 dark:text-white">
                {p.title}
              </h3>
              <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                {p.desc}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
