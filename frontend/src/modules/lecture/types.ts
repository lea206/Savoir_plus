// Module lecture (Mvesso-André) : types TypeScript des données échangées avec l'API.

export interface FichierJoint {
  id: number;
  nom: string;
  /** Adresse dans l'API ; nulle si la leçon est réservée aux abonnés. */
  chemin: string | null;
  taille: number | null;
}

export interface LeconResume {
  id: number;
  titre: string;
  duree: number | null;
  ordre: number | null;
  reserveeAbonnes: boolean;
  miniature: string | null;
  terminee: boolean;
  dernierePosition: number;
}

export interface Progression {
  leconId: number;
  dernierePosition: number;
  terminee: boolean;
  dateMaj: string;
}

export interface Commentaire {
  id: number;
  texte: string;
  dateCommentaire: string;
  utilisateurId: number;
  estAuteur: boolean;
  auteurNom?: string;
  statut: 'PUBLIE' | 'EN_ATTENTE' | 'MASQUE';
}

export interface EtapePlanVideo {
  tempsSecondes: number;
  titre: string;
}

export interface LeconDetails {
  id: number;
  titre: string;
  description: string | null;
  enseignant: string | null;
  objectifs: string[];
  fichierVideo: string | null;
  miniature: string | null;
  duree: number | null;
  ordre: number | null;
  reserveeAbonnes: boolean;
  datePublication: string | null;
  nombreVues: number;
  chapitreId: number;
  nombreJaimes: number;
  aimeParMoi: boolean;
  nombreCommentaires: number;
  progression: Progression | null;
  fichiersJoints: FichierJoint[];
  autresLeconsChapitre: LeconResume[];
  /** Faux si la leçon est réservée et que l'élève n'est pas abonné (RG-13). */
  accesAutorise: boolean;
  // Champs facultatifs d'affichage enrichis (catalogue/taxonomie)
  matiereNom?: string;
  matiereSymbole?: string;
  classeNom?: string;
  chapitreTitre?: string;
  planVideo?: EtapePlanVideo[];
}

export interface ReponseJAime {
  aime: boolean;
  nombreJaimes: number;
}
