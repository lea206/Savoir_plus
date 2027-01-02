// Module taxonomie : appels à l'API.
import { api } from '@/src/socle/api/client';
import type { Chapitre, DemandeChapitre, DemandeMatiere, Matiere, Classe, DemandeClasse, Cycle, DemandeCycle, DemandeSysteme, Systeme } from './types';

const SYSTEMES = '/admin/taxonomie/systemes';

export const listerSystemes = () => api.get<Systeme[]>(SYSTEMES);
export const creerSysteme = (demande: DemandeSysteme) => api.post<Systeme>(SYSTEMES, demande);
export const modifierSysteme = (id: number, demande: DemandeSysteme) =>
  api.put<Systeme>(`${SYSTEMES}/${id}`, demande);
export const supprimerSysteme = (id: number) => api.delete(`${SYSTEMES}/${id}`);

const CYCLES = '/admin/taxonomie/cycles';

export const listerCycles = (systemeId?: number | null) => api.get<Cycle[]>(CYCLES, { systemeId });
export const creerCycle = (demande: DemandeCycle) => api.post<Cycle>(CYCLES, demande);
export const modifierCycle = (id: number, demande: DemandeCycle) => api.put<Cycle>(`${CYCLES}/${id}`, demande);
export const supprimerCycle = (id: number) => api.delete(`${CYCLES}/${id}`);

const CLASSES = '/admin/taxonomie/classes';

export const listerClasses = () => api.get<Classe[]>(CLASSES);
export const creerClasse = (demande: DemandeClasse) => api.post<Classe>(CLASSES, demande);
export const modifierClasse = (id: number, demande: DemandeClasse) => api.put<Classe>(`${CLASSES}/${id}`, demande);
export const supprimerClasse = (id: number) => api.delete(`${CLASSES}/${id}`);

const MATIERES = '/admin/taxonomie/matieres';

export const listerMatieres = () => api.get<Matiere[]>(MATIERES);
export const creerMatiere = (demande: DemandeMatiere) => api.post<Matiere>(MATIERES, demande);
export const modifierMatiere = (id: number, demande: DemandeMatiere) => api.put<Matiere>(`${MATIERES}/${id}`, demande);
export const supprimerMatiere = (id: number) => api.delete(`${MATIERES}/${id}`);

const CHAPITRES = '/admin/taxonomie/chapitres';

export const listerChapitres = () => api.get<Chapitre[]>(CHAPITRES);
export const creerChapitre = (demande: DemandeChapitre) => api.post<Chapitre>(CHAPITRES, demande);
export const modifierChapitre = (id: number, demande: DemandeChapitre) =>
  api.put<Chapitre>(`${CHAPITRES}/${id}`, demande);
export const supprimerChapitre = (id: number) => api.delete(`${CHAPITRES}/${id}`);
