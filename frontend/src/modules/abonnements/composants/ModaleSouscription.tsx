// Modale de souscription : choix opérateur + numéro Mobile Money.
// Mobile : bottom sheet plein largeur. Desktop : dialog centré.
import { AlertCircle, Loader2, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { ErreurApi } from '@/src/socle/api/client';
import { souscrire } from '../api';
import type { FormuleDto, Operateur, SouscriptionReponse } from '../types';
import { formaterFcfa, LIBELLES_OPERATEUR } from '../utils';

type Props = {
  formule: FormuleDto;
  onFermer: () => void;
  /** Reçoit la réponse du backend + le contexte saisi (opérateur, numéro). */
  onSouscrit: (
    reponse: SouscriptionReponse,
    contexte: { operateur: Operateur; numeroMobileMoney: string },
  ) => void;
};

const OPERATEURS: Operateur[] = ['ORANGE_MONEY', 'MTN_MOMO'];

export default function ModaleSouscription({ formule, onFermer, onSouscrit }: Props) {
  const [operateur, setOperateur] = useState<Operateur>('ORANGE_MONEY');
  const [numero, setNumero] = useState('');
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);

  // Ferme avec Échap
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !envoi) onFermer();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [envoi, onFermer]);

  async function soumettre(e: FormEvent) {
    e.preventDefault();
    setErreur(null);
    setEnvoi(true);
    const numeroNettoye = numero.trim();
    try {
      const reponse = await souscrire({
        formuleId: formule.id,
        operateur,
        numeroMobileMoney: numeroNettoye,
      });
      onSouscrit(reponse, { operateur, numeroMobileMoney: numeroNettoye });
    } catch (err) {
      setErreur(err instanceof ErreurApi ? err.message : 'Une erreur est survenue.');
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titre-souscription"
      onClick={(e) => {
        if (e.target === e.currentTarget && !envoi) onFermer();
      }}
    >
      <form
        onSubmit={soumettre}
        className="w-full max-w-md rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl sm:p-6"
      >
        <header className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 id="titre-souscription" className="text-lg font-bold">
              Souscrire à {formule.nom}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {formaterFcfa(formule.prix)} · {formule.dureeMois} mois
            </p>
          </div>
          <button
            type="button"
            onClick={onFermer}
            disabled={envoi}
            className="btn-icon -mr-2 -mt-2 shrink-0"
            aria-label="Fermer"
          >
            <X size={20} />
          </button>
        </header>

        {erreur && (
          <div className="alert alert-danger mb-4 flex items-start gap-2" role="alert">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <span>{erreur}</span>
          </div>
        )}

        <div className="field">
          <label className="label">Opérateur Mobile Money</label>
          <div className="grid grid-cols-2 gap-2">
            {OPERATEURS.map((op) => (
              <button
                key={op}
                type="button"
                onClick={() => setOperateur(op)}
                className={`rounded-lg border px-3 py-3 text-sm font-medium transition ${
                  operateur === op
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                }`}
                aria-pressed={operateur === op}
              >
                {LIBELLES_OPERATEUR[op]}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <label className="label" htmlFor="numero-momo">
            Numéro Mobile Money
          </label>
          <input
            id="numero-momo"
            className="input"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="+237 6XX XXX XXX"
            required
            value={numero}
            onChange={(e) => setNumero(e.target.value)}
            disabled={envoi}
          />
          <p className="mt-1 text-xs text-slate-500">
            Aucune transaction réelle n'est effectuée — simulation (RG-15).
          </p>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onFermer}
            disabled={envoi}
            className="btn btn-block sm:w-auto"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={envoi}
            className="btn btn-primary btn-block sm:w-auto"
          >
            {envoi ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Traitement…
              </>
            ) : (
              <>Continuer vers le paiement</>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}