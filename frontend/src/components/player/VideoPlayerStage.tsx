import {
  CreditCard,
  FastForward,
  Headphones,
  Lock,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Video,
  X,
} from 'lucide-react';
import React from 'react';
import { useLanguage } from '../../context/LanguageContext.tsx';
import type { LeconEnrichie } from '../../types.ts';
import {
  type PlaybackSpeed,
  QUALITY_DATA_RATE,
  type VideoQuality,
} from '../../utils/studyHabits.ts';
import { formatDuration } from '../shared/LessonCard.tsx';

interface VideoPlayerStageProps {
  lecon: LeconEnrichie;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  resumeNotice: string | null;
  quality: VideoQuality;
  playbackSpeed: PlaybackSpeed;
  audioOnly: boolean;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  shortcutFlash: string | null;
  nextLesson: LeconEnrichie | null;
  autoplayCountdown: number | null;
  onChangeQuality: (q: VideoQuality) => void;
  onChangeSpeed: (s: PlaybackSpeed) => void;
  onToggleAudioOnly: () => void;
  onTogglePlayPause: () => void;
  onSeekTo: (seconds: number) => void;
  onCancelAutoplay: () => void;
  onPlayNextNow: () => void;
  onLoadedMetadata: () => void;
  onTimeUpdate: () => void;
  onPlayStateChange: (playing: boolean) => void;
  onPauseOrEnd: () => void;
  onEnded: () => void;
  onNavigate: (path: string) => void;
}

const QUALITIES: VideoQuality[] = ['360p', '480p', '720p'];
const SPEEDS: PlaybackSpeed[] = [0.75, 1, 1.25, 1.5, 2];

export function VideoPlayerStage({
  lecon,
  videoRef,
  resumeNotice,
  quality,
  playbackSpeed,
  audioOnly,
  isPlaying,
  currentTime,
  duration,
  shortcutFlash,
  nextLesson,
  autoplayCountdown,
  onChangeQuality,
  onChangeSpeed,
  onToggleAudioOnly,
  onTogglePlayPause,
  onSeekTo,
  onCancelAutoplay,
  onPlayNextNow,
  onLoadedMetadata,
  onTimeUpdate,
  onPlayStateChange,
  onPauseOrEnd,
  onEnded,
  onNavigate,
}: VideoPlayerStageProps) {
  const { lang, t } = useLanguage();
  const safeDuration = duration || lecon.duree || 1;
  const pct = Math.min(100, Math.max(0, (currentTime / safeDuration) * 100));

  if (lecon.lockedForUser) {
    return (
      <div className="aspect-video w-full rounded-xl bg-neutral-950 text-white flex flex-col items-center justify-center p-6 text-center space-y-4">
        <div className="rounded-2xl bg-white/10 p-3.5">
          <Lock className="h-6 w-6 text-amber-300" />
        </div>
        <div className="space-y-1 max-w-md">
          <h2 className="font-display text-lg font-bold">{t.player.lockedTitle}</h2>
          <p className="text-sm text-neutral-300">{t.player.lockedDesc}</p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('/app/profil')}
          className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover cursor-pointer"
        >
          <CreditCard className="h-4 w-4" />
          <span>{t.player.subscribeCta}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Player Stage */}
      <div className="relative overflow-hidden rounded-xl bg-[#020617]">
        {/* Keep <video> mounted even in Audio-Only mode so audio plays seamlessly without dropping position */}
        <video
          ref={videoRef}
          src={lecon.fichierVideo}
          poster={lecon.miniature}
          controls={!audioOnly}
          preload="metadata"
          playsInline
          onLoadedMetadata={onLoadedMetadata}
          onTimeUpdate={onTimeUpdate}
          onPlay={() => onPlayStateChange(true)}
          onPause={() => {
            onPlayStateChange(false);
            onPauseOrEnd();
          }}
          onEnded={() => {
            onPlayStateChange(false);
            onEnded();
          }}
          className={audioOnly ? 'sr-only' : 'aspect-video w-full'}
        />

        {/* Audio-Only Data Saver Surface */}
        {audioOnly && (
          <div className="bg-gradient-to-br from-[#020617] via-[#0A1733] to-[#020617] text-white p-6 sm:p-8 flex flex-col gap-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent/25 text-blue-300">
                  <Headphones className="h-6 w-6" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-blue-300">
                    {lang === 'en' ? 'Data-saver audio mode' : 'Mode audio léger · Éco-data'}
                  </p>
                  <p className="font-display text-base font-bold truncate">{lecon.titre}</p>
                </div>
              </div>
              <span className="font-mono-num text-xs text-blue-200/80 shrink-0">
                {formatDuration(currentTime)} / {formatDuration(safeDuration)}
              </span>
            </div>

            <input
              type="range"
              min={0}
              max={safeDuration}
              step={0.5}
              value={Math.min(currentTime, safeDuration)}
              onChange={(e) => onSeekTo(Number(e.target.value))}
              aria-label={lang === 'en' ? 'Seek audio position' : 'Position audio'}
              className="w-full accent-blue-500 cursor-pointer"
            />

            <div className="flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => onSeekTo(Math.max(0, currentTime - 10))}
                aria-label="-10s"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onTogglePlayPause}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-white hover:bg-accent-hover cursor-pointer"
              >
                {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 fill-white ml-0.5" />}
              </button>
              <button
                type="button"
                onClick={() => onSeekTo(Math.min(safeDuration, currentTime + 10))}
                aria-label="+10s"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
              >
                <RotateCw className="h-4 w-4" />
              </button>
            </div>

            <div className="h-1 w-full rounded-full bg-white/15 overflow-hidden">
              <div className="h-full bg-accent transition-[width] duration-150" style={{ width: `${pct}%` }} />
            </div>
          </div>
        )}

        {/* Transient Keyboard Shortcut Feedback */}
        {shortcutFlash && (
          <div className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 rounded-full bg-black/80 px-3.5 py-1.5 font-mono-num text-xs font-bold text-white backdrop-blur-sm">
            {shortcutFlash}
          </div>
        )}

        {/* Autoplay Next Lesson Countdown Overlay */}
        {autoplayCountdown !== null && nextLesson && (
          <div className="absolute inset-0 bg-[#020617]/88 backdrop-blur-sm flex items-center justify-center p-5 text-white">
            <div className="w-full max-w-md space-y-4">
              <div className="flex items-center justify-between text-xs text-blue-300 font-semibold">
                <span className="inline-flex items-center gap-1.5">
                  <FastForward className="h-3.5 w-3.5" />
                  <span>
                    {lang === 'en'
                      ? `Up next in ${autoplayCountdown}s`
                      : `Leçon suivante dans ${autoplayCountdown}s`}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={onCancelAutoplay}
                  aria-label={lang === 'en' ? 'Cancel autoplay' : 'Annuler la lecture automatique'}
                  className="rounded-lg p-1 text-neutral-300 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center gap-3.5">
                <img
                  src={nextLesson.miniature}
                  alt={nextLesson.titre}
                  className="h-16 w-28 shrink-0 rounded-lg object-cover"
                />
                <div className="min-w-0">
                  <p className="font-display text-sm font-bold line-clamp-2">{nextLesson.titre}</p>
                  <p className="text-xs text-neutral-300 truncate">{nextLesson.chapitreTitre}</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onPlayNextNow}
                  className="flex-1 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover cursor-pointer"
                >
                  {lang === 'en' ? 'Play now' : 'Lire maintenant'}
                </button>
                <button
                  type="button"
                  onClick={onCancelAutoplay}
                  className="rounded-xl border border-white/25 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10 cursor-pointer"
                >
                  {lang === 'en' ? 'Cancel' : 'Annuler'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Compact Mobile-Data Comfort Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-neutral-200 dark:border-neutral-800 pb-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          {/* Quality selector */}
          <label className="inline-flex items-center gap-1.5 text-neutral-600 dark:text-neutral-400">
            <span className="font-semibold">{lang === 'en' ? 'Quality' : 'Qualité'}</span>
            <select
              aria-label={lang === 'en' ? 'Video quality' : 'Qualité vidéo'}
              value={quality}
              onChange={(e) => onChangeQuality(e.target.value as VideoQuality)}
              className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111111] px-2 py-1 font-mono-num text-xs font-semibold text-neutral-900 dark:text-white focus:border-accent focus:outline-none cursor-pointer"
            >
              {QUALITIES.map((q) => (
                <option key={q} value={q}>
                  {q}
                </option>
              ))}
            </select>
            <span className="hidden sm:inline text-[11px] text-neutral-500">
              {QUALITY_DATA_RATE[quality][lang]}
            </span>
          </label>

          {/* Playback speed */}
          <label className="inline-flex items-center gap-1.5 text-neutral-600 dark:text-neutral-400">
            <span className="font-semibold">{lang === 'en' ? 'Speed' : 'Vitesse'}</span>
            <select
              aria-label={lang === 'en' ? 'Playback speed' : 'Vitesse de lecture'}
              value={playbackSpeed}
              onChange={(e) => onChangeSpeed(Number(e.target.value) as PlaybackSpeed)}
              className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111111] px-2 py-1 font-mono-num text-xs font-semibold text-neutral-900 dark:text-white focus:border-accent focus:outline-none cursor-pointer"
            >
              {SPEEDS.map((s) => (
                <option key={s} value={s}>
                  {s}x
                </option>
              ))}
            </select>
          </label>

          {/* Audio-only toggle */}
          <button
            type="button"
            onClick={onToggleAudioOnly}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-semibold transition-colors cursor-pointer ${
              audioOnly
                ? 'bg-accent text-white'
                : 'bg-neutral-100 dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-800'
            }`}
          >
            {audioOnly ? <Video className="h-3.5 w-3.5" /> : <Headphones className="h-3.5 w-3.5" />}
            <span>
              {audioOnly
                ? lang === 'en'
                  ? 'Show video'
                  : 'Mode vidéo'
                : lang === 'en'
                  ? 'Audio only'
                  : 'Mode audio'}
            </span>
          </button>
        </div>

        {/* Keyboard shortcuts hint on desktop */}
        <p className="hidden xl:block text-[11px] font-mono-num text-neutral-400 dark:text-neutral-500">
          {lang === 'en' ? 'Space/K play · J −10s · L +10s' : 'Espace/K lire · J −10s · L +10s'}
        </p>
      </div>

      {resumeNotice && (
        <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">{resumeNotice}</p>
      )}
    </div>
  );
}
