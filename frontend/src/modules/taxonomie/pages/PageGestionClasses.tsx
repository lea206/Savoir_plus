// Écran 28 des maquettes : Classes
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { ErreurApi } from '@/src/socle/api/client';
import { creerClasse, listerClasses, listerCycles, listerSystemes, modifierClasse, supprimerClasse } from '../api';
import Modale from '../composants/Modale';
import type { Classe, Cycle, DemandeClasse, Systeme } from '../types';

const VIDE: DemandeClasse = { nom: '', serie: null, ordre: null, cycleId: null };

export default function PageGestionClasses() {
  const [classes, setClasses] = useState<Classe[]>([]);
  const [cycles, setCycles] = useState<Cycle[]>([]);
  const [systemes, setSystemes] = useState<Systeme[]>([]);
  const [filtre, setFiltre] = useState<number | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  // Formulaire : null = fermé ; id null = ajout, sinon modification.
  const [edition, setEdition] = useState<{ id: number | null; valeurs: DemandeClasse } | null>(null);
  const [aSupprimer, setASupprimer] = useState<Classe | null>(null);
  const [erreurModale, setErreurModale] = useState<ErreurApi | null>(null);
  const [enCours, setEnCours] = useState(false);

  const charger = useCallback(async () => {
    try {
      const [lesClasses, lesCycles, lesSystemes] = await Promise.all([listerClasses(), listerCycles(), listerSystemes()]);
      setClasses(lesClasses);
      setCycles(lesCycles);
      setSystemes(lesSystemes);
      setErreur('');
    } catch (e) {
      setErreur((e as ErreurApi).message);
    } finally {
      setChargement(false);
    }
  }, []);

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

  const changer = (changements: Partial<DemandeClasse>) =>
    setEdition((e) => e && { ...e, valeurs: { ...e.valeurs, ...changements } });

  const champs = erreurModale?.champs ?? {};
  const affichees = filtre === null ? classes : classes.filter((c) => c.systemeId === filtre);

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Classes</h1>
          <p className="desc">
            {classes.length} classes réparties dans {cycles.length} cycles.
          </p>
        </div>
        <div className="actions">
          <button type="button" className="btn btn-primary" onClick={() => setEdition({ id: null, valeurs: VIDE })}>
            <Plus size={18} aria-hidden="true" /> Ajouter une classe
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
        ) : affichees.length === 0 ? (
          <div className="empty-state">
            <p>Aucune classe à afficher.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Classe</th>
                  <th>Cycle</th>
                  <th className="hide-sm">Système</th>
                  <th>Série</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {affichees.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <strong>{c.nom}</strong>
                    </td>
                    <td>{c.cycleNom}</td>
                    <td className="hide-sm">{c.systemeNom}</td>
                    <td>{c.serie ?? '—'}</td>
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
          titre={edition.id === null ? 'Ajouter une classe' : 'Modifier la classe'}
          libelle="Enregistrer"
          enCours={enCours}
          onFermer={fermer}
          onValider={() =>
            executer(() =>
              edition.id === null ? creerClasse(edition.valeurs) : modifierClasse(edition.id, edition.valeurs),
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
            <span>Cycle</span>
            <select
              className="select"
              value={edition.valeurs.cycleId ?? ''}
              onChange={(e) => changer({ cycleId: e.target.value ? Number(e.target.value) : null })}
            >
              <option value="">Choisir...</option>
              {cycles.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.systemeNom} — {c.nom}
                </option>
              ))}
            </select>
            {champs.cycleId && <span className="small">{champs.cycleId}</span>}
          </label>
          <label className="field">
            <span>Série (facultative)</span>
            <input
              className="input"
              maxLength={50}
              value={edition.valeurs.serie ?? ''}
              onChange={(e) => changer({ serie: e.target.value })}
            />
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
        </Modale>
      )}

      {aSupprimer && (
        <Modale
          titre="Supprimer cette classe ?"
          libelle="Supprimer"
          danger
          enCours={enCours}
          onFermer={fermer}
          onValider={() => executer(() => supprimerClasse(aSupprimer.id))}
        >
          {erreurModale && <div className="alert alert-danger">{erreurModale.message}</div>}
          <p>
            La classe <strong>« {aSupprimer.nom} »</strong> sera supprimée définitivement.
          </p>
        </Modale>
      )}
    </>
  );
}
