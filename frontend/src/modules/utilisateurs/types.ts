// Module utilisateurs : types TypeScript des données échangées avec l'API.

export type Role = 'ELEVE' | 'ADMIN';
export type Langue = 'FRANCAIS' | 'ANGLAIS';
export type Theme = 'CLAIR' | 'SOMBRE';
export type QualiteVideo = 'Q360P' | 'Q480P' | 'Q720P';

export type Profil = {
  id: number;
  nom: string;
  prenom: string;
  courriel: string;
  telephone?: string | null;
  role: Role;
  actif: boolean;
  photo?: string | null;
  dateInscription?: string;
  derniereConnexion?: string | null;
  classeId?: number | null;
  dateDeNaissance?: string | null;
  ville?: string | null;
  etablissement?: string | null;
  economieDonnees: boolean;
  objectifHebdomadaire: number;
  fonction?: string | null;
  doubleAuthentification: boolean;
  langue: Langue;
  theme: Theme;
};

export type ParametresPlateforme = {
  id: number;
  langueDefaut: Langue;
  themeDefaut: Theme;
  qualiteVideoDefaut: QualiteVideo;
  inscriptionsOuvertes: boolean;
  seuilSignalements: number;
  bloquerLiensExternes: boolean;
  filtrerNumeros: boolean;
  validerAvantPublication: boolean;
};

export type UtilisateurListe = {
  id: number;
  nom: string;
  prenom: string;
  courriel: string;
  role: Role;
  actif: boolean;
  classeId?: number | null;
};

// Réponse paginée Spring (Page<Utilisateur>)
export type PageUtilisateurs = {
  content: UtilisateurListe[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
};