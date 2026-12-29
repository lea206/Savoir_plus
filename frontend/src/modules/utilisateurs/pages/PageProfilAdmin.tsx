// Écran 36 des maquettes : Profil administrateur et paramètres
import { useEffect, useState } from 'react';
import { getParametres, updateParametres } from '../api';
import type { ParametresPlateforme, Langue, Theme, QualiteVideo } from '../types';

export default function PageProfilAdmin() {
  const [params, setParams] = useState<ParametresPlateforme | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [onglet, setOnglet] = useState<'profil' | 'securite' | 'parametres'>('parametres');

  useEffect(() => {
    getParametres()
      .then(setParams)
      .catch(() => setErreur('Impossible de charger les paramètres.'));
  }, []);

  const enregistrer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!params) return;
    try {
      await updateParametres(params);
      setErreur(null);
      alert('Paramètres enregistrés.');
    } catch {
      setErreur('Erreur lors de l’enregistrement.');
    }
  };

  const annuler = () => {
    getParametres()
      .then(setParams)
      .catch(() => setErreur('Impossible de recharger les paramètres.'));
  };

  if (erreur && !params) return <p className="badge">{erreur}</p>;
  if (!params) return <p>Chargement...</p>;

  return (
    <div>
      <h1>Profil administrateur et paramètres</h1>
      {erreur && <p className="badge">{erreur}</p>}

      <div className="btn-group">
        {(['profil', 'securite', 'parametres'] as const).map((o) => (
          <button
            key={o}
            className={`btn ${onglet === o ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setOnglet(o)}
          >
            {o === 'profil' && 'Profil'}
            {o === 'securite' && 'Sécurité'}
            {o === 'parametres' && 'Paramètres de la plateforme'}
          </button>
        ))}
      </div>

      {onglet === 'parametres' && (
        <form onSubmit={enregistrer} className="card grid grid-2">
          <label>
            Langue par défaut
            <select
              className="input"
              value={params.langueDefaut}
              onChange={(e) =>
                setParams({ ...params, langueDefaut: e.target.value as Langue })
              }
            >
              <option value="FRANCAIS">Français</option>
              <option value="ANGLAIS">Anglais</option>
            </select>
          </label>

          <label>
            Thème par défaut
            <select
              className="input"
              value={params.themeDefaut}
              onChange={(e) =>
                setParams({ ...params, themeDefaut: e.target.value as Theme })
              }
            >
              <option value="CLAIR">Clair</option>
              <option value="SOMBRE">Sombre</option>
            </select>
          </label>

          <label>
            Qualité vidéo par défaut
            <select
              className="input"
              value={params.qualiteVideoDefaut}
              onChange={(e) =>
                setParams({
                  ...params,
                  qualiteVideoDefaut: e.target.value as QualiteVideo,
                })
              }
            >
              <option value="Q360P">360p</option>
              <option value="Q480P">480p</option>
              <option value="Q720P">720p</option>
            </select>
          </label>

          <label>
            Seuil de signalements
            <input
              className="input"
              type="number"
              min={1}
              value={params.seuilSignalements}
              onChange={(e) =>
                setParams({ ...params, seuilSignalements: Number(e.target.value) })
              }
            />
          </label>

          <label>
            <input
              type="checkbox"
              checked={params.inscriptionsOuvertes}
              onChange={(e) =>
                setParams({ ...params, inscriptionsOuvertes: e.target.checked })
              }
            />
            Inscriptions ouvertes
          </label>

          <label>
            <input
              type="checkbox"
              checked={params.bloquerLiensExternes}
              onChange={(e) =>
                setParams({ ...params, bloquerLiensExternes: e.target.checked })
              }
            />
            Bloquer les liens externes
          </label>

          <label>
            <input
              type="checkbox"
              checked={params.filtrerNumeros}
              onChange={(e) => setParams({ ...params, filtrerNumeros: e.target.checked })}
            />
            Filtrer les numéros
          </label>

          <label>
            <input
              type="checkbox"
              checked={params.validerAvantPublication}
              onChange={(e) =>
                setParams({ ...params, validerAvantPublication: e.target.checked })
              }
            />
            Valider avant publication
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

      {onglet === 'profil' && (
        <div className="card">
          <p>Informations de l’administrateur (dépend de l’entité Utilisateur d’Abondo).</p>
        </div>
      )}

      {onglet === 'securite' && (
        <div className="card">
          <p>Double authentification et mot de passe (à venir).</p>
        </div>
      )}
    </div>
  );
}