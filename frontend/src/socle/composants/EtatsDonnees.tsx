import type { ReactNode } from 'react';
import type { ErreurApi } from '@/src/socle/api/client';
import EtatChargement from '@/src/socle/composants/EtatChargement';
import EtatErreur from '@/src/socle/composants/EtatErreur';
import EtatHorsConnexion from '@/src/socle/composants/EtatHorsConnexion';
import EtatVide from '@/src/socle/composants/EtatVide';

interface Props {
  chargement: boolean;
  erreur: ErreurApi | null;
  vide?: boolean;
  titreVide?: string;
  messageVide?: string;
  onReessayer: () => void;
  children: ReactNode;
}

/** Affiche l'état qui convient (chargement, hors connexion, erreur, vide) ou le contenu. */
export default function EtatsDonnees({
  chargement, erreur, vide, titreVide, messageVide, onReessayer, children,
}: Props) {
  if (chargement) return <EtatChargement />;
  if (erreur) {
    return erreur.statut === 0
      ? <EtatHorsConnexion onReessayer={onReessayer} />
      : <EtatErreur message={erreur.message} onReessayer={onReessayer} />;
  }
  if (vide) return <EtatVide titre={titreVide} message={messageVide} />;
  return <>{children}</>;
}