// Écran 30 des maquettes : Chapitres
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { ErreurApi } from '@/src/socle/api/client';
import {
  creerChapitre,
  listerChapitres,
  listerClasses,
  listerMatieres,
  modifierChapitre,
  supprimerChapitre,
} from '../api';
import Modale from '../composants/Modale';
import type { Chapitre, Classe, DemandeChapitre, Matiere, Statut } from '../types';

const VIDE: DemandeChapitre = { titre: '', ordre: null, statut: 'BROUILLON', classeId: null, matiereId: null };

const libelle = (c: Classe) => `${c.nom}${c.serie ? ` ${c.serie}` : ''}`;

export default function PageGestionChapitres() {
  const [classes, setClasses] = useState<Classe[]>([]);
  const [matieres, setMatieres] = useState<Matiere[]>([]);
  const [chapitres, setChapitres] = useState<Chapitre[]>([]);
  const [filtreMatiere, setFiltreMatiere] = useState<number | null>(null);
  const [filtre, setFiltre] = useState<number | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  // Formulaire : null = fermé ; id null = ajout, sinon modification.
  const [edition, setEdition] = useState<{ id: number | null; valeurs: DemandeChapitre } | null>(null);
  const [aSupprimer, setASupprimer] = useState<Chapitre | null>(null);
  const [erreurModale, setErreurModale] = useState<ErreurApi | null>(null);
  const [enCours, setEnCours] = useState(false);

  const charger = useCallback(async () => {
    try {
      const [lesClasses, lesMatieres, lesChapitres] = await Promise.all([
        listerClasses(),
        listerMatieres(),
        listerChapitres(),
      ]);
      setChapitres(lesChapitres);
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

  const changer = (changements: Partial<DemandeChapitre>) =>
    setEdition((e) => e && { ...e, valeurs: { ...e.valeurs, ...changements } });

  const champs = erreurModale?.champs ?? {};
  const affichees = chapitres.filter(
    (c) => (filtre === null || c.classeId === filtre) && (filtreMatiere === null || c.matiereId === filtreMatiere),
  );
  const nomClasse = (id: number) => {
    const classe = classes.find((c) => c.id === id);
    return classe ? libelle(classe) : '';
  };
  const nomMatiere = (id: number) => matieres.find((m) => m.id === id)?.nom ?? '';
  // Dans le formulaire, seules les matières enseignées dans la classe choisie sont proposées.
  const matieresDeLaClasse = matieres.filter(
    (m) => edition?.valeurs.classeId != null && m.classeIds.includes(edition.valeurs.classeId),
  );

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Chapitres</h1>
          <p className="desc">Chapitres d&apos;une matière dans une classe.</p>
        </div>
        <div className="actions">
          <button type="button" className="btn btn-primary" onClick={() => setEdition({ id: null, valeurs: { ...VIDE, classeId: filtre, matiereId: filtreMatiere } })}>
            <Plus size={18} aria-hidden="true" /> Ajouter un chapitre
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
          <select
            className="select"
            aria-label="Filtrer par matière"
            value={filtreMatiere ?? ''}
            onChange={(e) => setFiltreMatiere(e.target.value ? Number(e.target.value) : null)}
          >
            <option value="">Toutes les matières</option>
            {matieres.map((m) => (
              <option key={m.id} value={m.id}>
                {m.nom}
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
            <p>Aucun chapitre à afficher.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th className="num">N°</th>
                  <th>Chapitre</th>
                  <th className="hide-sm">Matière</th>
                  <th className="hide-sm">Classe</th>
                  <th>Statut</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {affichees.map((c) => (
                  <tr key={c.id}>
                    <td className="num">{c.ordre}</td>
                    <td>
                      <strong>{c.titre}</strong>
                    </td>
                    <td className="hide-sm">{nomMatiere(c.matiereId)}</td>
                    <td className="hide-sm">{nomClasse(c.classeId)}</td>
                    <td>
                      <span className={`badge badge-dot ${c.statut === 'PUBLIE' ? 'badge-success' : 'badge-neutral'}`}>
                        {c.statut === 'PUBLIE' ? 'Publié' : 'Brouillon'}
                      </span>
                    </td>
                    <td>
                      <div className="actions">
                        <button
                          type="button"
                          className="btn-icon"
                          aria-label={`Modifier ${c.titre}`}
                          onClick={() => setEdition({ id: c.id, valeurs: c })}
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          type="button"
                          className="btn-icon"
                          style={{ color: 'var(--danger)' }}
                          aria-label={`Supprimer ${c.titre}`}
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
          titre={edition.id === null ? 'Ajouter un chapitre' : 'Modifier le chapitre'}
          libelle="Enregistrer"
          enCours={enCours}
          onFermer={fermer}
          onValider={() =>
            executer(() =>
              edition.id === null ? creerChapitre(edition.valeurs) : modifierChapitre(edition.id, edition.valeurs),
            )
          }
        >
          {erreurModale && <div className="alert alert-danger">{erreurModale.message}</div>}
          <label className="field">
            <span>Titre</span>
            <input
              className={`input${champs.titre ? ' is-invalid' : ''}`}
              maxLength={200}
              value={edition.valeurs.titre}
              onChange={(e) => changer({ titre: e.target.value })}
            />
            {champs.titre && <span className="small">{champs.titre}</span>}
          </label>
          <label className="field">
            <span>Classe</span>
            <select
              className="select"
              value={edition.valeurs.classeId ?? ''}
              onChange={(e) => changer({ classeId: e.target.value ? Number(e.target.value) : null, matiereId: null })}
            >
              <option value="">Choisir...</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {libelle(c)} — {c.systemeNom}
                </option>
              ))}
            </select>
            {champs.classeId && <span className="small">{champs.classeId}</span>}
          </label>
          <label className="field">
            <span>Matière</span>
            <select
              className="select"
              value={edition.valeurs.matiereId ?? ''}
              onChange={(e) => changer({ matiereId: e.target.value ? Number(e.target.value) : null })}
            >
              <option value="">Choisir...</option>
              {matieresDeLaClasse.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nom}
                </option>
              ))}
            </select>
            {champs.matiereId && <span className="small">{champs.matiereId}</span>}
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
          <label className="field">
            <span>Statut</span>
            <select
              className="select"
              value={edition.valeurs.statut}
              onChange={(e) => changer({ statut: e.target.value as Statut })}
            >
              <option value="BROUILLON">Brouillon</option>
              <option value="PUBLIE">Publié</option>
            </select>
          </label>
        </Modale>
      )}

      {aSupprimer && (
        <Modale
          titre="Supprimer ce chapitre ?"
          libelle="Supprimer"
          danger
          enCours={enCours}
          onFermer={fermer}
          onValider={() => executer(() => supprimerChapitre(aSupprimer.id))}
        >
          {erreurModale && <div className="alert alert-danger">{erreurModale.message}</div>}
          <p>
            Le chapitre <strong>« {aSupprimer.titre} »</strong> sera supprimé définitivement.
          </p>
        </Modale>
      )}
    </>
  );
}
