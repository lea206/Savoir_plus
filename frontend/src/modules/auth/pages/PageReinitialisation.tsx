// Écran 05 des maquettes : Réinitialisation du mot de passe
import { ShieldCheck } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ErreurApi } from '@/src/socle/api/client';
import { useLangue } from '@/src/socle/langue/langue';
import { reinitialiserMotDePasse } from '../api';
import CadreAuth from '../composants/CadreAuth';
import ChampMotDePasse from '../composants/ChampMotDePasse';

const textes = {
  fr: {
    citation: 'Ton compte, tes leçons, ta progression : tout est conservé.',
    titre: 'Nouveau mot de passe',
    sousTitre: 'Choisis un mot de passe que tu n’utilises pas ailleurs.',
    motDePasse: 'Nouveau mot de passe',
    indication: 'Au moins 8 caractères',
    confirmation: 'Confirmer le mot de passe',
    resaisir: 'Saisis-le à nouveau',
    differents: 'Les deux mots de passe ne correspondent pas.',
    bouton: 'Enregistrer le mot de passe',
    envoi: 'Enregistrement…',
    succes: 'Ton mot de passe a été modifié. Tu peux maintenant te connecter.',
    connexion: 'Se connecter',
    lienManquant: 'Ce lien est incomplet. Ouvre le lien reçu en entier, ou demandes-en un nouveau.',
    nouveauLien: 'Demander un nouveau lien',
    erreur: 'Impossible de joindre le serveur. Réessaie.',
  },
  en: {
    citation: 'Your account, your lessons, your progress: everything is kept.',
    titre: 'New password',
    sousTitre: 'Choose a password you don’t use anywhere else.',
    motDePasse: 'New password',
    indication: 'At least 8 characters',
    confirmation: 'Confirm your password',
    resaisir: 'Type it again',
    differents: 'The two passwords do not match.',
    bouton: 'Save password',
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
      <>
        <div className="alert alert-danger" role="alert">{t.lienManquant}</div>
        <Link className="btn btn-primary btn-block btn-lg" to="/mot-de-passe-oublie">{t.nouveauLien}</Link>
      </>
    );
  } else if (termine) {
    contenu = (
      <>
        <div className="alert alert-success" role="status">{t.succes}</div>
        <Link className="btn btn-primary btn-block btn-lg" to="/connexion">{t.connexion}</Link>
      </>
    );
  } else {
    contenu = (
      <>
        {erreur && (
          <div className="alert alert-danger" role="alert">
            <span>{erreur} <Link to="/mot-de-passe-oublie">{t.nouveauLien}</Link></span>
          </div>
        )}

        <ChampMotDePasse id="motDePasse" libelle={t.motDePasse} indication={t.indication} autoComplete="new-password"
          obligatoire jauge valeur={motDePasse} changer={setMotDePasse} erreur={champs.motDePasse} />

        <ChampMotDePasse id="confirmation" libelle={t.confirmation} indication={t.resaisir} autoComplete="new-password"
          obligatoire valeur={confirmation} changer={setConfirmation} erreur={champs.confirmation} />

        <button className="btn btn-primary btn-block btn-lg" type="submit" disabled={envoi}>
          {envoi ? t.envoi : t.bouton}
        </button>
      </>
    );
  }

  return (
    <CadreAuth citation={t.citation}>
      <form className="auth-form" onSubmit={soumettre}>
        <span className="modal-icon ic-blue" aria-hidden="true"><ShieldCheck size={22} /></span>
        <div>
          <h1>{t.titre}</h1>
          {jeton && !termine && <p className="muted mt-2">{t.sousTitre}</p>}
        </div>
        {contenu}
      </form>
    </CadreAuth>
  );
}
