import { Bookmark, CheckCircle2, Lock, Play } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.tsx';
import type { LeconEnrichie } from '../../types.ts';

interface LessonCardProps {
  lesson: LeconEnrichie;
  onOpen: (id: string) => void;
  onRemoveWatchLater?: (id: string) => void;
}

export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function LessonCard({ lesson, onOpen, onRemoveWatchLater }: LessonCardProps) {
  const { t } = useLanguage();
  const progressPct =
    lesson.progression && lesson.duree > 0
      ? Math.min(100, Math.round((lesson.progression.dernierePosition / lesson.duree) * 100))
      : 0;

  return (
    <div className="group flex flex-col justify-between rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141923] p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-neutral-300 dark:hover:border-neutral-700">
      <button
        type="button"
        onClick={() => onOpen(lesson.id)}
        className="text-left focus-visible:outline-2 focus-visible:outline-accent rounded-xl cursor-pointer"
      >
        <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-neutral-100 dark:bg-neutral-900">
          <img
            src={lesson.miniature}
            alt={lesson.titre}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />

          <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-xs font-medium text-white">
            <span className="inline-flex items-center gap-1.5">
              {lesson.lockedForUser ? (
                <>
                  <Lock className="h-3.5 w-3.5 text-amber-300" />
                  <span>{t.common.subscribers}</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-white" />
                  <span>{lesson.reserveeAbonnes ? t.common.subscribers : t.common.free}</span>
                </>
              )}
            </span>
            <span className="font-mono-num">{formatDuration(lesson.duree)}</span>
          </div>

          {progressPct > 0 && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/25">
              <div
                className="h-full bg-accent"
                style={{ width: `${lesson.progression?.terminee ? 100 : progressPct}%` }}
              />
            </div>
          )}
        </div>

        <div className="mt-3.5 space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
            <span className="truncate">
              {lesson.matiereNom} <span aria-hidden="true">·</span> {lesson.classeNom}
            </span>
            {lesson.progression?.terminee && (
              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium shrink-0">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{t.common.completed}</span>
              </span>
            )}
          </div>

          <h3 className="font-display text-sm sm:text-base font-bold leading-snug text-neutral-950 dark:text-white line-clamp-2 group-hover:text-accent transition-colors">
            {lesson.titre}
          </h3>
          <p className="text-xs text-neutral-600 dark:text-neutral-400 line-clamp-1">
            {lesson.chapitreTitre}
          </p>
        </div>
      </button>

      {onRemoveWatchLater && (
        <div className="mt-3 pt-2.5 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-xs">
          <span className="text-neutral-500 dark:text-neutral-400 font-mono-num">
            {lesson.likesCount} {t.common.likes}
          </span>
          <button
            type="button"
            onClick={() => onRemoveWatchLater(lesson.id)}
            className="inline-flex items-center gap-1 font-semibold text-neutral-600 dark:text-neutral-300 hover:text-accent cursor-pointer"
          >
            <Bookmark className="h-3.5 w-3.5 fill-current" />
            <span>{t.common.remove}</span>
          </button>
        </div>
      )}
    </div>
  );
}
