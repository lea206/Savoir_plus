// Module pilotage : appels à l'API (routes réservées aux administrateurs).
import { api } from '@/src/socle/api/client';
import type { Onglet, PageModerationDonnees, Periode, Regles, Statistiques, TableauAdmin } from './types';

export const lireTableauDeBord = (jours: Periode) => api.get<TableauAdmin>('/admin/tableau-de-bord', { jours });
export const lireStatistiques = (jours: Periode) => api.get<Statistiques>('/admin/statistiques', { jours });

export const listerCommentaires = (onglet: Onglet) =>
  api.get<PageModerationDonnees>('/admin/commentaires', { onglet });
export const deciderCommentaire = (id: number, action: 'GARDER' | 'MASQUER') =>
  api.patch<void>(`/admin/commentaires/${id}`, { action });
export const supprimerCommentaire = (id: number) => api.delete(`/admin/commentaires/${id}`);

export const lireRegles = () => api.get<Regles>('/admin/moderation/regles');
export const enregistrerRegles = (regles: Regles) => api.put<Regles>('/admin/moderation/regles', regles);
