// Écran 21 : aucun résultat ou liste vide.
import type { ReactNode } from 'react';

interface Props {
  titre?: string;
  message?: string;
  children?: ReactNode;   // un bouton ou un lien éventuel
}

export default function EtatVide({
  titre = 'Rien à afficher',
  message = 'Aucun élément pour le moment.',
  children,
}: Props) {
  return (
    <div className="card">
      <h2>{titre}</h2>
      <p>{message}</p>
      {children}
    </div>
  );
}