// Écran 27 des maquettes : Cycles
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { ErreurApi } from '@/src/socle/api/client';
import { creerCycle, listerCycles, listerSystemes, modifierCycle, supprimerCycle } from '../api';
import Modale from '../composants/Modale';
import type { Cycle, DemandeCycle, Systeme } from '../types';

const VIDE: DemandeCycle = { nom: '', ordre: null, systemeId: null, actif: true };

export default function PageGestionCycles() {
  const [systemes, setSystemes] = useState<Systeme[]>([]);
  const [cycles, setCycles] = useState<Cycle[]>([]);
  const [filtre, setFiltre] = useState<number | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  // Formulaire : null = fermé ; id null = ajout, sinon modification.
  const [edition, setEdition] = useState<{ id: number | null; valeurs: DemandeCycle } | null>(null);
  const [aSupprimer, setASupprimer] = useState<Cycle | null>(null);
  const [erreurModale, setErreurModale] = useState<ErreurApi | null>(null);
  const [enCours, setEnCours] = useState(false);

  const charger = useCallback(async () => {
    try {
      const [tousLesSystemes, lesCycles] = await Promise.all([listerSystemes(), listerCycles(filtre)]);
      setSystemes(tousLesSystemes);
      setCycles(lesCycles);
      setErreur('');
    } catch (e) {
      setErreur((e as ErreurApi).message);
    } finally {
      setChargement(false);
    }
  }, [filtre]);

  useEffect(() => {
    charger();
  }, [charger]);

  const fermer = useCallback(() => {
    setEdition(null);
    setASupprimer(null);
    setErreurModale(null);
  }, []);

  // Envoie la demande ; en cas d'échec, la fenêtre reste ouverte avec le message.
  async function executer(action: () => Promise<unknown>) {
    setEnCours(true);
    setErreurModale(null);
    try {
      await action();
      fermer();
      await charger();
    } catch (e) {
      setErreurModale(e as ErreurApi);
    } finally {
      setEnCours(false);
    }
  }

  const changer = (changements: Partial<DemandeCycle>) =>
    setEdition((e) => e && { ...e, valeurs: { ...e.valeurs, ...changements } });

  const champs = erreurModale?.champs ?? {};

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Cycles</h1>
          <p className="desc">Chaque système éducatif contient ses cycles.</p>
        </div>
        <div className="actions">
          <button type="button" className="btn btn-primary" onClick={() => setEdition({ id: null, valeurs: { ...VIDE, systemeId: filtre } })}>
            <Plus size={18} aria-hidden="true" /> Ajouter un cycle
          </button>
        </div>
      </div>

      {erreur && <div className="alert alert-danger">{erreur}</div>}

      <div className="card">
        <div className="toolbar">
          <select
            className="select"
            aria-label="Filtrer par système"
            value={filtre ?? ''}
            onChange={(e) => setFiltre(e.target.value ? Number(e.target.value) : null)}
          >
            <option value="">Tous les systèmes</option>
            {systemes.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nom}
              </option>
            ))}
          </select>
        </div>
        {chargement ? (
          <div className="empty-state">
            <div className="spinner" aria-hidden="true" />
            <p>Chargement...</p>
          </div>
        ) : cycles.length === 0 ? (
          <div className="empty-state">
            <p>Aucun cycle à afficher.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Cycle</th>
                  <th>Système</th>
                  <th className="num">Ordre</th>
                  <th>Statut</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {cycles.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <strong>{c.nom}</strong>
                    </td>
                    <td>{c.systemeNom}</td>
                    <td className="num">{c.ordre}</td>
                    <td>
                      <span className={`badge badge-dot ${c.actif ? 'badge-success' : 'badge-neutral'}`}>
                        {c.actif ? 'Actif' : 'Inactif'}
                      </span>
                    </td>
                    <td>
                      <div className="actions">
                        <button
                          type="button"
                          className="btn-icon"
                          aria-label={`Modifier ${c.nom}`}
                          onClick={() => setEdition({ id: c.id, valeurs: c })}
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          type="button"
                          className="btn-icon"
                          style={{ color: 'var(--danger)' }}
                          aria-label={`Supprimer ${c.nom}`}
                          onClick={() => setASupprimer(c)}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {edition && (
        <Modale
          titre={edition.id === null ? 'Ajouter un cycle' : 'Modifier le cycle'}
          libelle="Enregistrer"
          enCours={enCours}
          onFermer={fermer}
          onValider={() =>
            executer(() =>
              edition.id === null ? creerCycle(edition.valeurs) : modifierCycle(edition.id, edition.valeurs),
            )
          }
        >
          {erreurModale && <div className="alert alert-danger">{erreurModale.message}</div>}
          <label className="field">
            <span>Nom</span>
            <input
              className={`input${champs.nom ? ' is-invalid' : ''}`}
              maxLength={100}
              value={edition.valeurs.nom}
              onChange={(e) => changer({ nom: e.target.value })}
            />
            {champs.nom && <span className="small">{champs.nom}</span>}
          </label>
          <label className="field">
            <span>Système éducatif</span>
            <select
              className="select"
              value={edition.valeurs.systemeId ?? ''}
              onChange={(e) => changer({ systemeId: e.target.value ? Number(e.target.value) : null })}
            >
              <option value="">Choisir...</option>
              {systemes.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nom}
                </option>
              ))}
            </select>
            {champs.systemeId && <span className="small">{champs.systemeId}</span>}
          </label>
          <label className="field">
            <span>Ordre</span>
            <input
              type="number"
              min={1}
              className={`input${champs.ordre ? ' is-invalid' : ''}`}
              value={edition.valeurs.ordre ?? ''}
              onChange={(e) => changer({ ordre: e.target.value ? Number(e.target.value) : null })}
            />
            {champs.ordre && <span className="small">{champs.ordre}</span>}
          </label>
          <label className="check">
            <input
              type="checkbox"
              checked={edition.valeurs.actif}
              onChange={(e) => changer({ actif: e.target.checked })}
            />
            Cycle actif
          </label>
        </Modale>
      )}

      {aSupprimer && (
        <Modale
          titre="Supprimer ce cycle ?"
          libelle="Supprimer"
          danger
          enCours={enCours}
          onFermer={fermer}
          onValider={() => executer(() => supprimerCycle(aSupprimer.id))}
        >
          {erreurModale && <div className="alert alert-danger">{erreurModale.message}</div>}
          <p>
            Le cycle <strong>« {aSupprimer.nom} »</strong> sera supprimé définitivement.
          </p>
        </Modale>
      )}
    </>
  );
}
