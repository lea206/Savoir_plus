// Écran 05 des maquettes : Réinitialisation du mot de passe
import { Lock } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ErreurApi } from '@/src/socle/api/client';
import { useLangue } from '@/src/socle/langue/langue';
import Logo from '@/src/socle/mise-en-page/Logo';
import { reinitialiserMotDePasse } from '../api';

const textes = {
  fr: {
    citation: 'Un nouveau départ, et tu reprends là où tu t’étais arrêté.',
    titre: 'Nouveau mot de passe',
    sousTitre: 'Choisis un nouveau mot de passe pour ton compte.',
    motDePasse: 'Nouveau mot de passe',
    aideMotDePasse: 'Au moins 8 caractères, avec majuscule, minuscule, chiffre et caractère spécial.',
    confirmation: 'Confirme le mot de passe',
    differents: 'Les deux mots de passe ne correspondent pas.',
    bouton: 'Enregistrer',
    envoi: 'Enregistrement…',
    succes: 'Ton mot de passe a été modifié. Tu peux maintenant te connecter.',
    connexion: 'Se connecter',
    lienManquant: 'Ce lien est incomplet. Ouvre le lien reçu en entier, ou demandes-en un nouveau.',
    nouveauLien: 'Demander un nouveau lien',
    erreur: 'Impossible de joindre le serveur. Réessaie.',
  },
  en: {
    citation: 'A fresh start, and you pick up right where you left off.',
    titre: 'New password',
    sousTitre: 'Choose a new password for your account.',
    motDePasse: 'New password',
    aideMotDePasse: 'At least 8 characters, with upper case, lower case, a digit and a special character.',
    confirmation: 'Confirm your password',
    differents: 'The two passwords do not match.',
    bouton: 'Save',
    envoi: 'Saving…',
    succes: 'Your password has been changed. You can now sign in.',
    connexion: 'Sign in',
    lienManquant: 'This link is incomplete. Open the full link you received, or ask for a new one.',
    nouveauLien: 'Ask for a new link',
    erreur: 'Cannot reach the server. Try again.',
  },
};

export default function PageReinitialisation() {
  const t = textes[useLangue()];
  const [parametres] = useSearchParams();
  const jeton = parametres.get('jeton') ?? '';

  const [motDePasse, setMotDePasse] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [champs, setChamps] = useState<Record<string, string>>({});
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const [termine, setTermine] = useState(false);

  async function soumettre(evenement: FormEvent) {
    evenement.preventDefault();
    setErreur(null);
    setChamps({});

    if (motDePasse !== confirmation) {
      setChamps({ confirmation: t.differents });
      return;
    }

    setEnvoi(true);
    try {
      await reinitialiserMotDePasse({ jeton, motDePasse });
      setTermine(true);
    } catch (e) {
      if (e instanceof ErreurApi) {
        setErreur(e.message);
        setChamps(e.champs);
      } else {
        setErreur(t.erreur);
      }
    } finally {
      setEnvoi(false);
    }
  }

  let contenu;
  if (!jeton) {
    contenu = (
      <div className="auth-form">
        <h1>{t.titre}</h1>
        <div className="alert alert-danger" role="alert">{t.lienManquant}</div>
        <Link className="btn btn-primary btn-block btn-lg" to="/mot-de-passe-oublie">{t.nouveauLien}</Link>
      </div>
    );
  } else if (termine) {
    contenu = (
      <div className="auth-form">
        <h1>{t.titre}</h1>
        <div className="alert alert-success" role="status">{t.succes}</div>
        <Link className="btn btn-primary btn-block btn-lg" to="/connexion">{t.connexion}</Link>
      </div>
    );
  } else {
    contenu = (
      <form className="auth-form" onSubmit={soumettre}>
        <div>
          <h1>{t.titre}</h1>
          <p className="muted">{t.sousTitre}</p>
        </div>

        {erreur && (
          <div className="alert alert-danger" role="alert">
            <span>{erreur} <Link to="/mot-de-passe-oublie">{t.nouveauLien}</Link></span>
          </div>
        )}

        <div className="field">
          <label className="label" htmlFor="motDePasse">{t.motDePasse}</label>
          <div className="input-icon">
            <Lock size={18} aria-hidden="true" />
            <input id="motDePasse" className={champs.motDePasse ? 'input is-invalid' : 'input'} type="password"
              autoComplete="new-password" required minLength={8} aria-invalid={!!champs.motDePasse}
              value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} />
          </div>
          {champs.motDePasse
            ? <span className="error-text">{champs.motDePasse}</span>
            : <span className="hint">{t.aideMotDePasse}</span>}
        </div>

        <div className="field">
          <label className="label" htmlFor="confirmation">{t.confirmation}</label>
          <div className="input-icon">
            <Lock size={18} aria-hidden="true" />
            <input id="confirmation" className={champs.confirmation ? 'input is-invalid' : 'input'} type="password"
              autoComplete="new-password" required aria-invalid={!!champs.confirmation}
              value={confirmation} onChange={(e) => setConfirmation(e.target.value)} />
          </div>
          {champs.confirmation && <span className="error-text">{champs.confirmation}</span>}
        </div>

        <button className="btn btn-primary btn-block btn-lg" type="submit" disabled={envoi}>
          {envoi ? t.envoi : t.bouton}
        </button>
      </form>
    );
  }

  return (
    <div className="auth">
      <aside className="auth-visual">
        <div className="bg" style={{ backgroundImage: "url('/images/bg-bibliotheque.jpg')" }} />
        <div className="overlay" />
        <Logo vers="/" clair />
        <blockquote>{t.citation}</blockquote>
      </aside>
      <main className="auth-panel">{contenu}</main>
    </div>
  );
}
