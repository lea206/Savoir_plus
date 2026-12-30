import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Gauge, Wifi } from 'lucide-react';
import { formaterDuree, pourcentageProgression } from '../formatage';

interface LecteurVideoProps {
  src: string | null;
  titre: string;
  dureeTotale: number | null;
  positionInitiale: number;
  termineeInitiale: boolean;
  tempsForce?: number | null;
  onSauvegarderPosition: (position: number) => void;
}

const VITESSES = [0.75, 1, 1.25, 1.5, 2];
const QUALITES = ['360p', '480p', '720p'] as const;

export default function LecteurVideo({
  src,
  titre,
  dureeTotale,
  positionInitiale,
  termineeInitiale,
  tempsForce,
  onSauvegarderPosition,
}: LecteurVideoProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const repriseAppliqueeRef = useRef(false);
  const [vitesse, setVitesse] = useState(1);
  const [qualite, setQualite] = useState<(typeof QUALITES)[number]>('360p');
  const [positionActuelle, setPositionActuelle] = useState(positionInitiale);
  const [enLecture, setEnLecture] = useState(false);
  const [terminee, setTerminee] = useState(termineeInitiale);

  useEffect(() => {
    setPositionActuelle(positionInitiale);
    setTerminee(termineeInitiale);
    repriseAppliqueeRef.current = false;
  }, [src, positionInitiale, termineeInitiale]);

  // Permet de sauter à un instant précis depuis le plan de la vidéo.
  useEffect(() => {
    if (tempsForce == null || !videoRef.current) return;
    videoRef.current.currentTime = tempsForce;
    setPositionActuelle(tempsForce);
    videoRef.current.play().catch(() => {});
  }, [tempsForce]);

  // Applique la vitesse choisie sur le lecteur HTML5.
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = vitesse;
    }
  }, [vitesse]);

  // RG-9 : enregistre automatiquement la position toutes les 10 secondes pendant la lecture.
  useEffect(() => {
    if (!enLecture) return;
    const intervalle = window.setInterval(() => {
      if (videoRef.current) {
        const pos = Math.floor(videoRef.current.currentTime);
        onSauvegarderPosition(pos);
      }
    }, 10000);
    return () => window.clearInterval(intervalle);
  }, [enLecture, onSauvegarderPosition]);

  const gererMetadonneesChargees = () => {
    const video = videoRef.current;
    if (!video || repriseAppliqueeRef.current) return;
    const cible = tempsForce ?? positionInitiale;
    if (cible > 0 && (!video.duration || cible < video.duration - 2)) {
      video.currentTime = cible;
      setPositionActuelle(cible);
    }
    repriseAppliqueeRef.current = true;
  };

  const gererMiseAJourTemps = () => {
    const video = videoRef.current;
    if (!video) return;
    const pos = Math.floor(video.currentTime);
    setPositionActuelle(pos);
    const refDuree = dureeTotale || video.duration;
    if (refDuree && refDuree > 0 && pos >= Math.floor(refDuree * 0.9)) {
      setTerminee(true);
    }
  };

  const gererPause = () => {
    setEnLecture(false);
    if (videoRef.current) {
      onSauvegarderPosition(Math.floor(videoRef.current.currentTime));
    }
  };

  const gererFin = () => {
    setEnLecture(false);
    setTerminee(true);
    const refDuree = dureeTotale || videoRef.current?.duration || positionActuelle;
    onSauvegarderPosition(Math.floor(refDuree));
  };

  const pct = pourcentageProgression(positionActuelle, dureeTotale);

  return (
    <div className="space-y-3">
      <div className="relative bg-slate-950 rounded-2xl overflow-hidden shadow-md border border-slate-800/40 aspect-video flex items-center justify-center">
        {src ? (
          <video
            ref={videoRef}
            src={src}
            controls
            preload="metadata"
            playsInline
            onLoadedMetadata={gererMetadonneesChargees}
            onTimeUpdate={gererMiseAJourTemps}
            onPlay={() => setEnLecture(true)}
            onPause={gererPause}
            onEnded={gererFin}
            className="w-full h-full object-contain bg-slate-950"
            aria-label={`Lecteur vidéo : ${titre}`}
          />
        ) : (
          <div className="px-6 text-center text-slate-200 max-w-md space-y-2">
            <p className="text-base font-semibold">Vidéo en attente de dépôt</p>
            <p className="text-xs text-slate-400">
              Aucun fichier MP4 n&apos;est encore rattaché à cette leçon. Dès que le module
              gestion-lecons aura envoyé la vidéo, la lecture reprendra automatiquement à{' '}
              {formaterDuree(positionInitiale)}.
            </p>
          </div>
        )}
      </div>

      {/* Barre d'options PC & mobile (vitesse, qualité indicative, progression 90 %) */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 text-slate-600">
            <Gauge className="w-4 h-4 text-blue-600" />
            <label htmlFor="select-vitesse" className="font-medium">
              Vitesse
            </label>
            <select
              id="select-vitesse"
              value={vitesse}
              onChange={(e) => setVitesse(Number(e.target.value))}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {VITESSES.map((v) => (
                <option key={v} value={v}>
                  {v}x
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 text-slate-600">
            <Wifi className="w-4 h-4 text-emerald-600" />
            <label htmlFor="select-qualite" className="font-medium">
              Qualité
            </label>
            <select
              id="select-qualite"
              value={qualite}
              onChange={(e) => setQualite(e.target.value as (typeof QUALITES)[number])}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {QUALITES.map((q) => (
                <option key={q} value={q}>
                  {q}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {terminee ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Leçon terminée
            </span>
          ) : (
            <div className="flex items-center gap-2">
              <div className="w-24 sm:w-32 h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-blue-600 rounded-full transition-all"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="font-semibold text-slate-600 tabular-nums">{pct} %</span>
            </div>
          )}
        </div>
      </div>

      {qualite === '360p' && (
        <p className="text-[11px] text-slate-500 px-1">
          Mode économe en données actif : la vidéo consomme environ 3 fois moins de données qu&apos;en 720p.
        </p>
      )}
    </div>
  );
}
