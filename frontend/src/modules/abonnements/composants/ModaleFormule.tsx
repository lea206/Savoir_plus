// Modale de création / modification d'une formule (admin).
import { AlertCircle, Loader2, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { ErreurApi } from '@/src/socle/api/client';
import { creerFormule, modifierFormule } from '../api';
import type { FormuleDto } from '../types';

type Props = {
  formule?: FormuleDto | null;
  onFermer: () => void;
  onEnregistre: (formule: FormuleDto) => void;
};

export default function ModaleFormule({ formule, onFermer, onEnregistre }: Props) {
  const estModif = Boolean(formule);

  const [nom, setNom] = useState(formule?.nom ?? '');
  const [prix, setPrix] = useState(formule?.prix ?? 0);
  const [dureeMois, setDureeMois] = useState(formule?.dureeMois ?? 1);
  const [avantagesTexte, setAvantagesTexte] = useState((formule?.avantages ?? []).join('\n'));
  const [active, setActive] = useState(formule?.active ?? true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);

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
    const avantages = avantagesTexte
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    try {
      const requete = { nom: nom.trim(), prix, dureeMois, avantages, active };
      const resultat = estModif && formule
        ? await modifierFormule(formule.id, requete)
        : await creerFormule(requete);
      onEnregistre(resultat);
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
      aria-labelledby="titre-formule"
      onClick={(e) => {
        if (e.target === e.currentTarget && !envoi) onFermer();
      }}
    >
      <form
        onSubmit={soumettre}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl sm:p-6"
      >
        <header className="mb-4 flex items-start justify-between gap-3">
          <h2 id="titre-formule" className="text-lg font-bold">
            {estModif ? 'Modifier la formule' : 'Nouvelle formule'}
          </h2>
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
          <label className="label" htmlFor="f-nom">Nom</label>
          <input
            id="f-nom"
            className="input"
            required
            maxLength={100}
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            disabled={envoi}
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="field">
            <label className="label" htmlFor="f-prix">Prix (FCFA)</label>
            <input
              id="f-prix"
              className="input"
              type="number"
              inputMode="numeric"
              min={1}
              required
              value={prix || ''}
              onChange={(e) => setPrix(Number(e.target.value))}
              disabled={envoi}
            />
          </div>

          <div className="field">
            <label className="label" htmlFor="f-duree">Durée (mois)</label>
            <input
              id="f-duree"
              className="input"
              type="number"
              inputMode="numeric"
              min={1}
              required
              value={dureeMois || ''}
              onChange={(e) => setDureeMois(Number(e.target.value))}
              disabled={envoi}
            />
          </div>
        </div>

        <div className="field">
          <label className="label" htmlFor="f-avantages">
            Avantages <span className="text-xs text-slate-500">(un par ligne)</span>
          </label>
          <textarea
            id="f-avantages"
            className="input"
            rows={4}
            value={avantagesTexte}
            onChange={(e) => setAvantagesTexte(e.target.value)}
            disabled={envoi}
            placeholder="Accès illimité aux leçons&#10;Téléchargement des fiches PDF"
          />
        </div>

        <label className="mt-1 flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
            disabled={envoi}
          />
          Formule active (visible dans le catalogue élève)
        </label>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onFermer} disabled={envoi} className="btn btn-block sm:w-auto">
            Annuler
          </button>
          <button type="submit" disabled={envoi} className="btn btn-primary btn-block sm:w-auto">
            {envoi ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Enregistrement…
              </>
            ) : estModif ? 'Enregistrer' : 'Créer la formule'}
          </button>
        </div>
      </form>
    </div>
  );
}