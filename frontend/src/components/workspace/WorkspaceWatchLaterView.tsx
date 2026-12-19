import { useLanguage } from '../../context/LanguageContext.tsx';
import type { LeconEnrichie } from '../../types.ts';
import { LessonCard } from '../shared/LessonCard.tsx';

interface WorkspaceWatchLaterViewProps {
  watchLater: LeconEnrichie[];
  onNavigate: (path: string) => void;
  onRemoveWatchLater: (leconId: string) => void;
}

export function WorkspaceWatchLaterView({
  watchLater,
  onNavigate,
  onRemoveWatchLater,
}: WorkspaceWatchLaterViewProps) {
  const { t } = useLanguage();

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-neutral-950 dark:text-white">
        {t.workspace.watchLaterHeading}
      </h1>
      {watchLater.length === 0 ? (
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141923] p-10 text-center space-y-3">
          <p className="text-sm text-neutral-500">{t.workspace.watchLaterEmpty}</p>
          <button
            type="button"
            onClick={() => onNavigate('/app/catalogue')}
            className="rounded-xl bg-neutral-950 dark:bg-white px-4 py-2 text-xs font-semibold text-white dark:text-neutral-950 cursor-pointer"
          >
            {t.workspace.browseCourses}
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {watchLater.map((l) => (
            <LessonCard
              key={l.id}
              lesson={l}
              onOpen={(id) => onNavigate(`/app/lecon/${id}`)}
              onRemoveWatchLater={onRemoveWatchLater}
            />
          ))}
        </div>
      )}
    </div>
  );
}
