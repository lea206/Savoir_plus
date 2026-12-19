import { Lock, Play } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.tsx';
import type { Classe, LeconEnrichie } from '../../types.ts';

interface VitrineCatalogPreviewProps {
  classes: Classe[];
  lessons: LeconEnrichie[];
  selectedClassId: string;
  onSelectClass: (id: string) => void;
  onLessonClick: (lessonId: string) => void;
}

export function VitrineCatalogPreview({
  classes,
  lessons,
  selectedClassId,
  onSelectClass,
  onLessonClick,
}: VitrineCatalogPreviewProps) {
  const { t } = useLanguage();
  const previewClasses = ['cls-6e', 'cls-5e', 'cls-3e', 'cls-tle', 'cls-f5', 'cls-us']
    .map((id) => classes.find((c) => c.id === id))
    .filter((cls): cls is Classe => Boolean(cls));

  return (
    <section id="apercu" className="mx-auto max-w-6xl px-4 sm:px-8 py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950 dark:text-white">
            {t.vitrine.catalogTitle}
          </h2>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            {t.vitrine.catalogSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141923] p-1">
          <button
            type="button"
            onClick={() => onSelectClass('all')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedClassId === 'all'
                ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
            }`}
          >
            {t.common.all}
          </button>
          {previewClasses.map((cls) => (
            <button
              key={cls.id}
              type="button"
              onClick={() => onSelectClass(cls.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedClassId === cls.id
                  ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
              }`}
            >
              {cls.nom}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {lessons.map((lesson) => (
          <button
            key={lesson.id}
            type="button"
            onClick={() => onLessonClick(lesson.id)}
            className="group text-left rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141923] p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-neutral-300 dark:hover:border-neutral-700 cursor-pointer focus-visible:outline-2 focus-visible:outline-accent"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-neutral-100 dark:bg-neutral-900">
              <img
                src={lesson.miniature}
                alt={lesson.titre}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
              <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-xs font-medium text-white">
                <span className="inline-flex items-center gap-1.5">
                  {lesson.reserveeAbonnes ? (
                    <Lock className="h-3.5 w-3.5 text-amber-300" />
                  ) : (
                    <Play className="h-3.5 w-3.5 fill-white" />
                  )}
                  {lesson.reserveeAbonnes ? t.common.subscribers : t.common.free}
                </span>
                <span className="font-mono-num">0:{String(lesson.duree).padStart(2, '0')}</span>
              </div>
            </div>

            <div className="mt-4 space-y-1.5">
              <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                {lesson.matiereNom} <span aria-hidden="true">·</span> {lesson.classeNom}
              </p>
              <h3 className="font-display text-base font-bold text-neutral-950 dark:text-white line-clamp-2 group-hover:text-accent transition-colors">
                {lesson.titre}
              </h3>
              <p className="text-xs text-neutral-600 dark:text-neutral-400 line-clamp-2">
                {lesson.chapitreTitre}
              </p>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
