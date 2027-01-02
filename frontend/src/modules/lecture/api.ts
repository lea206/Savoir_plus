// Module lecture (Mvesso-André) : appels à l'API.
import { api } from '@/src/socle/api/client';
import type { Commentaire, LeconDetails, Progression, ReponseJAime } from './types';

export const obtenirDetailsLecon = (leconId: number) => api.get<LeconDetails>(`/lecons/${leconId}`);

export const enregistrerProgression = (leconId: number, dernierePosition: number) =>
  api.put<Progression>(`/lecons/${leconId}/progression`, {
    dernierePosition: Math.max(0, Math.floor(dernierePosition)),
  });

export const aimerLecon = (leconId: number) => api.post<ReponseJAime>(`/lecons/${leconId}/jaime`);
export const retirerJAime = (leconId: number) => api.delete<ReponseJAime>(`/lecons/${leconId}/jaime`);

export const listerCommentaires = (leconId: number) => api.get<Commentaire[]>(`/lecons/${leconId}/commentaires`);
export const ajouterCommentaire = (leconId: number, texte: string) =>
  api.post<Commentaire>(`/lecons/${leconId}/commentaires`, { texte });
export const supprimerCommentaire = (leconId: number, commentaireId: number) =>
  api.delete(`/lecons/${leconId}/commentaires/${commentaireId}`);

export const signalerCommentaire = (commentaireId: number, motif: string) =>
  api.post<{ id: number; statut: string }>(`/commentaires/${commentaireId}/signalement`, { motif });
