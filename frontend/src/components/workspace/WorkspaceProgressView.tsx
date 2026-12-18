import { useLanguage } from '../../context/LanguageContext.tsx';
import type { ChapterProgressItem, LeconEnrichie, UserPublic } from '../../types.ts';
import { LessonCard } from '../shared/LessonCard.tsx';

interface WorkspaceProgressViewProps {
  user: UserPublic | null;
  chapterProgress: ChapterProgressItem[];
  historique: LeconEnrichie[];
  onNavigate: (path: string) => void;
}

export function WorkspaceProgressView({
  user,
  chapterProgress,
  historique,
  onNavigate,
}: WorkspaceProgressViewProps) {
  const { t } = useLanguage();

  return (
    <div className="space-y-8">
      <h1 className="font-display text-2xl font-bold text-neutral-950 dark:text-white">
        {t.workspace.progressHeading.replace('{className}', user?.classeNom || '')}
      </h1>

      <section className="space-y-3">
        <h2 className="font-display text-base font-bold text-neutral-950 dark:text-white">
          {t.workspace.chapterProgressTitle}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {chapterProgress.map((ch) => (
            <div
              key={ch.chapitreId}
              className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141923] p-4 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {ch.matiereNom} <span aria-hidden="true">·</span> {ch.classeNom}
                  </p>
                  <h3 className="text-sm font-bold text-neutral-950 dark:text-white">
                    {ch.chapitreTitre}
                  </h3>
                </div>
                <span className="font-mono-num text-sm font-bold text-accent">
                  {ch.pourcentage}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
                <div
                  className="h-full bg-accent transition-all duration-300"
                  style={{ width: `${ch.pourcentage}%` }}
                />
              </div>
              <p className="font-mono-num text-xs text-neutral-500 dark:text-neutral-400">
                {t.workspace.lessonsCompletedCount
                  .replace('{done}', String(ch.leconsTerminees))
                  .replace('{total}', String(ch.totalLecons))}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-base font-bold text-neutral-950 dark:text-white">
          {t.workspace.historyTitle}
        </h2>
        {historique.length === 0 ? (
          <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141923] p-8 text-center text-sm text-neutral-500">
            {t.workspace.historyEmpty}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {historique.map((l) => (
              <LessonCard
                key={l.id}
                lesson={l}
                onOpen={(id) => onNavigate(`/app/lecon/${id}`)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
