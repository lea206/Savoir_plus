import { CreditCard, Lock } from 'lucide-react';
import React from 'react';
import { useLanguage } from '../../context/LanguageContext.tsx';
import type { LeconEnrichie } from '../../types.ts';

interface VideoPlayerStageProps {
  lecon: LeconEnrichie;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  resumeNotice: string | null;
  onLoadedMetadata: () => void;
  onTimeUpdate: () => void;
  onPauseOrEnd: () => void;
  onNavigate: (path: string) => void;
}

export function VideoPlayerStage({
  lecon,
  videoRef,
  resumeNotice,
  onLoadedMetadata,
  onTimeUpdate,
  onPauseOrEnd,
  onNavigate,
}: VideoPlayerStageProps) {
  const { t } = useLanguage();

  return (
    <>
      {lecon.lockedForUser ? (
        <div className="aspect-video w-full rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-950 text-white flex flex-col items-center justify-center p-6 text-center space-y-4">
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
      ) : (
        <div className="overflow-hidden rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-black">
          <video
            ref={videoRef}
            src={lecon.fichierVideo}
            poster={lecon.miniature}
            controls
            preload="metadata"
            playsInline
            onLoadedMetadata={onLoadedMetadata}
            onTimeUpdate={onTimeUpdate}
            onPause={onPauseOrEnd}
            onEnded={onPauseOrEnd}
            className="aspect-video w-full"
          />
        </div>
      )}

      {resumeNotice && !lecon.lockedForUser && (
        <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
          {resumeNotice}
        </p>
      )}
    </>
  );
}
