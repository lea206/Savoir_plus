import { ArrowLeft, Bookmark, CheckCircle2, Heart } from 'lucide-react';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { NotFoundView } from '../components/not-found/NotFoundView.tsx';
import { LessonComments } from '../components/player/LessonComments.tsx';
import { PlayerSkeleton } from '../components/player/PlayerSkeleton.tsx';
import { VideoPlayerStage } from '../components/player/VideoPlayerStage.tsx';
import { LanguageToggle } from '../components/shared/LanguageToggle.tsx';
import { formatDuration, LessonCard } from '../components/shared/LessonCard.tsx';
import { ThemeToggle } from '../components/shared/ThemeToggle.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { useLanguage } from '../context/LanguageContext.tsx';
import type { Commentaire, LeconEnrichie } from '../types.ts';

interface LessonPlayerPageProps {
  lessonId: string;
  onNavigate: (path: string) => void;
}

export function LessonPlayerPage({ lessonId, onNavigate }: LessonPlayerPageProps) {
  const { user, token, apiFetch } = useAuth();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lecon, setLecon] = useState<LeconEnrichie | null>(null);
  const [commentaires, setCommentaires] = useState<Commentaire[]>([]);
  const [suggestions, setSuggestions] = useState<LeconEnrichie[]>([]);

  const [commentText, setCommentText] = useState('');
  const [commentError, setCommentError] = useState<string | null>(null);
  const [resumeNotice, setResumeNotice] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lastSavedRef = useRef<number>(0);
  const hasSeekedInitialRef = useRef<boolean>(false);

  const loadLesson = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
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
      setCompleted(Boolean(res.lecon.progression?.terminee));
    } catch (err) {
      setError((err as Error).message || t.common.loadingError);
    } finally {
      setLoading(false);
    }
  }, [lessonId, token, apiFetch, t.common.loadingError]);

  useEffect(() => {
    loadLesson();
  }, [loadLesson]);

  const saveProgress = useCallback(
    async (position: number, duration: number) => {
      if (!lecon || lecon.lockedForUser) return;
      try {
        const res = await apiFetch<{ progression: { terminee: boolean } }>(
          `/api/lecons/${lecon.id}/progression`,
          {
            method: 'PUT',
            body: JSON.stringify({
              dernierePosition: Math.floor(position),
              dureeTotale: Math.round(duration || lecon.duree),
            }),
          }
        );
        if (res.progression.terminee) {
          setCompleted(true);
        }
      } catch {
        // Silent background save error
      }
    },
    [lecon, apiFetch]
  );

  const handleLoadedMetadata = () => {
    const vid = videoRef.current;
    if (!vid || !lecon || hasSeekedInitialRef.current) return;
    hasSeekedInitialRef.current = true;
    const savedPos = lecon.progression?.dernierePosition ?? 0;
    if (savedPos > 1 && savedPos < (vid.duration || lecon.duree) - 1) {
      vid.currentTime = savedPos;
      lastSavedRef.current = savedPos;
      setResumeNotice(t.player.autoResume.replace('{time}', formatDuration(savedPos)));
    }
  };

  const handleTimeUpdate = () => {
    const vid = videoRef.current;
    if (!vid) return;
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
      <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0B0E14]">
        <PlayerSkeleton />
      </div>
    );
  }

  if (error || !lecon) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0B0E14] flex flex-col justify-center">
        <NotFoundView
          title={error || t.player.lessonNotFound}
          ctaLabel={t.player.backHome}
          onAction={() => onNavigate('/app')}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0B0E14] text-[#111827] dark:text-[#F3F4F6]">
      <header className="sticky top-0 z-30 border-b border-neutral-200 dark:border-neutral-800 bg-[#FAFAFA]/90 dark:bg-[#0B0E14]/90 backdrop-blur-md">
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
              onLoadedMetadata={handleLoadedMetadata}
              onTimeUpdate={handleTimeUpdate}
              onPauseOrEnd={handlePauseOrEnd}
              onNavigate={onNavigate}
            />

            <div className="space-y-4 border-b border-neutral-200 dark:border-neutral-800 pb-6">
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

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleToggleLike}
                    className={`btn-magnetic inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold cursor-pointer ${
                      lecon.likedByMe
                        ? 'border-accent bg-accent/10 text-accent'
                        : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:border-neutral-400'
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
                    className={`btn-magnetic inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold cursor-pointer ${
                      lecon.inWatchLater
                        ? 'border-neutral-950 dark:border-white bg-neutral-950 dark:bg-white text-white dark:text-neutral-950'
                        : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:border-neutral-400'
                    }`}
                  >
                    <Bookmark
                      key={lecon.inWatchLater ? 'saved' : 'unsaved'}
                      className={`h-4 w-4 ${lecon.inWatchLater ? 'fill-current animate-spring-pop' : ''}`}
                    />
                    <span>{lecon.inWatchLater ? t.player.saved : t.player.watchLater}</span>
                  </button>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
                {lecon.description}
              </p>
            </div>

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

          <aside className="lg:col-span-4 space-y-4">
            <h2 className="font-display text-base font-bold text-neutral-950 dark:text-white">
              {t.player.suggestionsTitle}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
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
