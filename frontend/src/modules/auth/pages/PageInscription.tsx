// Écran 03 des maquettes : Inscription
import { GraduationCap, Lock, Mail, User } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ErreurApi } from '@/src/socle/api/client';
import { useLangue } from '@/src/socle/langue/langue';
import Logo from '@/src/socle/mise-en-page/Logo';
import { ouvrirSession } from '@/src/socle/session/session';
import { sInscrire } from '../api';
import { classesProvisoires } from '../tempClasses';

const textes = {
  fr: {
    citation: 'Des leçons claires, pensées pour les élèves camerounais.',
    titre: 'Créer un compte',
    sousTitre: 'Inscris-toi gratuitement et commence à apprendre dès aujourd’hui.',
    nom: 'Nom',
    prenom: 'Prénom',
    courriel: 'Adresse e-mail',
    classe: 'Classe',
    choisirClasse: 'Choisis ta classe',
    motDePasse: 'Mot de passe',
    aideMotDePasse: 'Au moins 8 caractères, avec majuscule, minuscule, chiffre et caractère spécial.',
    confirmation: 'Confirme le mot de passe',
    differents: 'Les deux mots de passe ne correspondent pas.',
    bouton: 'Créer mon compte',
    envoi: 'Création…',
    dejaInscrit: 'Déjà inscrit ?',
    connexion: 'Se connecter',
    erreur: 'Impossible de joindre le serveur. Réessaie.',
  },
  en: {
    citation: 'Clear lessons, designed for Cameroonian students.',
    titre: 'Create an account',
    sousTitre: 'Sign up for free and start learning today.',
    nom: 'Last name',
    prenom: 'First name',
    courriel: 'Email address',
    classe: 'Class',
    choisirClasse: 'Choose your class',
    motDePasse: 'Password',
    aideMotDePasse: 'At least 8 characters, with upper case, lower case, a digit and a special character.',
    confirmation: 'Confirm your password',
    differents: 'The two passwords do not match.',
    bouton: 'Create my account',
    envoi: 'Creating…',
    dejaInscrit: 'Already registered?',
    connexion: 'Sign in',
    erreur: 'Cannot reach the server. Try again.',
  },
};

const vide = { nom: '', prenom: '', courriel: '', classeId: '', motDePasse: '', confirmation: '' };
type NomChamp = keyof typeof vide;

export default function PageInscription() {
  const t = textes[useLangue()];
  const naviguer = useNavigate();

  const [formulaire, setFormulaire] = useState(vide);
  const [champs, setChamps] = useState<Record<string, string>>({});
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);

  function modifier(nom: NomChamp, valeur: string) {
    setFormulaire({ ...formulaire, [nom]: valeur });
  }

  async function soumettre(evenement: FormEvent) {
    evenement.preventDefault();
    setErreur(null);
    setChamps({});

    if (formulaire.motDePasse !== formulaire.confirmation) {
      setChamps({ confirmation: t.differents });
      return;
    }

    setEnvoi(true);
    try {
      const session = await sInscrire({
        nom: formulaire.nom,
        prenom: formulaire.prenom,
        courriel: formulaire.courriel,
        motDePasse: formulaire.motDePasse,
        classeId: Number(formulaire.classeId),
      });
      ouvrirSession(session);
      naviguer('/eleve', { replace: true });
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

  const classeInput = (nom: NomChamp) => (champs[nom] ? 'input is-invalid' : 'input');
  const messageSous = (nom: NomChamp) =>
    champs[nom] && <span className="error-text">{champs[nom]}</span>;

  return (
    <div className="auth">
      <aside className="auth-visual">
        <div className="bg" style={{ backgroundImage: "url('/images/bg-bibliotheque.jpg')" }} />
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

          <div className="form-grid">
            <div className="field">
              <label className="label" htmlFor="nom">{t.nom}</label>
              <div className="input-icon">
                <User size={18} aria-hidden="true" />
                <input id="nom" className={classeInput('nom')} autoComplete="family-name" required
                  aria-invalid={!!champs.nom}
                  value={formulaire.nom} onChange={(e) => modifier('nom', e.target.value)} />
              </div>
              {messageSous('nom')}
            </div>

            <div className="field">
              <label className="label" htmlFor="prenom">{t.prenom}</label>
              <input id="prenom" className={classeInput('prenom')} autoComplete="given-name" required
                aria-invalid={!!champs.prenom}
                value={formulaire.prenom} onChange={(e) => modifier('prenom', e.target.value)} />
              {messageSous('prenom')}
            </div>
          </div>

          <div className="field">
            <label className="label" htmlFor="courriel">{t.courriel}</label>
            <div className="input-icon">
              <Mail size={18} aria-hidden="true" />
              <input id="courriel" className={classeInput('courriel')} type="email" autoComplete="email" required
                aria-invalid={!!champs.courriel}
                value={formulaire.courriel} onChange={(e) => modifier('courriel', e.target.value)} />
            </div>
            {messageSous('courriel')}
          </div>

          <div className="field">
            <label className="label" htmlFor="classeId">{t.classe}</label>
            <div className="input-icon">
              <GraduationCap size={18} aria-hidden="true" />
              <select id="classeId" className={`select ${classeInput('classeId')}`} required
                aria-invalid={!!champs.classeId}
                value={formulaire.classeId} onChange={(e) => modifier('classeId', e.target.value)}>
                <option value="" disabled>{t.choisirClasse}</option>
                {classesProvisoires.map((classe) => (
                  <option key={classe.id} value={classe.id}>{classe.nom}</option>
                ))}
              </select>
            </div>
            {messageSous('classeId')}
          </div>

          <div className="field">
            <label className="label" htmlFor="motDePasse">{t.motDePasse}</label>
            <div className="input-icon">
              <Lock size={18} aria-hidden="true" />
              <input id="motDePasse" className={classeInput('motDePasse')} type="password"
                autoComplete="new-password" required minLength={8}
                aria-invalid={!!champs.motDePasse}
                value={formulaire.motDePasse} onChange={(e) => modifier('motDePasse', e.target.value)} />
            </div>
            {messageSous('motDePasse') || <span className="hint">{t.aideMotDePasse}</span>}
          </div>

          <div className="field">
            <label className="label" htmlFor="confirmation">{t.confirmation}</label>
            <div className="input-icon">
              <Lock size={18} aria-hidden="true" />
              <input id="confirmation" className={classeInput('confirmation')} type="password"
                autoComplete="new-password" required
                aria-invalid={!!champs.confirmation}
                value={formulaire.confirmation} onChange={(e) => modifier('confirmation', e.target.value)} />
            </div>
            {messageSous('confirmation')}
          </div>

          <button className="btn btn-primary btn-block btn-lg" type="submit" disabled={envoi}>
            {envoi ? t.envoi : t.bouton}
          </button>

          <p className="small muted">
            {t.dejaInscrit} <Link to="/connexion">{t.connexion}</Link>
          </p>
        </form>
      </main>
    </div>
  );
}
