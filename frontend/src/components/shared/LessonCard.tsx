import { Bookmark, CheckCircle2, Lock, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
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
  const { lang, t } = useLanguage();
  const [previewActive, setPreviewActive] = useState(false);
  const [previewPct, setPreviewPct] = useState(0);
  const hoverTimerRef = useRef<number | null>(null);
  const scrubIntervalRef = useRef<number | null>(null);

  const progressPct =
    lesson.progression && lesson.duree > 0
      ? Math.min(100, Math.round((lesson.progression.dernierePosition / lesson.duree) * 100))
      : 0;
  const subjectInitial = (lesson.matiereNom || 'S').trim().charAt(0).toUpperCase();

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
      if (scrubIntervalRef.current) window.clearInterval(scrubIntervalRef.current);
    };
  }, []);

  const handleMouseEnter = () => {
    hoverTimerRef.current = window.setTimeout(() => {
      setPreviewActive(true);
      setPreviewPct(12);
      scrubIntervalRef.current = window.setInterval(() => {
        setPreviewPct((p) => (p >= 96 ? 12 : p + 6));
      }, 280);
    }, 300);
  };

  const handleMouseLeave = () => {
    if (hoverTimerRef.current) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    if (scrubIntervalRef.current) {
      window.clearInterval(scrubIntervalRef.current);
      scrubIntervalRef.current = null;
    }
    setPreviewActive(false);
    setPreviewPct(0);
  };

  return (
    <article
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="group -m-2 p-2 flex flex-col gap-3 rounded-2xl transition-all duration-200 hover:bg-neutral-100/90 dark:hover:bg-[#11151F] hover:ring-1 hover:ring-neutral-200/90 dark:hover:ring-blue-500/25"
    >
      <button
        type="button"
        onClick={() => onOpen(lesson.id)}
        className="text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent rounded-xl cursor-pointer"
      >
        {/* YouTube-style clean 16:9 thumbnail with lightweight hover preview */}
        <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-neutral-200 dark:bg-neutral-900">
          <img
            src={lesson.miniature}
            alt={lesson.titre}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className={`h-full w-full object-cover transition-transform duration-700 ease-out ${
              previewActive ? 'scale-[1.08]' : 'group-hover:scale-[1.03]'
            }`}
          />

          {previewActive && !lesson.lockedForUser && (
            <>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#020617]/80 via-[#020617]/15 to-transparent" />
              <div className="pointer-events-none absolute top-2 left-2 inline-flex items-center gap-1 rounded-md bg-[#020617]/80 px-2 py-0.5 text-[10px] font-semibold text-white">
                <Play className="h-2.5 w-2.5 fill-white" />
                <span>{lang === 'en' ? 'Preview' : 'Aperçu'}</span>
              </div>
              <p className="pointer-events-none absolute bottom-7 left-2.5 right-2.5 text-[11px] font-medium text-white/95 line-clamp-1">
                {lesson.chapitreTitre}
              </p>
              <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-1 bg-white/30">
                <div
                  className="h-full bg-accent transition-[width] duration-200 linear"
                  style={{ width: `${previewPct}%` }}
                />
              </div>
            </>
          )}

          {lesson.lockedForUser && (
            <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-md bg-black/80 px-1.5 py-0.5 text-[11px] font-semibold text-amber-300">
              <Lock className="h-3 w-3" />
              <span>{t.common.subscribers}</span>
            </span>
          )}

          <span className="absolute bottom-2 right-2 rounded-md bg-black/80 px-1.5 py-0.5 font-mono-num text-[11px] font-semibold leading-tight text-white">
            {formatDuration(lesson.duree)}
          </span>

          {!previewActive && progressPct > 0 && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/30">
              <div
                className="h-full bg-accent"
                style={{ width: `${lesson.progression?.terminee ? 100 : progressPct}%` }}
              />
            </div>
          )}
        </div>

        {/* Unboxed YouTube metadata row */}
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
            <p className="mt-1 flex items-center gap-1.5 text-xs text-neutral-600 dark:text-neutral-400">
              <span className="truncate">
                {lesson.matiereNom} <span aria-hidden="true">·</span> {lesson.classeNom}
              </span>
              {lesson.progression?.terminee && (
                <CheckCircle2
                  aria-label={t.common.completed}
                  className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                />
              )}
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

      {onRemoveWatchLater && (
        <div className="flex items-center justify-between pl-12 text-xs">
          <span className="text-neutral-500 dark:text-neutral-500 font-mono-num">
            {lesson.likesCount} {t.common.likes}
          </span>
          <button
            type="button"
            onClick={() => onRemoveWatchLater(lesson.id)}
            className="inline-flex items-center gap-1 font-semibold text-neutral-600 dark:text-neutral-400 hover:text-accent cursor-pointer"
          >
            <Bookmark className="h-3.5 w-3.5 fill-current" />
            <span>{t.common.remove}</span>
          </button>
        </div>
      )}
    </article>
  );
}
