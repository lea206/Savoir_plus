// Écran 29 des maquettes : Matières
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { ErreurApi } from '@/src/socle/api/client';
import { creerMatiere, listerClasses, listerMatieres, modifierMatiere, supprimerMatiere } from '../api';
import Modale from '../composants/Modale';
import type { Classe, DemandeMatiere, Matiere } from '../types';

const VIDE: DemandeMatiere = { nom: '', symbole: '', couleur: '#2563EB', classeIds: [] };

const libelle = (c: Classe) => `${c.nom}${c.serie ? ` ${c.serie}` : ''}`;

export default function PageGestionMatieres() {
  const [classes, setClasses] = useState<Classe[]>([]);
  const [matieres, setMatieres] = useState<Matiere[]>([]);
  const [filtre, setFiltre] = useState<number | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  // Formulaire : null = fermé ; id null = ajout, sinon modification.
  const [edition, setEdition] = useState<{ id: number | null; valeurs: DemandeMatiere } | null>(null);
  const [aSupprimer, setASupprimer] = useState<Matiere | null>(null);
  const [erreurModale, setErreurModale] = useState<ErreurApi | null>(null);
  const [enCours, setEnCours] = useState(false);

  const charger = useCallback(async () => {
    try {
      const [lesClasses, lesMatieres] = await Promise.all([listerClasses(), listerMatieres()]);
      setClasses(lesClasses);
      setMatieres(lesMatieres);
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

  const changer = (changements: Partial<DemandeMatiere>) =>
    setEdition((e) => e && { ...e, valeurs: { ...e.valeurs, ...changements } });

  const champs = erreurModale?.champs ?? {};
  const affichees = filtre === null ? matieres : matieres.filter((m) => m.classeIds.includes(filtre));

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Matières</h1>
          <p className="desc">Les matières sont rattachées à une ou plusieurs classes.</p>
        </div>
        <div className="actions">
          <button type="button" className="btn btn-primary" onClick={() => setEdition({ id: null, valeurs: VIDE })}>
            <Plus size={18} aria-hidden="true" /> Ajouter une matière
          </button>
        </div>
      </div>

      {erreur && <div className="alert alert-danger">{erreur}</div>}

      <div className="card">
        <div className="toolbar">
          <select
            className="select"
            aria-label="Filtrer par classe"
            value={filtre ?? ''}
            onChange={(e) => setFiltre(e.target.value ? Number(e.target.value) : null)}
          >
            <option value="">Toutes les classes</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {libelle(c)} — {c.systemeNom}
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
            <p>Aucune matière à afficher.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Matière</th>
                  <th className="num">Classes</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {affichees.map((m) => (
                  <tr key={m.id}>
                    <td>
                      <span className="badge badge-neutral" style={{ color: m.couleur }}>
                        {m.symbole}
                      </span>{' '}
                      <strong>{m.nom}</strong>
                    </td>
                    <td className="num">{m.classeIds.length}</td>
                    <td>
                      <div className="actions">
                        <button
                          type="button"
                          className="btn-icon"
                          aria-label={`Modifier ${m.nom}`}
                          onClick={() => setEdition({ id: m.id, valeurs: m })}
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          type="button"
                          className="btn-icon"
                          style={{ color: 'var(--danger)' }}
                          aria-label={`Supprimer ${m.nom}`}
                          onClick={() => setASupprimer(m)}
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
          titre={edition.id === null ? 'Ajouter une matière' : 'Modifier la matière'}
          libelle="Enregistrer"
          enCours={enCours}
          onFermer={fermer}
          onValider={() =>
            executer(() =>
              edition.id === null ? creerMatiere(edition.valeurs) : modifierMatiere(edition.id, edition.valeurs),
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
            <span>Symbole</span>
            <input
              className={`input${champs.symbole ? ' is-invalid' : ''}`}
              maxLength={20}
              value={edition.valeurs.symbole}
              onChange={(e) => changer({ symbole: e.target.value })}
            />
            {champs.symbole && <span className="small">{champs.symbole}</span>}
          </label>
          <label className="field">
            <span>Couleur</span>
            <input type="color" value={edition.valeurs.couleur} onChange={(e) => changer({ couleur: e.target.value })} />
          </label>
          <fieldset className="field">
            <legend>Classes concernées</legend>
            {classes.map((c) => (
              <label key={c.id} className="check">
                <input
                  type="checkbox"
                  checked={edition.valeurs.classeIds.includes(c.id)}
                  onChange={(e) =>
                    changer({
                      classeIds: e.target.checked
                        ? [...edition.valeurs.classeIds, c.id]
                        : edition.valeurs.classeIds.filter((id) => id !== c.id),
                    })
                  }
                />
                {libelle(c)} — {c.systemeNom}
              </label>
            ))}
            {champs.classeIds && <span className="small">{champs.classeIds}</span>}
          </fieldset>
        </Modale>
      )}

      {aSupprimer && (
        <Modale
          titre="Supprimer cette matière ?"
          libelle="Supprimer"
          danger
          enCours={enCours}
          onFermer={fermer}
          onValider={() => executer(() => supprimerMatiere(aSupprimer.id))}
        >
          {erreurModale && <div className="alert alert-danger">{erreurModale.message}</div>}
          <p>
            La matière <strong>« {aSupprimer.nom} »</strong> sera supprimée définitivement.
          </p>
        </Modale>
      )}
    </>
  );
}
