import { ArrowRight, BookOpenCheck, CheckCircle2, Lock, X } from 'lucide-react';
import { useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext.tsx';
import { getLessonChapters } from '../../data/learningContent.ts';
import type { LeconEnrichie } from '../../types.ts';
import { formatDuration } from '../shared/LessonCard.tsx';

interface VitrinePreviewModalProps {
  lesson: LeconEnrichie | null;
  isLoggedIn: boolean;
  onClose: () => void;
  onAction: (path: string) => void;
}

export function VitrinePreviewModal({
  lesson,
  isLoggedIn,
  onClose,
  onAction,
}: VitrinePreviewModalProps) {
  const { lang } = useLanguage();

  useEffect(() => {
    if (!lesson) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lesson, onClose]);

  if (!lesson) return null;

  const isFree = !lesson.reserveeAbonnes;
  const chapters = getLessonChapters(lesson, lang);
  const canPlayDirect = isFree && Boolean(lesson.fichierVideo);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={lesson.titre}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111111] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top preview media */}
        <div className="relative aspect-video w-full bg-[#020617]">
          {canPlayDirect ? (
            <video
              src={lesson.fichierVideo}
              poster={lesson.miniature}
              controls
              playsInline
              preload="metadata"
              className="h-full w-full object-contain"
            />
          ) : (
            <>
              <img
                src={lesson.miniature}
                alt={lesson.titre}
                className="h-full w-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#020617]/95 via-[#020617]/50 to-transparent flex flex-col items-center justify-center p-6 text-center text-white space-y-2.5">
                {isFree ? (
                  <>
                    <BookOpenCheck className="h-8 w-8 text-blue-300" />
                    <p className="font-display text-base font-bold">
                      {lang === 'en'
                        ? 'Free lesson preview — sign in to play in full'
                        : 'Aperçu gratuit — crée un compte pour lire en entier'}
                    </p>
                  </>
                ) : (
                  <>
                    <Lock className="h-8 w-8 text-amber-300" />
                    <p className="font-display text-base font-bold">
                      {lang === 'en'
                        ? 'Subscriber lesson (4e–Terminale / Form 1–Upper Sixth)'
                        : 'Leçon abonnés (4e à Terminale / Form 1 à Upper Sixth)'}
                    </p>
                  </>
                )}
              </div>
            </>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'en' ? 'Close preview' : 'Fermer l’aperçu'}
            className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/65 text-white hover:bg-black/85 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Details & CTA */}
        <div className="p-5 sm:p-6 space-y-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-accent">
              {lesson.matiereNom} <span aria-hidden="true">·</span> {lesson.classeNom}{' '}
              <span aria-hidden="true">·</span>{' '}
              <span className="font-mono-num">{formatDuration(lesson.duree)}</span>
            </p>
            <h3 className="font-display text-lg sm:text-xl font-bold text-neutral-950 dark:text-white">
              {lesson.titre}
            </h3>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 line-clamp-2">
              {lesson.description}
            </p>
          </div>

          <div className="grid gap-1.5 sm:grid-cols-2 border-t border-neutral-200 dark:border-neutral-800 pt-3">
            {chapters.slice(0, 4).map((ch) => (
              <p key={ch.id} className="flex items-center gap-2 text-xs text-neutral-600 dark:text-neutral-400">
                <CheckCircle2 className="h-3.5 w-3.5 text-accent shrink-0" />
                <span className="truncate">{ch.title}</span>
              </p>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-xs text-neutral-500">
              {isFree
                ? lang === 'en'
                  ? 'Free access · No card needed'
                  : 'Accès libre · Sans carte bancaire'
                : lang === 'en'
                  ? 'Unlock with Mobile Money pass'
                  : 'Déblocable via Mobile Money'}
            </span>
            <button
              type="button"
              onClick={() => onAction(isLoggedIn ? `/app/lecon/${lesson.id}` : '/connexion')}
              className="btn-sheen inline-flex items-center gap-2 rounded-full bg-accent hover:bg-accent-hover px-5 py-2.5 text-xs sm:text-sm font-semibold text-white cursor-pointer"
            >
              <span>
                {isLoggedIn
                  ? lang === 'en'
                    ? 'Open full lesson'
                    : 'Ouvrir la leçon complète'
                  : lang === 'en'
                    ? 'Create free account'
                    : 'Créer mon compte gratuit'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
