// Écran 17 des maquettes : Profil, classe, progression, préférences
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { lireClasses } from '@/src/modules/auth/api';
import type { ClasseInscription } from '@/src/modules/auth/types';
import { formaterDate } from '@/src/modules/abonnements/utils';
import { duree } from '@/src/modules/pilotage/utils';
import { mettreAJourUtilisateur } from '@/src/socle/session/session';
import { changerTheme } from '@/src/socle/theme/theme';
import { changerLangue } from '@/src/socle/langue/langue';
import { getProfil, getResume, updateProfil } from '../api';
import FormulaireMotDePasse from '../composants/FormulaireMotDePasse';
import type { Profil, Resume } from '../types';
import './PageProfilEleve.css';

const ONGLETS = [
  ['infos', 'Informations'],
  ['classe', 'Classe'],
  ['progression', 'Progression'],
  ['securite', 'Sécurité'],
  ['preferences', 'Préférences'],
] as const;

const CHAMPS = [
  { cle: 'nom', libelle: 'Nom', type: 'text', requis: true },
  { cle: 'prenom', libelle: 'Prénom', type: 'text', requis: true },
  { cle: 'courriel', libelle: 'Adresse électronique', type: 'email', requis: true },
  { cle: 'telephone', libelle: 'Téléphone', type: 'tel', requis: false },
  { cle: 'dateDeNaissance', libelle: 'Date de naissance', type: 'date', requis: false },
  { cle: 'ville', libelle: 'Ville', type: 'text', requis: false },
] as const;

export default function PageProfilEleve() {
  const [profil, setProfil] = useState<Profil | null>(null);
  const [resume, setResume] = useState<Resume | null>(null);
  const [classes, setClasses] = useState<ClasseInscription[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [onglet, setOnglet] = useState<(typeof ONGLETS)[number][0]>('infos');

  const charger = () =>
    Promise.all([getProfil(), getResume()])
      .then(([p, r]) => {
        setProfil(p);
        setResume(r);
        setErreur(null);
      })
      .catch(() => setErreur('Impossible de charger le profil.'))
      .finally(() => setChargement(false));

  useEffect(() => {
    charger();
    lireClasses().then(setClasses).catch(() => {});
  }, []);

  const enregistrer = async (e: FormEvent) => {
    e.preventDefault();
    if (!profil) return;
    setMessage(null);
    try {
      const enregistre = await updateProfil(profil);
      setProfil(enregistre);
      setResume(await getResume());
      const classe = classes.find((c) => c.id === enregistre.classeId);
      mettreAJourUtilisateur({
        nom: enregistre.nom,
        prenom: enregistre.prenom,
        courriel: enregistre.courriel,
        ...(classe && { classe: { id: classe.id, nom: classe.nom } }),
      });
      if (onglet === 'preferences') {
        changerTheme(enregistre.theme === 'SOMBRE' ? 'dark' : 'light');
        changerLangue(enregistre.langue === 'ANGLAIS' ? 'en' : 'fr');
      }
      setErreur(null);
      setMessage('Profil enregistré.');
    } catch (err) {
      setErreur(err instanceof Error ? err.message : 'Erreur lors de l’enregistrement.');
    }
  };

  if (chargement) return <p>Chargement...</p>;
  if (!profil) return <p role="alert">{erreur ?? 'Aucun profil.'}</p>;

  const initiales = `${profil.prenom?.[0] ?? ''}${profil.nom?.[0] ?? ''}`.toUpperCase();
  const details = [profil.courriel, resume?.classe, resume?.systeme].filter(Boolean).join(' · ');
  const stats = [
    [resume?.leconsVues, 'leçons vues'],
    [resume && duree(resume.tempsVisionne), 'visionnage'],
    [resume?.leconsTerminees, 'terminées'],
  ] as const;

  return (
    <div className="pp">
      <section className="card pp-entete">
        <div className="pp-avatar" aria-hidden="true">{initiales}</div>
        <div className="pp-identite">
          <h1>{profil.prenom} {profil.nom}</h1>
          <p>{details}</p>
          {resume?.abonnement && <span className="pp-badge pp-badge-or">☆ {resume.abonnement}</span>}
          {profil.dateInscription && <span className="pp-badge">Membre depuis le {formaterDate(profil.dateInscription)}</span>}
        </div>
        <ul className="pp-stats">
          {stats.map(([valeur, libelle]) => (
            <li key={libelle}>
              <strong>{valeur ?? '—'}</strong>
              <span>{libelle}</span>
            </li>
          ))}
        </ul>
      </section>

      <nav className="pp-onglets">
        {ONGLETS.map(([cle, libelle]) => (
          <button
            key={cle}
            type="button"
            className={onglet === cle ? 'actif' : ''}
            aria-current={onglet === cle}
            onClick={() => setOnglet(cle)}
          >
            {libelle}
          </button>
        ))}
      </nav>

      {erreur && <p role="alert" className="pp-erreur">{erreur}</p>}
      {message && <p role="status">{message}</p>}

      {onglet === 'infos' ? (
        <form onSubmit={enregistrer} className="card pp-carte">
          <div className="pp-champs">
            {CHAMPS.map(({ cle, libelle, type, requis }) => (
              <label key={cle} className="pp-champ">
                <span>{libelle}</span>
                <input
                  className="input"
                  type={type}
                  required={requis}
                  value={profil[cle] ?? ''}
                  onChange={(e) =>
                    setProfil({
                      ...profil,
                      [cle]: cle === 'dateDeNaissance' ? e.target.value || null : e.target.value,
                    })
                  }
                />
              </label>
            ))}
          </div>
          <div className="pp-actions">
            <button type="button" className="pp-annuler" onClick={() => { setMessage(null); charger(); }}>
              Annuler
            </button>
            <button type="submit" className="btn btn-primary">Enregistrer</button>
          </div>
        </form>
      ) : onglet === 'securite' ? (
        <FormulaireMotDePasse />
      ) : onglet === 'progression' ? (
        <div className="card card-body col gap-3">
          <p>
            {resume?.leconsTerminees ?? 0} leçon(s) terminée(s) sur {resume?.leconsVues ?? 0} commencée(s).
          </p>
          <div className="progress">
            <span style={{ width: `${resume?.leconsVues ? (100 * resume.leconsTerminees) / resume.leconsVues : 0}%` }} />
          </div>
          <div className="flex gap-2 wrap">
            <Link className="btn btn-soft" to="/eleve/ma-liste">Mon historique</Link>
            {profil.classeId && <Link className="btn btn-soft" to={`/eleve/classes/${profil.classeId}/matieres`}>Progression par matière</Link>}
          </div>
        </div>
      ) : (
        <form onSubmit={enregistrer} className="card pp-carte">
          <div className="pp-champs">
            {onglet === 'classe' ? (
              <label className="pp-champ">
                <span>Ma classe</span>
                <select
                  className="select"
                  required
                  value={profil.classeId ?? ''}
                  onChange={(e) => setProfil({ ...profil, classeId: Number(e.target.value) })}
                >
                  {!profil.classeId && <option value="">Choisir…</option>}
                  {[...new Set(classes.map((c) => `${c.systeme} · ${c.cycle}`))].map((groupe) => (
                    <optgroup key={groupe} label={groupe}>
                      {classes.filter((c) => `${c.systeme} · ${c.cycle}` === groupe).map((c) => (
                        <option key={c.id} value={c.id}>{c.nom}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </label>
            ) : (
              <>
                <label className="pp-champ">
                  <span>Langue</span>
                  <select className="select" value={profil.langue} onChange={(e) => setProfil({ ...profil, langue: e.target.value as Profil['langue'] })}>
                    <option value="FRANCAIS">Français</option>
                    <option value="ANGLAIS">Anglais</option>
                  </select>
                </label>
                <label className="pp-champ">
                  <span>Thème</span>
                  <select className="select" value={profil.theme} onChange={(e) => setProfil({ ...profil, theme: e.target.value as Profil['theme'] })}>
                    <option value="CLAIR">Clair</option>
                    <option value="SOMBRE">Sombre</option>
                  </select>
                </label>
                <label className="pp-champ">
                  <span>Objectif : leçons par semaine</span>
                  <input
                    className="input"
                    type="number"
                    min={1}
                    max={50}
                    required
                    value={profil.objectifHebdomadaire || ''}
                    onChange={(e) => setProfil({ ...profil, objectifHebdomadaire: Number(e.target.value) })}
                  />
                </label>
              </>
            )}
          </div>
          <div className="pp-actions">
            <button type="submit" className="btn btn-primary">Enregistrer</button>
          </div>
        </form>
      )}
    </div>
  );
}
