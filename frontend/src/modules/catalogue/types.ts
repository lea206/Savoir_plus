// Types TypeScript des réponses de l'API du module catalogue (backend : CatalogueDtos.java).

export type MatiereInfo = {
  id: number;
  nom: string;
  symbole: string;
  couleur: string;
};

/** Forme attendue par le composant CarteLecon du socle pour la matière. */
export type MatiereResume = {
  nom: string;
  symbole?: string;
  couleur?: string;
};

export type LeconCarte = {
  id: number;
  titre: string;
  chapitre: string;
  matiere: MatiereResume;
  enseignant?: string;
  /** Durée en secondes. */
  duree: number;
  nombreVues: number;
  datePublication?: string;
  reserveeAbonnes: boolean;
  miniature?: string;
  ordre: number;
  /** Avancement de l'élève entre 0 et 100 ; null s'il n'a pas commencé ou n'est pas connecté. */
  progression: number | null;
};

export type ClasseInfo = {
  id: number;
  /** Libellé complet affiché : « Terminale C », « 3e », « Upper Sixth Science ». */
  nom: string;
  /** Nom brut de la table classe : « Terminale », « 3e ». */
  nomClasse: string;
  /** Série brute : « Série C », « Science » ou null. */
  serie: string | null;
  monogramme: string;
  cycleId: number;
  cycleNom: string;
  systemeId: number;
  systemeNom: string;
  systemeCode: string;
  nombreMatieres: number;
  nombreLecons: number;
  estMaClasse: boolean;
};

export type MatiereClasse = {
  id: number;
  nom: string;
  symbole: string;
  couleur: string;
  nombreChapitres: number;
  nombreLecons: number;
  progression: number;
};

export type ExplorationReponse = {
  connecte: boolean;
  maClasse: ClasseInfo | null;
  matieresPopulaires: MatiereClasse[];
  leconsPlusVues: LeconCarte[];
};

export type SystemeItem = {
  id: number;
  code: string;
  nom: string;
  langue: string;
  nombreCycles: number;
  nombreClasses: number;
  nombreLecons: number;
  estMonSysteme: boolean;
};

export type CycleItem = {
  id: number;
  nom: string;
  ordre: number;
  systemeId: number;
  nombreClasses: number;
  nombreLecons: number;
};

export type ClassesSystemeReponse = {
  systeme: SystemeItem;
  cycles: CycleItem[];
  classes: ClasseInfo[];
};

export type MatieresClasseReponse = {
  classe: ClasseInfo;
  connecte: boolean;
  nombreLecons: number;
  matieres: MatiereClasse[];
};

export type EtatChapitre = 'TERMINE' | 'EN_COURS' | 'PAS_COMMENCE';

export type ChapitreItem = {
  id: number;
  titre: string;
  ordre: number;
  nombreLecons: number;
  terminees: number;
  taux: number;
  etat: EtatChapitre;
};

export type ChapitresReponse = {
  matiere: MatiereInfo;
  classe: ClasseInfo;
  connecte: boolean;
  nombreLecons: number;
  progression: number;
  chapitres: ChapitreItem[];
};

export type LeconsChapitreReponse = {
  matiere: MatiereInfo;
  classe: ClasseInfo;
  chapitreId: number;
  chapitreTitre: string;
  chapitreOrdre: number;
  nombreLecons: number;
  nombreGratuites: number;
  nombreAbonnes: number;
  dureeTotale: number;
  premiereLeconId: number | null;
  lecons: LeconCarte[];
};
