// Image d'une leçon ; si le fichier manque sur le serveur, le symbole de la matière, comme sur les maquettes.
import { useState, type ReactNode } from 'react';
import { adresseMiniature } from '@/src/socle/api/client';

interface Props {
  lecon: { miniature: string | null; matiereNom: string; symbole: string | null; couleur: string | null };
  children?: ReactNode;
}

export default function Miniature({ lecon, children }: Props) {
  const [absente, setAbsente] = useState(false);
  const { couleur } = lecon;
  return (
    <div
      className="thumb t-info"
      style={couleur ? { color: couleur, background: `color-mix(in srgb, ${couleur} 13%, white)` } : undefined}
    >
      {lecon.miniature && !absente ? (
        <img
          src={adresseMiniature(lecon.miniature)}
          alt=""
          loading="lazy"
          onError={() => setAbsente(true)}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      ) : (
        <span className="glyph" aria-hidden="true">{lecon.symbole || lecon.matiereNom.slice(0, 2)}</span>
      )}
      {children}
    </div>
  );
}
