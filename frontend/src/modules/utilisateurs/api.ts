// Module utilisateurs : appels à l'API.
// Utiliser le client commun de src/socle/api/client.ts.

import { api } from '@/src/socle/api/client';
import type { LeconVue } from '@/src/modules/recherche-liste/types';
import type {
  CommentaireUtilisateur,
  PaiementUtilisateur,
  Resume,
  Profil,
  ParametresPlateforme,
  UtilisateurListe,
  PageUtilisateurs,
} from './types';

// ==========================================
// 1. PROFIL (utilisateur connecté)
// ==========================================

export const getProfil = () => api.get<Profil>('/profil');

export const getResume = () => api.get<Resume>('/profil/resume');

export const updateProfil = (data: Partial<Profil>) =>
  api.put<Profil>('/profil', data);

export const changerMotDePasse = (data: {
  ancienMotDePasse: string;
  nouveauMotDePasse: string;
}) => api.put<void>('/profil/mot-de-passe', data);

// ==========================================
// 2. PARAMÈTRES DE LA PLATEFORME
// ==========================================

export const getParametres = () =>
  api.get<ParametresPlateforme>('/profil/parametres');

// Le PUT est déplacé côté admin (protégé par /api/admin/**)
export const updateParametres = (data: Partial<ParametresPlateforme>) =>
  api.put<ParametresPlateforme>('/admin/utilisateurs/parametres', data);

// ==========================================
// 3. GESTION DES UTILISATEURS (admin)
// ==========================================

export const listerUtilisateurs = (params?: Record<string, string | number>) =>
  api.get<PageUtilisateurs>('/admin/utilisateurs', params);

export const getUtilisateur = (id: number) =>
  api.get<Profil>(`/admin/utilisateurs/${id}`);

export const desactiverUtilisateur = (id: number) =>
  api.patch<void>(`/admin/utilisateurs/${id}/desactiver`);

export const reactiverUtilisateur = (id: number) =>
  api.patch<void>(`/admin/utilisateurs/${id}/reactiver`);

export const getResumeUtilisateur = (id: number) => api.get<Resume>(`/admin/utilisateurs/${id}/resume`);
export const getHistorique = (id: number) => api.get<LeconVue[]>(`/admin/utilisateurs/${id}/historique`);
export const getPaiements = (id: number) => api.get<PaiementUtilisateur[]>(`/admin/utilisateurs/${id}/paiements`);
export const getCommentaires = (id: number) => api.get<CommentaireUtilisateur[]>(`/admin/utilisateurs/${id}/commentaires`);
