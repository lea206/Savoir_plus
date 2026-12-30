// Écran 26 des maquettes : Systèmes éducatifs
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { ErreurApi } from '@/src/socle/api/client';
import { creerSysteme, listerSystemes, modifierSysteme, supprimerSysteme } from '../api';
import Modale from '../composants/Modale';
import type { DemandeSysteme, Langue, Systeme } from '../types';

const VIDE: DemandeSysteme = { code: '', nom: '', langue: 'FRANCAIS', actif: true };

export default function PageGestionSystemes() {
  const [systemes, setSystemes] = useState<Systeme[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  // Formulaire : null = fermé ; id null = ajout, sinon modification.
  const [edition, setEdition] = useState<{ id: number | null; valeurs: DemandeSysteme } | null>(null);
  const [aSupprimer, setASupprimer] = useState<Systeme | null>(null);
  const [erreurModale, setErreurModale] = useState<ErreurApi | null>(null);
  const [enCours, setEnCours] = useState(false);

  const charger = useCallback(async () => {
    try {
      setSystemes(await listerSystemes());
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

  const changer = (changements: Partial<DemandeSysteme>) =>
    setEdition((e) => e && { ...e, valeurs: { ...e.valeurs, ...changements } });

  const champs = erreurModale?.champs ?? {};

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Systèmes éducatifs</h1>
          <p className="desc">Premier niveau de classement des contenus.</p>
        </div>
        <div className="actions">
          <button type="button" className="btn btn-primary" onClick={() => setEdition({ id: null, valeurs: VIDE })}>
            <Plus size={18} aria-hidden="true" /> Ajouter un système
          </button>
        </div>
      </div>

      {erreur && <div className="alert alert-danger">{erreur}</div>}

      <div className="card">
        {chargement ? (
          <div className="empty-state">
            <div className="spinner" aria-hidden="true" />
            <p>Chargement...</p>
          </div>
        ) : systemes.length === 0 ? (
          <div className="empty-state">
            <p>Aucun système éducatif à afficher.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Système</th>
                  <th>Statut</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {systemes.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <strong>{s.nom}</strong>
                      <div className="small muted">
                        Code : {s.code} · Langue : {s.langue === 'FRANCAIS' ? 'français' : 'anglais'}
                      </div>
                    </td>
                    <td>
                      <span className={`badge badge-dot ${s.actif ? 'badge-success' : 'badge-neutral'}`}>
                        {s.actif ? 'Actif' : 'Inactif'}
                      </span>
                    </td>
                    <td>
                      <div className="actions">
                        <button
                          type="button"
                          className="btn-icon"
                          aria-label={`Modifier ${s.nom}`}
                          onClick={() => setEdition({ id: s.id, valeurs: s })}
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          type="button"
                          className="btn-icon"
                          style={{ color: 'var(--danger)' }}
                          aria-label={`Supprimer ${s.nom}`}
                          onClick={() => setASupprimer(s)}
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
          titre={edition.id === null ? 'Ajouter un système' : 'Modifier le système'}
          libelle="Enregistrer"
          enCours={enCours}
          onFermer={fermer}
          onValider={() =>
            executer(() =>
              edition.id === null ? creerSysteme(edition.valeurs) : modifierSysteme(edition.id, edition.valeurs),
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
            <span>Code</span>
            <input
              className={`input${champs.code ? ' is-invalid' : ''}`}
              maxLength={10}
              value={edition.valeurs.code}
              onChange={(e) => changer({ code: e.target.value })}
            />
            {champs.code && <span className="small">{champs.code}</span>}
          </label>
          <label className="field">
            <span>Langue</span>
            <select
              className="select"
              value={edition.valeurs.langue}
              onChange={(e) => changer({ langue: e.target.value as Langue })}
            >
              <option value="FRANCAIS">Français</option>
              <option value="ANGLAIS">Anglais</option>
            </select>
          </label>
          <label className="check">
            <input
              type="checkbox"
              checked={edition.valeurs.actif}
              onChange={(e) => changer({ actif: e.target.checked })}
            />
            Système actif
          </label>
        </Modale>
      )}

      {aSupprimer && (
        <Modale
          titre="Supprimer ce système ?"
          libelle="Supprimer"
          danger
          enCours={enCours}
          onFermer={fermer}
          onValider={() => executer(() => supprimerSysteme(aSupprimer.id))}
        >
          {erreurModale && <div className="alert alert-danger">{erreurModale.message}</div>}
          <p>
            Le système <strong>« {aSupprimer.nom} »</strong> sera supprimé définitivement.
          </p>
        </Modale>
      )}
    </>
  );
}
