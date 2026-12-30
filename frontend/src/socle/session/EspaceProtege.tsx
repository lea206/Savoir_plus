// Protège un espace : sans session, retour à la connexion ; mauvais rôle, accès refusé.
// Le serveur vérifie aussi le rôle : cette protection ne concerne que l'affichage.
import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSession } from './session';

type Props = { admin?: boolean; children: ReactNode };

export default function EspaceProtege({ admin = false, children }: Props) {
  const session = useSession();
  const { pathname, search } = useLocation();

  if (!session) return <Navigate to="/connexion" replace state={{ retour: pathname + search }} />;
  if (admin && session.utilisateur.role !== 'ADMIN') return <Navigate to="/acces-refuse" replace />;
  return children;
}
