import { useState } from 'react';
import { adresseMiniature } from '@/src/socle/api/client';
import { Lock } from 'lucide-react';
import { formaterDuree } from '../formatage';

interface VignetteLeconProps {
  miniature?: string | null;
  /** Symbole de la matière, affiché quand la miniature manque. */
  symbole?: string;
  titre: string;
  duree?: number | null;
  reserveeAbonnes?: boolean;
  taille?: 'compacte' | 'grande';
}

export default function VignetteLecon({
  miniature,
  symbole,
  titre,
  duree,
  reserveeAbonnes = false,
  taille = 'grande',
}: VignetteLeconProps) {
  const estCompacte = taille === 'compacte';
  const [absente, setAbsente] = useState(false);

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-indigo-50 via-violet-50 to-blue-100 ${
        estCompacte ? 'w-28 h-16 shrink-0 rounded-xl' : 'w-full aspect-video rounded-2xl'
      } border border-indigo-100/80 flex items-center justify-center group`}
    >
      {miniature && !absente ? (
        <img
          src={adresseMiniature(miniature)}
          onError={() => setAbsente(true)}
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
          {symbole || titre.slice(0, 2)}
        </span>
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
