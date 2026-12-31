// Module abonnements : types TypeScript des données échangées avec l'API.
// Aligné sur les DTOs Java (FormuleDto, AbonnementDto, PaiementDto...).

export type StatutAbonnement = 'EN_ATTENTE' | 'ACTIF' | 'RESILIE' | 'EXPIRE';
export type StatutPaiement = 'EN_ATTENTE' | 'REUSSI' | 'ECHOUE';
export type Operateur = 'ORANGE_MONEY' | 'MTN_MOMO';

// ----- DTOs exposés par le backend -----

export type FormuleDto = {
  id: number;
  nom: string;
  prix: number;
  dureeMois: number;
  avantages: string[];
  active: boolean;
};

export type AbonnementDto = {
  id: number;
  utilisateurId: number;
  utilisateurNom: string | null;
  utilisateurPrenom: string | null;
  formuleId: number;
  formuleNom: string;
  montant: number;
  /** LocalDate (YYYY-MM-DD) */
  dateDebut: string;
  /** LocalDate (YYYY-MM-DD) */
  dateFin: string;
  statut: StatutAbonnement;
  renouvellementAuto: boolean;
};

export type PaiementDto = {
  id: number;
  abonnementId: number;
  montant: number;
  /** OffsetDateTime (ISO 8601 avec fuseau) */
  datePaiement: string;
  operateur: Operateur;
  numeroMobileMoney: string;
  reference: string;
  statut: StatutPaiement;
};

export type StatistiquesAdminDto = {
  nbAbonnements: number;
  nbActifs: number;
  nbEnAttente: number;
  nbResilies: number;
  nbExpires: number;
  nbPaiements: number;
  nbPaiementsReussis: number;
  nbPaiementsEchoues: number;
  revenusTotal: number;
};

// ----- Requêtes -----

export type SouscriptionRequete = {
  formuleId: number;
  operateur: Operateur;
  numeroMobileMoney: string;
};

export type FormuleRequete = {
  nom: string;
  prix: number;
  dureeMois: number;
  avantages: string[];
  active?: boolean;
};

export type ActivationRequete = { active: boolean };
export type RenouvellementRequete = { actif: boolean };

// ----- Réponses -----

export type SouscriptionReponse = {
  abonnementId: number;
  reference: string;
  statut: StatutAbonnement;
};

// ----- Structure Spring Data Page<T> -----

export type Page<T> = {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
  empty: boolean;
  numberOfElements: number;
};