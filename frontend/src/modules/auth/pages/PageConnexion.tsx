// Écran 02 des maquettes : Connexion
import { Mail } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ErreurApi } from '@/src/socle/api/client';
import { useLangue } from '@/src/socle/langue/langue';
import { ouvrirSession } from '@/src/socle/session/session';
import { seConnecter } from '../api';
import CadreAuth from '../composants/CadreAuth';
import ChampMotDePasse from '../composants/ChampMotDePasse';

const textes = {
  fr: {
    citation: 'Les cours de ta classe en vidéo, partout, même avec une petite connexion.',
    titre: 'Bienvenue',
    sousTitre: 'Connecte-toi pour accéder à tes leçons.',
    courriel: 'Adresse électronique',
    motDePasse: 'Mot de passe',
    indication: 'Ton mot de passe',
    rester: 'Rester connecté sur cet appareil',
    oubli: 'Mot de passe oublié ?',
    bouton: 'Se connecter',
    envoi: 'Connexion…',
    pasDeCompte: 'Pas encore de compte ?',
    inscription: 'Créer un compte',
    erreur: 'Impossible de joindre le serveur. Réessaie.',
  },
  en: {
    citation: 'Your class lessons on video, anywhere, even on a slow connection.',
    titre: 'Welcome',
    sousTitre: 'Sign in to access your lessons.',
    courriel: 'Email address',
    motDePasse: 'Password',
    indication: 'Your password',
    rester: 'Stay signed in on this device',
    oubli: 'Forgot your password?',
    bouton: 'Sign in',
    envoi: 'Signing in…',
    pasDeCompte: 'No account yet?',
    inscription: 'Create an account',
    erreur: 'Cannot reach the server. Try again.',
  },
};

export default function PageConnexion() {
  const t = textes[useLangue()];
  const naviguer = useNavigate();
  const { state } = useLocation();

  const [courriel, setCourriel] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [rester, setRester] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);

  async function soumettre(evenement: FormEvent) {
    evenement.preventDefault();
    setErreur(null);
    setEnvoi(true);
    try {
      const session = await seConnecter({ courriel, motDePasse });
      ouvrirSession(session, rester);
      const accueil = session.utilisateur.role === 'ADMIN' ? '/admin' : '/eleve';
      naviguer(state?.retour ?? accueil, { replace: true });
    } catch (e) {
      setErreur(e instanceof ErreurApi ? e.message : t.erreur);
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <CadreAuth citation={t.citation}>
      <form className="auth-form" onSubmit={soumettre}>
        <div>
          <h1>{t.titre}</h1>
          <p className="muted mt-2">{t.sousTitre}</p>
        </div>

        {erreur && <div className="alert alert-danger" role="alert">{erreur}</div>}

        <div className="field">
          <label className="label" htmlFor="courriel">{t.courriel}</label>
          <div className="input-icon">
            <Mail size={18} aria-hidden="true" />
            <input id="courriel" className="input" type="email" autoComplete="email" placeholder="nom@exemple.cm" required
              value={courriel} onChange={(e) => setCourriel(e.target.value)} />
          </div>
        </div>

        <ChampMotDePasse id="motDePasse" libelle={t.motDePasse} indication={t.indication}
          autoComplete="current-password" valeur={motDePasse} changer={setMotDePasse}
          lien={<Link className="small" to="/mot-de-passe-oublie">{t.oubli}</Link>} />

        <label className="check">
          <input type="checkbox" checked={rester} onChange={(e) => setRester(e.target.checked)} />
          <span>{t.rester}</span>
        </label>

        <button className="btn btn-primary btn-block btn-lg" type="submit" disabled={envoi}>
          {envoi ? t.envoi : t.bouton}
        </button>

        <p className="small muted text-center">
          {t.pasDeCompte} <Link to="/inscription"><strong>{t.inscription}</strong></Link>
        </p>
      </form>
    </CadreAuth>
  );
}
