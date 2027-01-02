// Écran 36 des maquettes : Profil administrateur et paramètres
import { ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { mettreAJourUtilisateur } from '@/src/socle/session/session';
import { getParametres, getProfil, updateParametres, updateProfil } from '../api';
import FormulaireMotDePasse from '../composants/FormulaireMotDePasse';
import type { ParametresPlateforme, Profil, Langue, Theme, QualiteVideo } from '../types';

export default function PageProfilAdmin() {
  const [profil, setProfil] = useState<Profil | null>(null);
  const [params, setParams] = useState<ParametresPlateforme | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [onglet, setOnglet] = useState<'profil' | 'securite' | 'parametres'>('profil');

  useEffect(() => {
    getProfil().then(setProfil).catch(() => setErreur('Impossible de charger le profil.'));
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
      setMessage('Paramètres enregistrés.');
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
    <div className="col gap-4">
      {profil && (
        <section className="card card-body flex gap-4 wrap" style={{ alignItems: 'center' }}>
          <span className="avatar avatar-xl" style={{ background: 'var(--navy)', color: '#fff' }} aria-hidden="true">
            {`${profil.prenom[0] ?? ''}${profil.nom[0] ?? ''}`.toUpperCase()}
          </span>
          <div className="col gap-2">
            <h1 style={{ fontSize: 26 }}>{profil.prenom} {profil.nom}</h1>
            <p className="small muted">{[profil.courriel, profil.fonction].filter(Boolean).join(' · ')}</p>
            <div><span className="badge badge-premium"><ShieldCheck size={12} aria-hidden="true" /> Administrateur</span></div>
          </div>
        </section>
      )}
      {erreur && <div className="alert alert-danger" role="alert">{erreur}</div>}
      {message && <div className="alert alert-success" role="status">{message}</div>}

      <div className="tabs" role="tablist">
        {(['profil', 'securite', 'parametres'] as const).map((o) => (
          <button
            key={o}
            type="button"
            role="tab"
            aria-selected={onglet === o}
            className={`tab${onglet === o ? ' active' : ''}`}
            onClick={() => { setOnglet(o); setMessage(null); }}
          >
            {o === 'profil' && 'Profil'}
            {o === 'securite' && 'Sécurité'}
            {o === 'parametres' && 'Paramètres de la plateforme'}
          </button>
        ))}
      </div>

      {onglet === 'parametres' && (
        <form onSubmit={enregistrer} className="card card-body grid grid-2">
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

      {onglet === 'profil' && profil && <IdentiteAdmin profil={profil} setProfil={setProfil} />}
      {onglet === 'securite' && <FormulaireMotDePasse />}
    </div>
  );
}
const IDENTITE = [
  ['nom', 'Nom', 'text', true],
  ['prenom', 'Prénom', 'text', true],
  ['courriel', 'Adresse électronique', 'email', true],
  ['telephone', 'Téléphone', 'tel', false],
  ['fonction', 'Fonction', 'text', false],
] as const;

function IdentiteAdmin({ profil: initial, setProfil: publier }: { profil: Profil; setProfil: (p: Profil) => void }) {
  const [profil, setProfil] = useState(initial);
  const [message, setMessage] = useState<{ texte: string; erreur: boolean } | null>(null);

  const enregistrer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profil) return;
    try {
      const enregistre = await updateProfil(profil);
      const { nom, prenom, courriel } = enregistre;
      publier(enregistre);
      mettreAJourUtilisateur({ nom, prenom, courriel });
      setMessage({ texte: 'Profil enregistré.', erreur: false });
    } catch (err) {
      setMessage({ texte: err instanceof Error ? err.message : 'Enregistrement impossible.', erreur: true });
    }
  };

  return (
    <form className="card card-body col gap-4" onSubmit={enregistrer}>
      {message && <div className={`alert alert-${message.erreur ? 'danger' : 'success'}`} role="status">{message.texte}</div>}
      {profil && (
        <>
          <div className="form-grid">
            {IDENTITE.map(([cle, libelle, type, requis]) => (
              <label className={`field${cle === 'fonction' ? ' full' : ''}`} key={cle}>
                <span className="label">{libelle}</span>
                <input className="input" type={type} required={requis} value={profil[cle] ?? ''} onChange={(e) => setProfil({ ...profil, [cle]: e.target.value })} />
              </label>
            ))}
          </div>
          <div style={{ textAlign: 'right' }}><button type="submit" className="btn btn-primary">Enregistrer</button></div>
        </>
      )}
    </form>
  );
}
