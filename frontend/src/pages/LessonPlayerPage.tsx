import { ArrowLeft, Bookmark, CheckCircle2, Download, Heart, ListVideo } from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { NotFoundView } from '../components/not-found/NotFoundView.tsx';
import { LessonComments } from '../components/player/LessonComments.tsx';
import { LessonQuizPanel } from '../components/player/LessonQuizPanel.tsx';
import { PlayerSkeleton } from '../components/player/PlayerSkeleton.tsx';
import { VideoPlayerStage } from '../components/player/VideoPlayerStage.tsx';
import { LanguageToggle } from '../components/shared/LanguageToggle.tsx';
import { formatDuration, LessonCard } from '../components/shared/LessonCard.tsx';
import { ThemeToggle } from '../components/shared/ThemeToggle.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { useLanguage } from '../context/LanguageContext.tsx';
import {
  downloadOfflineStudySheet,
  getLessonChapters,
  getLessonQuiz,
} from '../data/learningContent.ts';
import type { Commentaire, LeconEnrichie } from '../types.ts';
import {
  getSavedAudioMode,
  getSavedQuality,
  getSavedSpeed,
  type PlaybackSpeed,
  recordStudyAction,
  setSavedAudioMode,
  setSavedQuality,
  setSavedSpeed,
  type VideoQuality,
} from '../utils/studyHabits.ts';

interface LessonPlayerPageProps {
  lessonId: string;
  onNavigate: (path: string) => void;
}

export function LessonPlayerPage({ lessonId, onNavigate }: LessonPlayerPageProps) {
  const { user, token, apiFetch } = useAuth();
  const { lang, t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lecon, setLecon] = useState<LeconEnrichie | null>(null);
  const [commentaires, setCommentaires] = useState<Commentaire[]>([]);
  const [suggestions, setSuggestions] = useState<LeconEnrichie[]>([]);

  const [commentText, setCommentText] = useState('');
  const [commentError, setCommentError] = useState<string | null>(null);
  const [resumeNotice, setResumeNotice] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);

  // Mobile-data comfort & player state
  const [quality, setQuality] = useState<VideoQuality>(() => getSavedQuality());
  const [playbackSpeed, setPlaybackSpeed] = useState<PlaybackSpeed>(() => getSavedSpeed());
  const [audioOnly, setAudioOnly] = useState<boolean>(() => getSavedAudioMode());
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [shortcutFlash, setShortcutFlash] = useState<string | null>(null);
  const [autoplayCountdown, setAutoplayCountdown] = useState<number | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lastSavedRef = useRef<number>(0);
  const hasSeekedInitialRef = useRef<boolean>(false);
  const flashTimerRef = useRef<number | null>(null);

  const triggerFlash = useCallback((label: string) => {
    setShortcutFlash(label);
    if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    flashTimerRef.current = window.setTimeout(() => setShortcutFlash(null), 900);
  }, []);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    };
  }, []);

  const loadLesson = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    setAutoplayCountdown(null);
    setResumeNotice(null);
    setCurrentTime(0);
    hasSeekedInitialRef.current = false;
    try {
      const res = await apiFetch<{
        lecon: LeconEnrichie;
        commentaires: Commentaire[];
        suggestions: LeconEnrichie[];
      }>(`/api/lecons/${lessonId}`);
      setLecon(res.lecon);
      setCommentaires(res.commentaires);
      setSuggestions(res.suggestions);
      setDuration(res.lecon.duree || 0);
      setCompleted(Boolean(res.lecon.progression?.terminee));
      if (!res.lecon.lockedForUser) {
        recordStudyAction(`visit:${res.lecon.id}`);
      }
    } catch (err) {
      setError((err as Error).message || t.common.loadingError);
    } finally {
      setLoading(false);
    }
  }, [lessonId, token, apiFetch, t.common.loadingError]);

  useEffect(() => {
    loadLesson();
  }, [loadLesson]);

  // Keep playback speed synced with the video element
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = playbackSpeed;
    }
  }, [playbackSpeed, lecon?.id]);

  // Pick next lesson in same chapter or subject first
  const nextLesson = useMemo(() => {
    if (!lecon || suggestions.length === 0) return null;
    return (
      suggestions.find((s) => s.chapitreId === lecon.chapitreId && !s.lockedForUser) ||
      suggestions.find((s) => s.matiereId === lecon.matiereId && !s.lockedForUser) ||
      suggestions.find((s) => !s.lockedForUser) ||
      null
    );
  }, [lecon, suggestions]);

  // Autoplay next lesson countdown ticker
  useEffect(() => {
    if (autoplayCountdown === null || !nextLesson) return;
    if (autoplayCountdown <= 0) {
      setAutoplayCountdown(null);
      onNavigate(`/app/lecon/${nextLesson.id}`);
      return;
    }
    const timer = window.setTimeout(() => {
      setAutoplayCountdown((prev) => (prev === null ? null : prev - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [autoplayCountdown, nextLesson, onNavigate]);

  const chapters = useMemo(
    () => (lecon ? getLessonChapters(lecon, lang) : []),
    [lecon, lang]
  );

  const quizQuestions = useMemo(
    () => (lecon ? getLessonQuiz(lecon, lang) : []),
    [lecon, lang]
  );

  const activeChapterIndex = useMemo(() => {
    let idx = 0;
    for (let i = 0; i < chapters.length; i++) {
      if (currentTime >= chapters[i].seconds) idx = i;
    }
    return idx;
  }, [chapters, currentTime]);

  const saveProgress = useCallback(
    async (position: number, totalDur: number) => {
      if (!lecon || lecon.lockedForUser) return;
      try {
        const res = await apiFetch<{ progression: { terminee: boolean } }>(
          `/api/lecons/${lecon.id}/progression`,
          {
            method: 'PUT',
            body: JSON.stringify({
              dernierePosition: Math.floor(position),
              dureeTotale: Math.round(totalDur || lecon.duree),
            }),
          }
        );
        if (res.progression.terminee) {
          setCompleted(true);
          recordStudyAction(`lesson:${lecon.id}`);
        }
      } catch {
        // Silent background save error
      }
    },
    [lecon, apiFetch]
  );

  const handleSeekTo = useCallback(
    (seconds: number) => {
      const vid = videoRef.current;
      if (!vid) return;
      const target = Math.max(0, Math.min(vid.duration || duration || seconds, seconds));
      vid.currentTime = target;
      setCurrentTime(target);
      setAutoplayCountdown(null);
      if (vid.paused && audioOnly) {
        vid.play().catch(() => {});
      }
    },
    [duration, audioOnly]
  );

  const handleTogglePlayPause = useCallback(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      triggerFlash(lang === 'en' ? 'Play' : 'Lecture');
    } else {
      vid.pause();
      triggerFlash('Pause');
    }
  }, [lang, triggerFlash]);

  // Keyboard shortcuts: Space/K play-pause, J -10s, L +10s, M mute, F fullscreen
  useEffect(() => {
    if (!lecon || lecon.lockedForUser) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      const vid = videoRef.current;
      if (!vid) return;
      const key = e.key.toLowerCase();
      if (e.code === 'Space' || key === 'k') {
        e.preventDefault();
        handleTogglePlayPause();
      } else if (key === 'j') {
        e.preventDefault();
        handleSeekTo(vid.currentTime - 10);
        triggerFlash('−10s');
      } else if (key === 'l') {
        e.preventDefault();
        handleSeekTo(vid.currentTime + 10);
        triggerFlash('+10s');
      } else if (key === 'm') {
        vid.muted = !vid.muted;
        triggerFlash(vid.muted ? (lang === 'en' ? 'Muted' : 'Muet') : (lang === 'en' ? 'Unmuted' : 'Son activé'));
      } else if (key === 'f' && !audioOnly) {
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        } else {
          vid.requestFullscreen?.().catch(() => {});
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lecon, audioOnly, lang, handleTogglePlayPause, handleSeekTo, triggerFlash]);

  const handleLoadedMetadata = () => {
    const vid = videoRef.current;
    if (!vid || !lecon) return;
    if (vid.duration && Number.isFinite(vid.duration)) {
      setDuration(vid.duration);
    }
    vid.playbackRate = playbackSpeed;
    if (hasSeekedInitialRef.current) return;
    hasSeekedInitialRef.current = true;
    const savedPos = lecon.progression?.dernierePosition ?? 0;
    if (savedPos > 1 && savedPos < (vid.duration || lecon.duree) - 1) {
      vid.currentTime = savedPos;
      setCurrentTime(savedPos);
      lastSavedRef.current = savedPos;
      setResumeNotice(t.player.autoResume.replace('{time}', formatDuration(savedPos)));
    }
  };

  const handleTimeUpdate = () => {
    const vid = videoRef.current;
    if (!vid) return;
    setCurrentTime(vid.currentTime);
    const nowSec = Math.floor(vid.currentTime);
    if (Math.abs(nowSec - lastSavedRef.current) >= 10) {
      lastSavedRef.current = nowSec;
      saveProgress(vid.currentTime, vid.duration);
    }
  };

  const handlePauseOrEnd = () => {
    const vid = videoRef.current;
    if (!vid) return;
    lastSavedRef.current = Math.floor(vid.currentTime);
    saveProgress(vid.currentTime, vid.duration);
  };

  const handleEnded = () => {
    handlePauseOrEnd();
    if (lecon) recordStudyAction(`lesson:${lecon.id}`);
    if (nextLesson) {
      setAutoplayCountdown(8);
    }
  };

  const handleChangeQuality = (q: VideoQuality) => {
    setQuality(q);
    setSavedQuality(q);
    triggerFlash(q);
  };

  const handleChangeSpeed = (s: PlaybackSpeed) => {
    setPlaybackSpeed(s);
    setSavedSpeed(s);
    if (videoRef.current) videoRef.current.playbackRate = s;
    triggerFlash(`${s}x`);
  };

  const handleToggleAudioOnly = () => {
    setAudioOnly((prev) => {
      const next = !prev;
      setSavedAudioMode(next);
      return next;
    });
  };

  const handleToggleLike = async () => {
    if (!lecon) return;
    try {
      const method = lecon.likedByMe ? 'DELETE' : 'POST';
      const res = await apiFetch<{ likedByMe: boolean; likesCount: number }>(
        `/api/lecons/${lecon.id}/jaime`,
        { method }
      );
      setLecon((prev) =>
        prev ? { ...prev, likedByMe: res.likedByMe, likesCount: res.likesCount } : prev
      );
    } catch {
      // Handled cleanly
    }
  };

  const handleToggleWatchLater = async () => {
    if (!lecon) return;
    try {
      const method = lecon.inWatchLater ? 'DELETE' : 'POST';
      const res = await apiFetch<{ inWatchLater: boolean }>(`/api/plus-tard/${lecon.id}`, {
        method,
      });
      setLecon((prev) => (prev ? { ...prev, inWatchLater: res.inWatchLater } : prev));
    } catch {
      // Handled cleanly
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lecon) return;
    setCommentError(null);
    const trimmed = commentText.trim();
    if (!trimmed) {
      setCommentError(t.player.commentEmptyError);
      return;
    }
    if (trimmed.length > 500) {
      setCommentError(t.player.commentMaxError);
      return;
    }
    try {
      const res = await apiFetch<{ commentaire: Commentaire }>(
        `/api/lecons/${lecon.id}/commentaires`,
        {
          method: 'POST',
          body: JSON.stringify({ texte: trimmed }),
        }
      );
      setCommentaires((prev) => [res.commentaire, ...prev]);
      setCommentText('');
    } catch (err) {
      setCommentError((err as Error).message);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      await apiFetch(`/api/commentaires/${commentId}`, { method: 'DELETE' });
      setCommentaires((prev) => prev.filter((c) => c.id !== commentId));
    } catch {
      // Handled cleanly
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#000000]">
        <PlayerSkeleton />
      </div>
    );
  }

  if (error || !lecon) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#000000] flex flex-col justify-center">
        <NotFoundView
          title={error || t.player.lessonNotFound}
          ctaLabel={t.player.backHome}
          onAction={() => onNavigate('/app')}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#000000] text-[#111827] dark:text-[#F3F4F6]">
      <header className="sticky top-0 z-30 border-b border-neutral-200 dark:border-neutral-800 bg-[#FAFAFA]/90 dark:bg-[#000000]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-8 py-3.5">
          <button
            type="button"
            onClick={() => onNavigate('/app')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-700 dark:text-neutral-200 hover:text-accent cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{t.player.backToSpace}</span>
          </button>
          <div className="flex items-center gap-2.5">
            <LanguageToggle className="h-9 shadow-none" />
            <ThemeToggle className="h-9 w-9 shadow-none" />
            <span className="font-display text-lg font-extrabold text-neutral-950 dark:text-white ml-1 hidden sm:inline">
              Savoir<span className="text-accent">+</span>
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-8 py-6 space-y-6">
        <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
          {lecon.systemeNom} <span aria-hidden="true">/</span> {lecon.cycleNom}{' '}
          <span aria-hidden="true">/</span> {lecon.classeNom} <span aria-hidden="true">/</span>{' '}
          {lecon.matiereNom} <span aria-hidden="true">/</span>{' '}
          <span className="text-neutral-900 dark:text-white">{lecon.chapitreTitre}</span>
        </p>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-6">
            <VideoPlayerStage
              lecon={lecon}
              videoRef={videoRef}
              resumeNotice={resumeNotice}
              quality={quality}
              playbackSpeed={playbackSpeed}
              audioOnly={audioOnly}
              isPlaying={isPlaying}
              currentTime={currentTime}
              duration={duration}
              shortcutFlash={shortcutFlash}
              nextLesson={nextLesson}
              autoplayCountdown={autoplayCountdown}
              onChangeQuality={handleChangeQuality}
              onChangeSpeed={handleChangeSpeed}
              onToggleAudioOnly={handleToggleAudioOnly}
              onTogglePlayPause={handleTogglePlayPause}
              onSeekTo={handleSeekTo}
              onCancelAutoplay={() => setAutoplayCountdown(null)}
              onPlayNextNow={() => {
                if (nextLesson) onNavigate(`/app/lecon/${nextLesson.id}`);
              }}
              onLoadedMetadata={handleLoadedMetadata}
              onTimeUpdate={handleTimeUpdate}
              onPlayStateChange={setIsPlaying}
              onPauseOrEnd={handlePauseOrEnd}
              onEnded={handleEnded}
              onNavigate={onNavigate}
            />

            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="font-display text-xl sm:text-2xl font-bold text-neutral-950 dark:text-white">
                  {lecon.titre}
                </h1>
                {completed && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>{t.player.lessonCompleted}</span>
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  {lecon.auteur} <span aria-hidden="true">·</span>{' '}
                  <span className="font-mono-num">
                    {lecon.nombreVues} {t.player.views}
                  </span>
                </p>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleToggleLike}
                    className={`btn-magnetic inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                      lecon.likedByMe
                        ? 'border-accent bg-accent/10 text-accent'
                        : 'border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-200 hover:border-neutral-400'
                    }`}
                  >
                    <Heart
                      key={lecon.likedByMe ? 'liked' : 'unliked'}
                      className={`h-4 w-4 ${lecon.likedByMe ? 'fill-current animate-spring-pop' : ''}`}
                    />
                    <span>{t.player.like}</span>
                    <span className="font-mono-num">{lecon.likesCount}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleWatchLater}
                    className={`btn-magnetic inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                      lecon.inWatchLater
                        ? 'border-neutral-950 dark:border-white bg-neutral-950 dark:bg-white text-white dark:text-neutral-950'
                        : 'border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-200 hover:border-neutral-400'
                    }`}
                  >
                    <Bookmark
                      key={lecon.inWatchLater ? 'saved' : 'unsaved'}
                      className={`h-4 w-4 ${lecon.inWatchLater ? 'fill-current animate-spring-pop' : ''}`}
                    />
                    <span>{lecon.inWatchLater ? t.player.saved : t.player.watchLater}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => downloadOfflineStudySheet(lecon, lang)}
                    className="btn-magnetic inline-flex items-center gap-2 rounded-xl border border-neutral-200 dark:border-neutral-800 px-3.5 py-2 text-xs font-semibold text-neutral-700 dark:text-neutral-200 hover:border-accent hover:text-accent cursor-pointer"
                  >
                    <Download className="h-4 w-4" />
                    <span>{lang === 'en' ? 'Study sheet (PDF)' : 'Fiche hors ligne (PDF)'}</span>
                  </button>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
                {lecon.description}
              </p>
            </div>

            {/* Clickable Chapter Timestamps */}
            {!lecon.lockedForUser && chapters.length > 0 && (
              <section className="space-y-3 border-t border-neutral-200 dark:border-neutral-800 pt-5">
                <div className="flex items-center gap-2">
                  <ListVideo className="h-4 w-4 text-accent" />
                  <h2 className="font-display text-sm font-bold text-neutral-950 dark:text-white">
                    {lang === 'en' ? 'Video chapters' : 'Chapitrage de la vidéo'}
                  </h2>
                </div>
                <div className="grid gap-1.5 sm:grid-cols-2">
                  {chapters.map((ch, idx) => {
                    const active = idx === activeChapterIndex;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => handleSeekTo(ch.seconds)}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-accent/10 text-neutral-950 dark:text-white'
                            : 'hover:bg-neutral-100 dark:hover:bg-[#11151F] text-neutral-700 dark:text-neutral-300'
                        }`}
                      >
                        <span className="font-mono-num text-xs font-bold text-accent shrink-0">
                          {formatDuration(ch.seconds)}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-xs font-semibold truncate">{ch.title}</span>
                          <span className="block text-[11px] text-neutral-500 truncate">
                            {ch.hint}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Interactive Mini-QCM */}
            {!lecon.lockedForUser && (
              <LessonQuizPanel
                lessonId={lecon.id}
                questions={quizQuestions}
                onQuizPassed={() => setCompleted(true)}
              />
            )}

            <div className="border-t border-neutral-200 dark:border-neutral-800 pt-6">
              <LessonComments
                commentaires={commentaires}
                commentText={commentText}
                commentError={commentError}
                currentUserId={user?.id}
                onChangeCommentText={setCommentText}
                onAddComment={handleAddComment}
                onDeleteComment={handleDeleteComment}
              />
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-4">
            <h2 className="font-display text-base font-bold text-neutral-950 dark:text-white">
              {t.player.suggestionsTitle}
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
              {suggestions.map((s) => (
                <LessonCard
                  key={s.id}
                  lesson={s}
                  onOpen={(id) => onNavigate(`/app/lecon/${id}`)}
                />
              ))}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
