// Module taxonomie : appels à l'API.
import { api } from '@/src/socle/api/client';
import type { DemandeSysteme, Systeme } from './types';

const SYSTEMES = '/admin/taxonomie/systemes';

export const listerSystemes = () => api.get<Systeme[]>(SYSTEMES);
export const creerSysteme = (demande: DemandeSysteme) => api.post<Systeme>(SYSTEMES, demande);
export const modifierSysteme = (id: number, demande: DemandeSysteme) =>
  api.put<Systeme>(`${SYSTEMES}/${id}`, demande);
export const supprimerSysteme = (id: number) => api.delete(`${SYSTEMES}/${id}`);
