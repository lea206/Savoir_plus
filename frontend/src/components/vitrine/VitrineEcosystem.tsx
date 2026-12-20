import { BookOpenCheck, Download, Headphones, HelpCircle } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.tsx';

export function VitrineEcosystem() {
  const { lang } = useLanguage();

  const features =
    lang === 'en'
      ? [
          {
            icon: Headphones,
            title: 'Data-saver audio mode',
            desc: 'Switch to 360p, speed up to 2x, or listen in audio-only mode to stretch mobile data.',
          },
          {
            icon: Download,
            title: 'Offline revision sheets',
            desc: 'Download clean printable PDF-ready lesson summaries to review anytime without internet.',
          },
          {
            icon: HelpCircle,
            title: 'Chapter mini-quizzes',
            desc: 'Check your understanding in 3 minutes after each lesson with instant explanations.',
          },
          {
            icon: BookOpenCheck,
            title: 'Past papers & formulas',
            desc: 'Solved BEPC, Probatoire, Bac, and GCE papers plus an instant formula lookup bank.',
          },
        ]
      : [
          {
            icon: Headphones,
            title: 'Mode audio éco-data',
            desc: 'Qualité 360p/480p/720p, vitesse jusqu’à 2x et écoute audio seule pour économiser tes Mo.',
          },
          {
            icon: Download,
            title: 'Fiches PDF hors ligne',
            desc: 'Télécharge une fiche de synthèse imprimable pour réviser même sans connexion internet.',
          },
          {
            icon: HelpCircle,
            title: 'Mini-QCM interactifs',
            desc: 'Valide chaque chapitre en quelques questions corrigées immédiatement après la vidéo.',
          },
          {
            icon: BookOpenCheck,
            title: 'Annales & formules',
            desc: 'Sujets corrigés BEPC, Probatoire, Bac et GCE O/A-Level avec mémo de formules rapide.',
          },
        ];

  return (
    <section id="atouts" className="mx-auto max-w-6xl px-4 sm:px-8 py-12 border-t border-neutral-200 dark:border-neutral-800">
      <div className="max-w-xl mb-9">
        <p className="text-xs font-semibold uppercase tracking-wide text-accent mb-2">
          {lang === 'en' ? 'More than video lessons' : 'Bien plus que de simples vidéos'}
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950 dark:text-white">
          {lang === 'en'
            ? 'Every tool to revise effectively and pass your exams'
            : 'Tous les outils pour réviser efficacement et réussir tes examens'}
        </h2>
      </div>

      <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="space-y-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="font-display text-base font-bold text-neutral-950 dark:text-white">
                {item.title}
              </h3>
              <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                {item.desc}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
