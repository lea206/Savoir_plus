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
  classe: string | null;
  abonnement: string | null;
  dateInscription: string;
};

// Une page de la liste ; totaux porte sur toute la plateforme, sans les filtres.
export type PageUtilisateurs = {
  content: UtilisateurListe[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  totaux: { comptes: number; actifs: number; abonnes: number; suspendus: number; eleves: number; admins: number };
};

/** Données calculées : classe, abonnement en cours et chiffres clés. */
export type Resume = {
  classe: string | null;
  systeme: string | null;
  abonnement: string | null;
  finAbonnement: string | null;
  leconsVues: number;
  leconsTerminees: number;
  tempsVisionne: number;
  commentaires: number;
};

export type PaiementUtilisateur = {
  id: number;
  reference: string;
  formule: string;
  montant: number;
  operateur: 'ORANGE_MONEY' | 'MTN_MOMO';
  statut: 'EN_ATTENTE' | 'REUSSI' | 'ECHOUE';
  date: string;
};

export type CommentaireUtilisateur = {
  id: number;
  texte: string;
  statut: 'PUBLIE' | 'EN_ATTENTE' | 'MASQUE';
  date: string;
  leconId: number;
  lecon: string;
};
