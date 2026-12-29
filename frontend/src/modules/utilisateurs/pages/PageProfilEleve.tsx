// Écran 17 des maquettes : Profil, classe, progression, préférences
import { useEffect, useState } from 'react';
import { getProfil, updateProfil } from '../api';
import type { Profil, Langue, Theme } from '../types';

export default function PageProfilEleve() {
  const [profil, setProfil] = useState<Profil | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [onglet, setOnglet] = useState<'infos' | 'classe' | 'progression' | 'securite'>('infos');

  useEffect(() => {
    getProfil()
      .then(setProfil)
      .catch(() => setErreur('Impossible de charger le profil.'))
      .finally(() => setChargement(false));
  }, []);

  const enregistrer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profil) return;
    try {
      await updateProfil(profil);
      setErreur(null);
      alert('Profil enregistré.');
    } catch {
      setErreur('Erreur lors de l’enregistrement.');
    }
  };

  const annuler = () => {
    getProfil()
      .then(setProfil)
      .catch(() => setErreur('Impossible de recharger le profil.'));
  };

  if (chargement) return <p>Chargement...</p>;
  if (erreur && !profil) return <p className="badge">{erreur}</p>;
  if (!profil) return <p>Aucun profil.</p>;

  return (
    <div>
      <h1>Mon profil</h1>
      {erreur && <p className="badge">{erreur}</p>}

      <div className="btn-group">
        {(['infos', 'classe', 'progression', 'securite'] as const).map((o) => (
          <button
            key={o}
            className={`btn ${onglet === o ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setOnglet(o)}
          >
            {o === 'infos' && 'Informations'}
            {o === 'classe' && 'Classe'}
            {o === 'progression' && 'Progression'}
            {o === 'securite' && 'Sécurité'}
          </button>
        ))}
      </div>

      {onglet === 'infos' && (
        <form onSubmit={enregistrer} className="card grid grid-2">
          <label>
            Nom
            <input
              className="input"
              required
              value={profil.nom}
              onChange={(e) => setProfil({ ...profil, nom: e.target.value })}
            />
          </label>
          <label>
            Prénom
            <input
              className="input"
              required
              value={profil.prenom}
              onChange={(e) => setProfil({ ...profil, prenom: e.target.value })}
            />
          </label>
          <label>
            Courriel
            <input
              className="input"
              type="email"
              required
              value={profil.courriel}
              onChange={(e) => setProfil({ ...profil, courriel: e.target.value })}
            />
          </label>
          <label>
            Téléphone
            <input
              className="input"
              value={profil.telephone ?? ''}
              onChange={(e) => setProfil({ ...profil, telephone: e.target.value })}
            />
          </label>
          <label>
            Date de naissance
            <input
              className="input"
              type="date"
              value={profil.dateNaissance ?? ''}
              onChange={(e) =>
                setProfil({ ...profil, dateNaissance: e.target.value || null })
              }
            />
          </label>
          <label>
            Ville
            <input
              className="input"
              value={profil.ville ?? ''}
              onChange={(e) => setProfil({ ...profil, ville: e.target.value })}
            />
          </label>
          <div className="grid grid-2">
            <button type="button" className="btn btn-secondary" onClick={annuler}>
              Annuler
            </button>
            <button type="submit" className="btn btn-primary">
              Enregistrer
            </button>
          </div>
        </form>
      )}

      {onglet === 'classe' && (
        <div className="card">
          <p>Classe : {profil.classeId ?? 'Non définie'}</p>
        </div>
      )}

      {onglet === 'progression' && (
        <div className="card">
          <p>La progression sera affichée ici.</p>
        </div>
      )}

      {onglet === 'securite' && (
        <div className="card">
          <p>Changement de mot de passe à venir.</p>
        </div>
      )}
    </div>
  );
}
