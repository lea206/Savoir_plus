// Module accueil : types TypeScript des données échangées avec l'API.
import type { LeconResume } from '@/src/socle/composants/CarteLecon';

export type FormuleVitrine = {
  id: number;
  nom: string;
  /** Prix en FCFA. */
  prix: number;
  dureeMois: number;
  avantages: string[];
};

/** Contenu de la page d'accueil publique (GET /api/vitrine). */
export type Vitrine = {
  nombreLecons: number;
  nombreClasses: number;
  nombreSystemes: number;
  lecons: LeconResume[];
  formules: FormuleVitrine[];
};

export type MatiereSuivie = {
  id: number;
  nom: string;
  symbole: string;
  couleur: string;
  /** Leçons terminées par l'élève, sur le total des leçons publiées. */
  terminees: number;
  total: number;
};

/** Leçon commencée : position en secondes, progression de 0 à 100. */
export type LeconEnCours = { lecon: LeconResume; position: number; progression: number };

/** Tableau de bord de l'élève (GET /api/accueil). */
export type TableauDeBord = {
  classe: { id: number; nom: string; systeme: string };
  /** tempsVisionne est en secondes. */
  indicateurs: { leconsRegardees: number; tempsVisionne: number; plusTard: number; semaine: number; objectif: number };
  matieres: MatiereSuivie[];
  nouveautes: LeconResume[];
  enCours: LeconEnCours[];
};
