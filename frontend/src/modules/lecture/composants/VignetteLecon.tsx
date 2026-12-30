import { Lock, Play } from 'lucide-react';
import { formaterDuree } from '../formatage';

interface VignetteLeconProps {
  miniature?: string | null;
  titre: string;
  duree?: number | null;
  reserveeAbonnes?: boolean;
  taille?: 'compacte' | 'grande';
  afficherBoutonLecture?: boolean;
}

export default function VignetteLecon({
  miniature,
  titre,
  duree,
  reserveeAbonnes = false,
  taille = 'grande',
  afficherBoutonLecture = false,
}: VignetteLeconProps) {
  const estCompacte = taille === 'compacte';

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-indigo-50 via-violet-50 to-blue-100 ${
        estCompacte ? 'w-28 h-16 shrink-0 rounded-xl' : 'w-full aspect-video rounded-2xl'
      } border border-indigo-100/80 flex items-center justify-center group`}
    >
      {miniature ? (
        <img
          src={miniature}
          alt={titre}
          loading="lazy"
          className="w-full h-full object-cover"
        />
      ) : (
        <span
          className={`font-serif text-blue-600/90 select-none ${
            estCompacte ? 'text-2xl font-medium' : 'text-7xl sm:text-8xl font-normal'
          }`}
          aria-hidden="true"
        >
          ∫
        </span>
      )}

      {afficherBoutonLecture && (
        <div className="absolute inset-0 bg-slate-900/10 group-hover:bg-slate-900/20 transition-colors flex items-center justify-center">
          <span className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-blue-600 text-white shadow-lg flex items-center justify-center group-hover:scale-105 transition-transform">
            <Play className="w-6 h-6 sm:w-7 sm:h-7 ml-0.5 fill-current" />
          </span>
        </div>
      )}

      {reserveeAbonnes && (
        <span
          className={`absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-slate-900/90 text-white font-medium ${
            estCompacte ? 'p-1' : 'px-2.5 py-1 text-xs'
          }`}
          title="Leçon réservée aux abonnés"
        >
          <Lock className={estCompacte ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
          {!estCompacte && <span>Abonnés</span>}
        </span>
      )}

      {duree != null && duree > 0 && (
        <span
          className={`absolute bottom-1.5 right-1.5 rounded-md bg-slate-900/85 text-white font-semibold tabular-nums ${
            estCompacte ? 'px-1.5 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
          }`}
        >
          {formaterDuree(duree)}
        </span>
      )}
    </div>
  );
}
