// Écran 17 des maquettes : Profil, classe, progression, préférences
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { getProfil, updateProfil } from '../api';
import type { Profil } from '../types';
import './PageProfilEleve.css';

// Champs affichés par la maquette, à remplir par l'API (absents : « — » ou masqués)
type ProfilAffiche = Profil & {
  classeNom?: string;
  systeme?: string;
  abonnement?: string;
  membreDepuis?: string;
  leconsVues?: number;
  visionnage?: string;
  joursDeSuite?: number;
};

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
  const [profil, setProfil] = useState<ProfilAffiche | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [onglet, setOnglet] = useState<(typeof ONGLETS)[number][0]>('infos');

  const charger = () =>
    getProfil()
      .then((p) => {
        setProfil(p);
        setErreur(null);
      })
      .catch(() => setErreur('Impossible de charger le profil.'))
      .finally(() => setChargement(false));

  useEffect(() => {
    charger();
  }, []);

  const enregistrer = async (e: FormEvent) => {
    e.preventDefault();
    if (!profil) return;
    setMessage(null);
    try {
      await updateProfil(profil);
      setErreur(null);
      setMessage('Profil enregistré.');
    } catch {
      setErreur('Erreur lors de l’enregistrement.');
    }
  };

  if (chargement) return <p>Chargement...</p>;
  if (!profil) return <p role="alert">{erreur ?? 'Aucun profil.'}</p>;

  const initiales = `${profil.prenom?.[0] ?? ''}${profil.nom?.[0] ?? ''}`.toUpperCase();
  const details = [profil.courriel, profil.classeNom, profil.systeme].filter(Boolean).join(' · ');
  const stats = [
    [profil.leconsVues, 'leçons vues'],
    [profil.visionnage, 'visionnage'],
    [profil.joursDeSuite, 'jours de suite'],
  ] as const;

  return (
    <div className="pp">
      <section className="card pp-entete">
        <div className="pp-avatar" aria-hidden="true">{initiales}</div>
        <div className="pp-identite">
          <h1>{profil.prenom} {profil.nom}</h1>
          <p>{details}</p>
          {profil.abonnement && <span className="pp-badge pp-badge-or">☆ {profil.abonnement}</span>}
          {profil.membreDepuis && <span className="pp-badge">Membre depuis {profil.membreDepuis}</span>}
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
      ) : (
        <div className="card pp-champs">
          <p>
            {onglet === 'classe' && `Classe : ${profil.classeNom ?? profil.classeId ?? 'Non définie'}`}
            {onglet === 'progression' && 'La progression sera affichée ici.'}
            {onglet === 'securite' && 'Changement de mot de passe à venir.'}
            {onglet === 'preferences' && 'Langue, thème et économie de données à venir.'}
          </p>
        </div>
      )}
    </div>
  );
}
