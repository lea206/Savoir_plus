// Module catalogue : appels en lecture seule à l'API Spring Boot (/api/catalogue/**).
// Toutes ces routes GET sont publiques ; le client commun ajoute le jeton JWT si une
// session est ouverte, ce qui permet au serveur d'ajouter la progression et « Ma classe ».
import { api } from '@/src/socle/api/client';
import type {
  ChapitresReponse,
  ClassesSystemeReponse,
  ClasseInfo,
  CycleItem,
  ExplorationReponse,
  LeconsChapitreReponse,
  MatieresClasseReponse,
  SystemeItem,
} from './types';

export const lireExploration = () => api.get<ExplorationReponse>('/catalogue/exploration');

export const lireSystemes = () => api.get<SystemeItem[]>('/catalogue/systemes');

export const lireCyclesDuSysteme = (systemeId: number) =>
  api.get<CycleItem[]>(`/catalogue/systemes/${systemeId}/cycles`);

export const lireClassesDuSysteme = (systemeId: number) =>
  api.get<ClassesSystemeReponse>(`/catalogue/systemes/${systemeId}/classes`);

/**
 * Liste publique de toutes les classes actives, dans l'ordre du programme.
 * Sert aussi de source à l'inscription (module d'Abondo : chaque élément a { id, nom }).
 */
export const lireToutesLesClasses = () => api.get<ClasseInfo[]>('/catalogue/classes');

export const lireMatieresDeClasse = (classeId: number) =>
  api.get<MatieresClasseReponse>(`/catalogue/classes/${classeId}/matieres`);

export const lireChapitresDeMatiere = (matiereId: number, classeId?: number) =>
  api.get<ChapitresReponse>(`/catalogue/matieres/${matiereId}/chapitres`, { classe: classeId });

export const lireLeconsDuChapitre = (chapitreId: number) =>
  api.get<LeconsChapitreReponse>(`/catalogue/chapitres/${chapitreId}/lecons`);
