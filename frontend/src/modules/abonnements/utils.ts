// Module abonnements : helpers de formatage et logique métier front.
import type { Operateur, StatutAbonnement, StatutPaiement } from './types';

// ---------- Formatage ----------

export function formaterFcfa(montant: number): string {
  return `${new Intl.NumberFormat('fr-FR').format(montant)} FCFA`;
}

/**
 * Formate une LocalDate ISO ("2026-12-01") en "01/12/2026" sans décalage
 * de fuseau horaire (contrairement à new Date + toLocaleDateString).
 */
export function formaterDate(iso: string): string {
  if (!iso) return '';
  const parties = iso.split('T')[0].split('-');
  if (parties.length !== 3) return iso;
  const [annee, mois, jour] = parties;
  return `${jour}/${mois}/${annee}`;
}

/** Formate un OffsetDateTime ISO en date + heure locale. */
export function formaterDateHeure(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// ---------- Libellés ----------

export const LIBELLES_STATUT_ABONNEMENT: Record<StatutAbonnement, string> = {
  EN_ATTENTE: 'En attente',
  ACTIF: 'Actif',
  RESILIE: 'Résilié',
  EXPIRE: 'Expiré',
};

export const LIBELLES_STATUT_PAIEMENT: Record<StatutPaiement, string> = {
  EN_ATTENTE: 'En attente',
  REUSSI: 'Réussi',
  ECHOUE: 'Échoué',
};

export const LIBELLES_OPERATEUR: Record<Operateur, string> = {
  ORANGE_MONEY: 'Orange Money',
  MTN_MOMO: 'MTN MoMo',
};

// ---------- Logique métier front (RG-14) ----------

/**
 * RG-14 : un abonnement donne accès tant qu'il est ACTIF ou RESILIE
 * (résilié reste valable jusqu'à dateFin) ET que dateFin >= aujourd'hui.
 */
export function abonnementDonneAcces(
  statut: StatutAbonnement,
  dateFinIso: string,
): boolean {
  if (statut !== 'ACTIF' && statut !== 'RESILIE') return false;
  const parties = dateFinIso.split('T')[0].split('-');
  if (parties.length !== 3) return false;
  const [annee, mois, jour] = parties.map(Number);
  const fin = new Date(annee, mois - 1, jour, 23, 59, 59, 999);
  return fin.getTime() >= Date.now();
}

/** Nombre de jours restants avant dateFin (0 si déjà expiré). */
export function joursRestants(dateFinIso: string): number {
  const parties = dateFinIso.split('T')[0].split('-');
  if (parties.length !== 3) return 0;
  const [annee, mois, jour] = parties.map(Number);
  const fin = new Date(annee, mois - 1, jour, 23, 59, 59, 999);
  const diff = fin.getTime() - Date.now();
  if (diff <= 0) return 0;
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}