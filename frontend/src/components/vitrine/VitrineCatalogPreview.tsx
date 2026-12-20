import { Lock } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.tsx';
import type { Classe, LeconEnrichie } from '../../types.ts';
import { formatDuration } from '../shared/LessonCard.tsx';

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

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onSelectClass('all')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedClassId === 'all'
                ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
                : 'bg-neutral-100 dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-800'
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
                  : 'bg-neutral-100 dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-800'
              }`}
            >
              {cls.nom}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {lessons.map((lesson) => {
          const subjectInitial = (lesson.matiereNom || 'S').trim().charAt(0).toUpperCase();
          return (
            <button
              key={lesson.id}
              type="button"
              onClick={() => onLessonClick(lesson.id)}
              className="group -m-2 p-2 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent rounded-2xl transition-all duration-200 hover:bg-neutral-100/90 dark:hover:bg-[#11151F] hover:ring-1 hover:ring-neutral-200/90 dark:hover:ring-blue-500/25"
            >
              <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-neutral-200 dark:bg-neutral-900">
                <img
                  src={lesson.miniature}
                  alt={lesson.titre}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.06]"
                />
                {lesson.reserveeAbonnes && (
                  <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-md bg-black/80 px-1.5 py-0.5 text-[11px] font-semibold text-amber-300">
                    <Lock className="h-3 w-3" />
                    <span>{t.common.subscribers}</span>
                  </span>
                )}
                <span className="absolute bottom-2 right-2 rounded-md bg-black/80 px-1.5 py-0.5 font-mono-num text-[11px] font-semibold leading-tight text-white">
                  {formatDuration(lesson.duree)}
                </span>
              </div>

              <div className="mt-3 flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neutral-200/80 dark:bg-neutral-800 font-display text-xs font-bold text-neutral-800 dark:text-neutral-200"
                >
                  {subjectInitial}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-[15px] font-semibold leading-snug text-neutral-950 dark:text-white line-clamp-2 group-hover:text-accent transition-colors">
                    {lesson.titre}
                  </h3>
                  <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400 truncate">
                    {lesson.matiereNom} <span aria-hidden="true">·</span> {lesson.classeNom}
                  </p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-500 line-clamp-1">
                    {lesson.chapitreTitre}
                    {!lesson.reserveeAbonnes && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span>{t.common.free}</span>
                      </>
                    )}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
