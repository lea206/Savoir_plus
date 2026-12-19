export type UserRole = 'eleve' | 'admin';

export interface SystemeEducatif {
  id: string;
  nom: string;
}

export interface Cycle {
  id: string;
  nom: string;
  ordre: number;
  systemeId: string;
}

export interface Classe {
  id: string;
  nom: string;
  ordre: number;
  cycleId: string;
}

export interface Matiere {
  id: string;
  nom: string;
  classeId: string;
}

export interface Chapitre {
  id: string;
  titre: string;
  ordre: number;
  matiereId: string;
}

export type LessonStatus = 'publiee';

export interface Lecon {
  id: string;
  titre: string;
  description: string;
  fichierVideo: string;
  miniature: string;
  duree: number; // secondes
  statut: LessonStatus;
  reserveeAbonnes: boolean;
  dateCreation: string;
  datePublication: string | null;
  nombreVues: number;
  chapitreId: string;
  auteur: string;
}

export interface LeconEnrichie extends Lecon {
  chapitreTitre: string;
  matiereId: string;
  matiereNom: string;
  classeId: string;
  classeNom: string;
  cycleId: string;
  cycleNom: string;
  systemeId: string;
  systemeNom: string;
  likesCount: number;
  likedByMe?: boolean;
  inWatchLater?: boolean;
  progression?: {
    dernierePosition: number;
    terminee: boolean;
    dateMiseAJour: string;
  } | null;
  lockedForUser?: boolean;
}

export interface UserPublic {
  id: string;
  nom: string;
  prenom: string;
  courriel?: string;
  role: UserRole;
  actif: boolean;
  classeId: string;
  classeNom: string;
  cycleId: string;
  cycleNom: string;
  systemeId: string;
  systemeNom: string;
  dateInscription: string;
}

export interface Commentaire {
  id: string;
  texte: string;
  date: string;
  masque: boolean;
  userId: string;
  userNom: string;
  leconId: string;
}

export interface Progression {
  userId: string;
  leconId: string;
  dernierePosition: number;
  terminee: boolean;
  dateMiseAJour: string;
}

export interface FormuleAbonnement {
  id: string;
  nom: string;
  dureeJours: number;
  montant: number;
  description: string;
}

export type AbonnementStatut = 'en_attente' | 'actif' | 'resilie' | 'expire';

export interface Abonnement {
  id: string;
  userId: string;
  formuleId: string;
  formuleNom: string;
  montant: number;
  dateDebut: string;
  dateFin: string;
  statut: AbonnementStatut;
}

export interface Paiement {
  id: string;
  abonnementId: string;
  userId: string;
  montant: number;
  date: string;
  numeroMobileMoney: string;
  operateur: 'MTN MoMo' | 'Orange Money';
  reference: string;
  statut: 'confirme' | 'refuse';
}

export interface TaxonomyBundle {
  systemes: SystemeEducatif[];
  cycles: Cycle[];
  classes: Classe[];
  matieres: Matiere[];
  chapitres: Chapitre[];
}

export interface ChapterProgressItem {
  chapitreId: string;
  chapitreTitre: string;
  matiereNom: string;
  classeNom: string;
  totalLecons: number;
  leconsTerminees: number;
  pourcentage: number;
}
