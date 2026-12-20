import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext.tsx';

export function VitrineFaq() {
  const { lang } = useLanguage();
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const items =
    lang === 'en'
      ? [
          {
            q: 'Which classes are completely free?',
            a: 'All lessons in 6e and 5e are free right after creating a student account — no Mobile Money or bank card required.',
          },
          {
            q: 'How does Mobile Money payment work?',
            a: 'From your account space, pick your plan, choose MTN MoMo or Orange Money, enter your phone number, and unlock your full class immediately upon confirmation.',
          },
          {
            q: 'Do videos use a lot of mobile data?',
            a: 'No. Videos only load when you press play. Inside the player you can pick 360p (~4 MB/min), switch to audio-only mode, and download lightweight offline PDF revision sheets.',
          },
          {
            q: 'Can I switch class or education system later?',
            a: 'Yes. Update your system (Francophone / Anglophone), cycle, or class anytime in your profile — the catalog, progress, and exam countdown adapt immediately.',
          },
          {
            q: 'How do I cancel a subscription?',
            a: 'You can cancel in one click from your student space. Access remains active until the end of the already-paid period.',
          },
        ]
      : [
          {
            q: 'Quelles classes sont entièrement gratuites ?',
            a: 'Toutes les leçons de 6e et de 5e sont gratuites dès la création du compte élève, sans carte bancaire ni engagement.',
          },
          {
            q: 'Comment fonctionne le paiement Mobile Money ?',
            a: 'Depuis ton espace élève, choisis ta formule, sélectionne MTN MoMo ou Orange Money, saisis ton numéro et accède immédiatement aux cours de ta classe après confirmation.',
          },
          {
            q: 'Est-ce que la plateforme consomme beaucoup de data ?',
            a: 'Non : aucune vidéo ne se télécharge automatiquement. Dans le lecteur, tu peux choisir la qualité 360p (~4 Mo/min), activer le mode audio léger et télécharger tes fiches PDF hors ligne.',
          },
          {
            q: 'Puis-je changer de classe ou de système en cours d’année ?',
            a: 'Oui, à tout moment depuis ton profil. Le catalogue, la progression, les filtres et le compte à rebours d’examen s’adaptent automatiquement.',
          },
          {
            q: 'Comment annuler mon abonnement ?',
            a: 'En un clic depuis ton espace « Profil ». Ton accès reste actif jusqu’à la date de fin de la période déjà réglée.',
          },
        ];

  return (
    <section id="faq" className="mx-auto max-w-6xl px-4 sm:px-8 py-12 border-t border-neutral-200 dark:border-neutral-800">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-accent">FAQ</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950 dark:text-white">
            {lang === 'en' ? 'Frequently asked questions' : 'Questions fréquentes'}
          </h2>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            {lang === 'en'
              ? 'Everything students and parents need to know before starting.'
              : 'L’essentiel à savoir avant de commencer sur Savoir+.'}
          </p>
        </div>

        <div className="lg:col-span-8 divide-y divide-neutral-200 dark:divide-neutral-800 border-t lg:border-t-0 border-neutral-200 dark:border-neutral-800">
          {items.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q} className="py-4">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="font-display text-sm sm:text-base font-bold text-neutral-950 dark:text-white">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-neutral-500 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-accent' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-2.5 pr-8 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
