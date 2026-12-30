// Écran 02 des maquettes : Connexion
import { Lock, Mail } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ErreurApi } from '@/src/socle/api/client';
import { useLangue } from '@/src/socle/langue/langue';
import Logo from '@/src/socle/mise-en-page/Logo';
import { ouvrirSession } from '@/src/socle/session/session';
import { seConnecter } from '../api';

const textes = {
  fr: {
    citation: 'Apprends à ton rythme, où que tu sois au Cameroun.',
    titre: 'Connexion',
    sousTitre: 'Content de te revoir ! Connecte-toi pour reprendre tes leçons.',
    courriel: 'Adresse e-mail',
    motDePasse: 'Mot de passe',
    oubli: 'Mot de passe oublié ?',
    bouton: 'Se connecter',
    envoi: 'Connexion…',
    pasDeCompte: 'Pas encore de compte ?',
    inscription: 'Créer un compte',
    erreur: 'Impossible de joindre le serveur. Réessaie.',
  },
  en: {
    citation: 'Learn at your own pace, wherever you are in Cameroon.',
    titre: 'Sign in',
    sousTitre: 'Welcome back! Sign in to continue your lessons.',
    courriel: 'Email address',
    motDePasse: 'Password',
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
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);

  async function soumettre(evenement: FormEvent) {
    evenement.preventDefault();
    setErreur(null);
    setEnvoi(true);
    try {
      const session = await seConnecter({ courriel, motDePasse });
      ouvrirSession(session);
      const accueil = session.utilisateur.role === 'ADMIN' ? '/admin' : '/eleve';
      naviguer(state?.retour ?? accueil, { replace: true });
    } catch (e) {
      setErreur(e instanceof ErreurApi ? e.message : t.erreur);
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <div className="auth">
      <aside className="auth-visual">
        <div className="bg" style={{ backgroundImage: "url('/images/bg-classe.jpg')" }} />
        <div className="overlay" />
        <Logo vers="/" clair />
        <blockquote>{t.citation}</blockquote>
      </aside>

      <main className="auth-panel">
        <form className="auth-form" onSubmit={soumettre}>
          <div>
            <h1>{t.titre}</h1>
            <p className="muted">{t.sousTitre}</p>
          </div>

          {erreur && <div className="alert alert-danger" role="alert">{erreur}</div>}

          <div className="field">
            <label className="label" htmlFor="courriel">{t.courriel}</label>
            <div className="input-icon">
              <Mail size={18} aria-hidden="true" />
              <input id="courriel" className="input" type="email" autoComplete="email" required
                value={courriel} onChange={(e) => setCourriel(e.target.value)} />
            </div>
          </div>

          <div className="field">
            <label className="label" htmlFor="motDePasse">{t.motDePasse}</label>
            <div className="input-icon">
              <Lock size={18} aria-hidden="true" />
              <input id="motDePasse" className="input" type="password" autoComplete="current-password" required
                value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} />
            </div>
            <Link className="small" to="/mot-de-passe-oublie">{t.oubli}</Link>
          </div>

          <button className="btn btn-primary btn-block btn-lg" type="submit" disabled={envoi}>
            {envoi ? t.envoi : t.bouton}
          </button>

          <p className="small muted">
            {t.pasDeCompte} <Link to="/inscription">{t.inscription}</Link>
          </p>
        </form>
      </main>
    </div>
  );
}
