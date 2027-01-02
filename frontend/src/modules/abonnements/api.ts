// Module abonnements : appels à l'API via le client commun de src/socle/api/client.ts.
// Le jeton JWT est ajouté automatiquement par le client (Bearer <jeton>).
import { api } from '@/src/socle/api/client';
import type {
  AbonnementDto,
  FormuleDto,
  FormuleRequete,
  Page,
  PaiementDto,
  SouscriptionReponse,
  SouscriptionRequete,
  StatistiquesAdminDto,
  StatutAbonnement,
} from './types';

// ============================================================
// Élève : /api/abonnements/*
// ============================================================

export const listerFormulesActives = () =>
  api.get<FormuleDto[]>('/abonnements/formules');

export const listerMesAbonnements = () =>
  api.get<AbonnementDto[]>('/abonnements/me');

export const souscrire = (requete: SouscriptionRequete) =>
  api.post<SouscriptionReponse>('/abonnements/souscrire', requete);

/**
 * Simule un paiement Mobile Money (RG-15).
 * `succes=true` → paiement REUSSI + abonnement ACTIF.
 * `succes=false` → paiement ECHOUE, abonnement reste EN_ATTENTE.
 * Le paramètre `succes` est un @RequestParam côté Spring, donc dans la query string.
 */
export const simulerPaiement = (reference: string, succes: boolean) =>
  api.post<PaiementDto>(
    `/abonnements/paiements/${encodeURIComponent(reference)}/simuler?succes=${succes}`,
  );

export const resilierAbonnement = (id: number) =>
  api.patch<AbonnementDto>(`/abonnements/${id}/resilier`);

export const changerRenouvellementAuto = (id: number, actif: boolean) =>
  api.patch<AbonnementDto>(`/abonnements/${id}/renouvellement-auto`, { actif });

// ============================================================
// Admin : /api/admin/abonnements/*
// ============================================================

export const listerAbonnementsAdmin = (
  params: {
    statut?: StatutAbonnement;
    formuleId?: number;
    utilisateurId?: number;
    page?: number;
    size?: number;
    sort?: string;
  } = {},
) =>
  api.get<Page<AbonnementDto>>('/admin/abonnements', {
    ...params,
    // Tri par défaut : plus récents d'abord
    sort: params.sort ?? 'dateDebut,desc',
  });

export const statistiquesAdmin = () =>
  api.get<StatistiquesAdminDto>('/admin/abonnements/statistiques');

export const listerToutesFormules = () =>
  api.get<FormuleDto[]>('/admin/abonnements/formules');

export const creerFormule = (requete: FormuleRequete) =>
  api.post<FormuleDto>('/admin/abonnements/formules', requete);

export const modifierFormule = (id: number, requete: FormuleRequete) =>
  api.put<FormuleDto>(`/admin/abonnements/formules/${id}`, requete);

export const basculerFormule = (id: number, active: boolean) =>
  api.patch<FormuleDto>(`/admin/abonnements/formules/${id}/active`, { active });

export const listerPaiementsAbonnement = (
  abonnementId: number,
  page = 0,
  size = 20,
) =>
  api.get<Page<PaiementDto>>('/admin/abonnements/paiements', {
    abonnementId,
    page,
    size,
  });

/** Déclenche l'expiration des abonnements échus (retourne le nombre mis à jour). */
export const declencherExpiration = () =>
  api.post<number>('/admin/abonnements/expiration');