// Badges colorés pour statuts abonnement et paiement.
import type { StatutAbonnement, StatutPaiement } from '../types';
import { LIBELLES_STATUT_ABONNEMENT, LIBELLES_STATUT_PAIEMENT } from '../utils';

const classesAbonnement: Record<StatutAbonnement, string> = {
  ACTIF: 'bg-emerald-100 text-emerald-800',
  EN_ATTENTE: 'bg-amber-100 text-amber-800',
  RESILIE: 'bg-slate-100 text-slate-700',
  EXPIRE: 'bg-rose-100 text-rose-800',
};

const classesPaiement: Record<StatutPaiement, string> = {
  REUSSI: 'bg-emerald-100 text-emerald-800',
  EN_ATTENTE: 'bg-amber-100 text-amber-800',
  ECHOUE: 'bg-rose-100 text-rose-800',
};

const base = 'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap';

export function BadgeStatutAbonnement({ statut }: { statut: StatutAbonnement }) {
  return <span className={`${base} ${classesAbonnement[statut]}`}>{LIBELLES_STATUT_ABONNEMENT[statut]}</span>;
}

export function BadgeStatutPaiement({ statut }: { statut: StatutPaiement }) {
  return <span className={`${base} ${classesPaiement[statut]}`}>{LIBELLES_STATUT_PAIEMENT[statut]}</span>;
}