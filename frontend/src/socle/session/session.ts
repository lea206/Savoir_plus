// Session : utilisateur connecté, rôle et jeton JWT.
// La page de connexion appelle ouvrirSession() avec la réponse de POST /api/auth/connexion.
import { useSyncExternalStore } from 'react';

export type Role = 'ELEVE' | 'ADMIN';

export type UtilisateurConnecte = {
  id: number;
  nom: string;
  prenom: string;
  courriel: string;
  role: Role;
  /** Classe de l'élève ; absente pour un administrateur. */
  classe?: { id: number; nom: string };
};

export type Session = { jeton: string; utilisateur: UtilisateurConnecte };

const CLE = 'savoirplus-session';
const abonnes = new Set<() => void>();
let session: Session | null = lireSession();

function lireSession(): Session | null {
  try {
    const texte = localStorage.getItem(CLE) ?? sessionStorage.getItem(CLE);
    if (texte) return JSON.parse(texte) as Session;
  } catch {
    localStorage.removeItem(CLE);
    sessionStorage.removeItem(CLE);
  }
  return sessionDeDemonstration();
}

// En développement seulement : VITE_SESSION_DEMO=eleve ou admin dans .env permet
// d'ouvrir les pages avant que la connexion soit codée. Ignoré en production.
function sessionDeDemonstration(): Session | null {
  if (!import.meta.env.DEV) return null;
  const base = { id: 1, nom: 'Démo', courriel: 'demo@exemple.cm' };
  switch (import.meta.env.VITE_SESSION_DEMO) {
    case 'eleve':
      return {
        jeton: 'demo',
        utilisateur: { ...base, prenom: 'Élève', role: 'ELEVE', classe: { id: 1, nom: 'Terminale C' } },
      };
    case 'admin':
      return { jeton: 'demo', utilisateur: { ...base, prenom: 'Admin', role: 'ADMIN' } };
    default:
      return null;
  }
}

// rester : la session survit à la fermeture du navigateur (localStorage), sinon non (sessionStorage).
function modifier(nouvelle: Session | null, rester = sessionStorage.getItem(CLE) === null) {
  session = nouvelle;
  localStorage.removeItem(CLE);
  sessionStorage.removeItem(CLE);
  if (nouvelle) (rester ? localStorage : sessionStorage).setItem(CLE, JSON.stringify(nouvelle));
  abonnes.forEach((prevenir) => prevenir());
}

export const obtenirSession = () => session;
export const ouvrirSession = (nouvelle: Session, rester = true) => modifier(nouvelle, rester);
export const fermerSession = () => modifier(null);

/** À appeler après une modification du profil (nom, classe...). */
export function mettreAJourUtilisateur(changements: Partial<UtilisateurConnecte>) {
  if (session) modifier({ ...session, utilisateur: { ...session.utilisateur, ...changements } });
}

/** Dans un composant : const session = useSession(); null si personne n'est connecté. */
export function useSession(): Session | null {
  return useSyncExternalStore((prevenir) => {
    abonnes.add(prevenir);
    return () => abonnes.delete(prevenir);
  }, obtenirSession);
}
