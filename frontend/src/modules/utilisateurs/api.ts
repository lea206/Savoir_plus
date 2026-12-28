// Module utilisateurs : appels à l'API.
// Utiliser le client commun de src/socle/api/client.ts.

import { api } from '@/src/socle/api/client';
import type { Profil, ParametresPlateforme } from './types';

// ==========================================
// 1. PROFIL (utilisateur connecté)
// ==========================================

export const getProfil = () => api.get<Profil>('/profil');

export const updateProfil = (data: Partial<Profil>) =>
  api.put<Profil>('/profil', data);

export const changerMotDePasse = (data: {
  ancienMotDePasse: string;
  nouveauMotDePasse: string;
}) => api.put<void>('/profil/mot-de-passe', data);

// ==========================================
// 2. PARAMÈTRES DE LA PLATEFORME (admin)
// ==========================================

export const getParametres = () =>
  api.get<ParametresPlateforme>('/profil/parametres');

export const updateParametres = (data: Partial<ParametresPlateforme>) =>
  api.put<ParametresPlateforme>('/profil/parametres', data);

// ==========================================
// 3. GESTION DES UTILISATEURS (admin) - EN SUSPENS
// ==========================================
/*
export const listerUtilisateurs = (params?: Record<string, string | number>) =>
  api.get<any[]>('/admin/utilisateurs', params);

export const getUtilisateur = (id: number) =>
  api.get<any>(`/admin/utilisateurs/${id}`);

export const ajouterUtilisateur = (data: any) =>
  api.post<any>('/admin/utilisateurs', data);

export const modifierUtilisateur = (id: number, data: any) =>
  api.put<any>(`/admin/utilisateurs/${id}`, data);

export const desactiverUtilisateur = (id: number) =>
  api.patch<void>(`/admin/utilisateurs/${id}/desactiver`);

export const reactiverUtilisateur = (id: number) =>
  api.patch<void>(`/admin/utilisateurs/${id}/reactiver`);
*/