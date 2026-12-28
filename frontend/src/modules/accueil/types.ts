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
