// Modale : historique des paiements d'un abonnement.
import { Loader2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ErreurApi } from '@/src/socle/api/client';
import { listerPaiementsAbonnement } from '../api';
import type { AbonnementDto, PaiementDto } from '../types';
import { formaterDateHeure, formaterFcfa, LIBELLES_OPERATEUR } from '../utils';
import { BadgeStatutPaiement } from './BadgesStatut';

type Props = {
  abonnement: AbonnementDto;
  onFermer: () => void;
};

export default function ModalePaiements({ abonnement, onFermer }: Props) {
  const [paiements, setPaiements] = useState<PaiementDto[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    listerPaiementsAbonnement(abonnement.id, 0, 20)
      .then((p) => setPaiements(p.content))
      .catch((e) => setErreur(e instanceof ErreurApi ? e.message : 'Erreur de chargement.'))
      .finally(() => setChargement(false));
  }, [abonnement.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onFermer();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onFermer]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titre-paiements"
      onClick={(e) => {
        if (e.target === e.currentTarget) onFermer();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl sm:p-6">
        <header className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 id="titre-paiements" className="text-lg font-bold">
              Paiements — abonnement #{abonnement.id}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {abonnement.formuleNom} · {formaterFcfa(abonnement.montant)}
            </p>
          </div>
          <button
            type="button"
            onClick={onFermer}
            className="btn-icon -mr-2 -mt-2 shrink-0"
            aria-label="Fermer"
          >
            <X size={20} />
          </button>
        </header>

        {chargement && (
          <div className="flex items-center justify-center p-8 text-slate-500">
            <Loader2 size={18} className="mr-2 animate-spin" /> Chargement…
          </div>
        )}

        {erreur && <div className="alert alert-danger">{erreur}</div>}

        {!chargement && !erreur && paiements.length === 0 && (
          <p className="p-4 text-center text-sm text-slate-500">Aucun paiement pour cet abonnement.</p>
        )}

        {!chargement && paiements.length > 0 && (
          <>
            {/* Desktop : tableau */}
            <div className="hidden overflow-x-auto md:block">
              <table className="table">
                <thead>
                  <tr>
                    <th>Référence</th>
                    <th>Montant</th>
                    <th>Opérateur</th>
                    <th>Numéro</th>
                    <th>Date</th>
                    <th>Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {paiements.map((p) => (
                    <tr key={p.id}>
                      <td className="font-mono text-xs">{p.reference}</td>
                      <td>{formaterFcfa(p.montant)}</td>
                      <td>{LIBELLES_OPERATEUR[p.operateur]}</td>
                      <td className="font-mono text-xs">{p.numeroMobileMoney}</td>
                      <td className="text-xs">{formaterDateHeure(p.datePaiement)}</td>
                      <td><BadgeStatutPaiement statut={p.statut} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile : cartes */}
            <ul className="space-y-3 md:hidden">
              {paiements.map((p) => (
                <li key={p.id} className="card p-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono text-xs break-all">{p.reference}</span>
                    <BadgeStatutPaiement statut={p.statut} />
                  </div>
                  <p className="mt-2 text-sm font-semibold">{formaterFcfa(p.montant)}</p>
                  <p className="text-xs text-slate-600">
                    {LIBELLES_OPERATEUR[p.operateur]} · {p.numeroMobileMoney}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{formaterDateHeure(p.datePaiement)}</p>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}