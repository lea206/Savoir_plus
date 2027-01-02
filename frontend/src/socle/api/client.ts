// Client API commun. Exemple dans un module :
//   import { api } from '@/src/socle/api/client';
//   export const lireLecon = (id: number) => api.get<Lecon>(`/lecons/${id}`);
import { fermerSession, obtenirSession } from '../session/session';
import { debutAppel, finAppel } from './chargement';

const ADRESSE = (import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api').replace(/\/$/, '');

/** Erreur renvoyée par l'API. statut vaut 0 si le serveur ne répond pas. */
export class ErreurApi extends Error {
  statut: number;
  /** Message par champ de formulaire, par exemple { courriel: 'Adresse invalide' }. */
  champs: Record<string, string>;

  constructor(statut: number, message: string, champs: Record<string, string> = {}) {
    super(message);
    this.name = 'ErreurApi';
    this.statut = statut;
    this.champs = champs;
  }
}

type Parametres = Record<string, string | number | boolean | null | undefined>;

function adresse(chemin: string, parametres: Parametres = {}) {
  const recherche = new URLSearchParams();
  for (const [cle, valeur] of Object.entries(parametres)) {
    if (valeur !== undefined && valeur !== null && valeur !== '') recherche.set(cle, String(valeur));
  }
  const suite = recherche.toString();
  return ADRESSE + chemin + (suite ? `?${suite}` : '');
}

/** Compte les appels en cours : la barre de chargement s'affiche tant qu'il y en a. */
async function appeler<T>(methode: string, url: string, corps?: unknown): Promise<T> {
  debutAppel();
  try {
    return await executer<T>(methode, url, corps);
  } finally {
    finAppel();
  }
}

async function executer<T>(methode: string, url: string, corps?: unknown): Promise<T> {
  const entetes: Record<string, string> = { Accept: 'application/json' };
  // Connexion et inscription : pas de jeton, sinon une ancienne session expirée les ferait refuser.
  const jeton = url.startsWith(`${ADRESSE}/auth/`) ? undefined : obtenirSession()?.jeton;
  if (jeton) entetes.Authorization = `Bearer ${jeton}`;

  // Un FormData (envoi de fichier) part tel quel ; le reste est converti en JSON.
  let contenu: BodyInit | undefined;
  if (corps instanceof FormData) {
    contenu = corps;
  } else if (corps !== undefined) {
    entetes['Content-Type'] = 'application/json';
    contenu = JSON.stringify(corps);
  }

  let reponse: Response;
  try {
    reponse = await fetch(url, { method: methode, headers: entetes, body: contenu });
  } catch {
    throw new ErreurApi(0, 'Le serveur ne répond pas. Vérifie ta connexion.');
  }

  const texte = await reponse.text();
  if (reponse.ok) return (texte ? JSON.parse(texte) : undefined) as T;

  // Jeton expiré ou refusé : la session est fermée et l'élève revient à la connexion.
  if (reponse.status === 401 && jeton && obtenirSession()?.jeton === jeton) fermerSession();

  let details: { message?: string; champs?: Record<string, string> } = {};
  try {
    details = JSON.parse(texte) ?? {};
  } catch {
    // Réponse vide ou qui n'est pas du JSON : message par défaut.
  }
  throw new ErreurApi(reponse.status, details.message ?? 'Une erreur est survenue. Réessaie.', details.champs);
}

export const api = {
  get: <T>(chemin: string, parametres?: Parametres) => appeler<T>('GET', adresse(chemin, parametres)),
  post: <T>(chemin: string, corps?: unknown) => appeler<T>('POST', adresse(chemin), corps),
  put: <T>(chemin: string, corps?: unknown) => appeler<T>('PUT', adresse(chemin), corps),
  patch: <T>(chemin: string, corps?: unknown) => appeler<T>('PATCH', adresse(chemin), corps),
  delete: <T = void>(chemin: string) => appeler<T>('DELETE', adresse(chemin)),
};

/** Adresse complète d'un chemin de l'API, pour une vidéo ou un fichier à télécharger. */
export const adresseApi = (chemin: string) => ADRESSE + chemin;

/** Adresse d'une miniature à partir de la colonne lecon.miniature, par exemple miniatures/maths/limites.jpg. */
export const adresseMiniature = (chemin: string) =>
  `${ADRESSE.replace(/\/api$/, '')}/medias/miniatures/${chemin.replace(/^miniatures\//, '').split('/').map(encodeURIComponent).join('/')}`;
