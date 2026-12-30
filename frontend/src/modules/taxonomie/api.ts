// Module taxonomie : appels à l'API.
import { api } from '@/src/socle/api/client';
import type { Cycle, DemandeCycle, DemandeSysteme, Systeme } from './types';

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
