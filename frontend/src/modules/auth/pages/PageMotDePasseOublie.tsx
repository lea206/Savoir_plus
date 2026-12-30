// Écran 04 des maquettes : Mot de passe oublié
import { ArrowLeft, Mail } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ErreurApi } from '@/src/socle/api/client';
import { useLangue } from '@/src/socle/langue/langue';
import Logo from '@/src/socle/mise-en-page/Logo';
import { motDePasseOublie } from '../api';

const textes = {
  fr: {
    citation: 'Pas de panique : on t’aide à retrouver l’accès à tes leçons.',
    titre: 'Mot de passe oublié',
    sousTitre: 'Saisis l’adresse e-mail de ton compte. Nous t’enverrons un lien pour choisir un nouveau mot de passe.',
    courriel: 'Adresse e-mail',
    bouton: 'Envoyer le lien',
    envoi: 'Envoi…',
    succes: 'Si un compte existe avec cette adresse, un lien de réinitialisation vient d’être envoyé. Il est valable 30 minutes.',
    retour: 'Retour à la connexion',
    erreur: 'Impossible de joindre le serveur. Réessaie.',
  },
  en: {
    citation: 'Don’t worry: we’ll help you get back to your lessons.',
    titre: 'Forgot your password',
    sousTitre: 'Enter your account’s email address. We’ll send you a link to choose a new password.',
    courriel: 'Email address',
    bouton: 'Send the link',
    envoi: 'Sending…',
    succes: 'If an account exists with this address, a reset link has just been sent. It is valid for 30 minutes.',
    retour: 'Back to sign in',
    erreur: 'Cannot reach the server. Try again.',
  },
};

export default function PageMotDePasseOublie() {
  const t = textes[useLangue()];

  const [courriel, setCourriel] = useState('');
  const [envoye, setEnvoye] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);

  async function soumettre(evenement: FormEvent) {
    evenement.preventDefault();
    setErreur(null);
    setEnvoi(true);
    try {
      await motDePasseOublie({ courriel });
      setEnvoye(true);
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

          {envoye ? (
            <div className="alert alert-success" role="status">{t.succes}</div>
          ) : (
            <>
              {erreur && <div className="alert alert-danger" role="alert">{erreur}</div>}

              <div className="field">
                <label className="label" htmlFor="courriel">{t.courriel}</label>
                <div className="input-icon">
                  <Mail size={18} aria-hidden="true" />
                  <input id="courriel" className="input" type="email" autoComplete="email" required
                    value={courriel} onChange={(e) => setCourriel(e.target.value)} />
                </div>
              </div>

              <button className="btn btn-primary btn-block btn-lg" type="submit" disabled={envoi}>
                {envoi ? t.envoi : t.bouton}
              </button>
            </>
          )}

          <Link className="small" to="/connexion">
            <ArrowLeft size={14} aria-hidden="true" /> {t.retour}
          </Link>
        </form>
      </main>
    </div>
  );
}