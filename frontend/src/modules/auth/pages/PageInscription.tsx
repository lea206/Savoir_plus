// Écran 03 des maquettes : Inscription
import { Mail, Smartphone } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ErreurApi } from '@/src/socle/api/client';
import { useLangue } from '@/src/socle/langue/langue';
import { ouvrirSession } from '@/src/socle/session/session';
import { lireClasses, sInscrire } from '../api';
import CadreAuth from '../composants/CadreAuth';
import ChampMotDePasse from '../composants/ChampMotDePasse';
import Conditions, { type Document } from '../composants/Conditions';
import type { ClasseInscription } from '../types';

const textes = {
  fr: {
    citation: 'Rejoins les élèves qui révisent avec Savoir+.',
    titre: 'Créer mon compte',
    sousTitre: 'Choisis ta classe : tu verras d’abord ses leçons.',
    nom: 'Nom',
    prenom: 'Prénom',
    exemple: 'Ex. ',
    courriel: 'Adresse électronique',
    telephone: 'Téléphone',
    facultatif: '(facultatif, pour le paiement)',
    systeme: 'Système éducatif',
    cycle: 'Cycle',
    classe: 'Classe',
    choisir: 'Choisir…',
    motDePasse: 'Mot de passe',
    indication: 'Au moins 8 caractères',
    confirmation: 'Confirmer le mot de passe',
    resaisir: 'Saisis-le à nouveau',
    differents: 'Les deux mots de passe ne correspondent pas.',
    accepte: 'J’accepte les ',
    conditions: 'conditions d’utilisation',
    et: ' et la ',
    confidentialite: 'politique de confidentialité',
    bouton: 'Créer mon compte',
    envoi: 'Création…',
    dejaInscrit: 'Déjà inscrite ou inscrit ?',
    connexion: 'Se connecter',
    erreur: 'Impossible de joindre le serveur. Réessaie.',
    classesIndisponibles: 'La liste des classes n’a pas pu être chargée.',
    reessayer: 'Réessayer',
  },
  en: {
    citation: 'Join the students who revise with Savoir+.',
    titre: 'Create my account',
    sousTitre: 'Choose your class: you will see its lessons first.',
    nom: 'Last name',
    prenom: 'First name',
    exemple: 'E.g. ',
    courriel: 'Email address',
    telephone: 'Phone',
    facultatif: '(optional, for payment)',
    systeme: 'Education system',
    cycle: 'Cycle',
    classe: 'Class',
    choisir: 'Choose…',
    motDePasse: 'Password',
    indication: 'At least 8 characters',
    confirmation: 'Confirm your password',
    resaisir: 'Type it again',
    differents: 'The two passwords do not match.',
    accepte: 'I accept the ',
    conditions: 'terms of use',
    et: ' and the ',
    confidentialite: 'privacy policy',
    bouton: 'Create my account',
    envoi: 'Creating…',
    dejaInscrit: 'Already registered?',
    connexion: 'Sign in',
    erreur: 'Cannot reach the server. Try again.',
    classesIndisponibles: 'The list of classes could not be loaded.',
    reessayer: 'Try again',
  },
};

const vide = {
  nom: '', prenom: '', courriel: '', telephone: '', systemeId: '', cycleId: '', classeId: '', motDePasse: '', confirmation: '',
};
type NomChamp = keyof typeof vide;
type Choix = { id: number; nom: string };

/** Retire les doublons : plusieurs classes partagent le même cycle et le même système. */
const uniques = (choix: Choix[]) => [...new Map(choix.map((c) => [c.id, c])).values()];

export default function PageInscription() {
  const t = textes[useLangue()];
  const naviguer = useNavigate();

  const [formulaire, setFormulaire] = useState(vide);
  const [classes, setClasses] = useState<ClasseInscription[]>([]);
  const [classesEnErreur, setClassesEnErreur] = useState(false);
  const [accepte, setAccepte] = useState(false);
  const [document, setDocument] = useState<Document | null>(null);
  const [champs, setChamps] = useState<Record<string, string>>({});
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);

  function chargerClasses() {
    setClassesEnErreur(false);
    lireClasses().then(setClasses, () => setClassesEnErreur(true));
  }
  useEffect(chargerClasses, []);

  const systemes = uniques(classes.map((c) => ({ id: c.systemeId, nom: c.systeme })));
  const cyclesDe = (systemeId: string) =>
    uniques(classes.filter((c) => String(c.systemeId) === systemeId).map((c) => ({ id: c.cycleId, nom: c.cycle })));
  const classesDe = (cycleId: string) => classes.filter((c) => String(c.cycleId) === cycleId);
  // Un seul choix possible : il est sélectionné d'office.
  const seul = (choix: Choix[]) => (choix.length === 1 ? String(choix[0].id) : '');

  function modifier(nom: NomChamp, valeur: string) {
    const suivant = { ...formulaire, [nom]: valeur };
    if (nom === 'systemeId') suivant.cycleId = seul(cyclesDe(valeur));
    if (nom === 'systemeId' || nom === 'cycleId') suivant.classeId = seul(classesDe(suivant.cycleId));
    setFormulaire(suivant);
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
        telephone: formulaire.telephone.trim() || undefined,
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

  const etoile = <span className="req" aria-hidden="true">*</span>;
  const classeInput = (nom: NomChamp) => (champs[nom] ? 'input is-invalid' : 'input');
  const messageSous = (nom: NomChamp) =>
    champs[nom] && <span className="error-text">{champs[nom]}</span>;

  const identite = (nom: 'nom' | 'prenom', exemple: string, autoComplete: string) => (
    <div className="field">
      <label className="label" htmlFor={nom}>{t[nom]} {etoile}</label>
      <input id={nom} className={classeInput(nom)} autoComplete={autoComplete} placeholder={t.exemple + exemple} required
        maxLength={100} aria-invalid={!!champs[nom]}
        value={formulaire[nom]} onChange={(e) => modifier(nom, e.target.value)} />
      {messageSous(nom)}
    </div>
  );

  const liste = (nom: 'systemeId' | 'cycleId' | 'classeId', libelle: string, choix: Choix[]) => (
    <div className="field">
      <label className="label" htmlFor={nom}>{libelle} {etoile}</label>
      <select id={nom} className={`select ${classeInput(nom)}`} required disabled={choix.length === 0}
        aria-invalid={!!champs[nom]}
        value={formulaire[nom]} onChange={(e) => modifier(nom, e.target.value)}>
        <option value="" disabled>{t.choisir}</option>
        {choix.map(({ id, nom: texte }) => <option key={id} value={id}>{texte}</option>)}
      </select>
      {messageSous(nom)}
    </div>
  );

  const lien = (cible: Document) => (
    <button className="lien-texte" type="button" onClick={() => setDocument(cible)}>{t[cible]}</button>
  );

  return (
    <CadreAuth citation={t.citation}>
      <form className="auth-form auth-form-large" onSubmit={soumettre}>
        <div>
          <h1>{t.titre}</h1>
          <p className="muted mt-2">{t.sousTitre}</p>
        </div>

        {erreur && <div className="alert alert-danger" role="alert">{erreur}</div>}

        <div className="form-grid">
          {identite('nom', 'Mballa', 'family-name')}
          {identite('prenom', 'Aïcha', 'given-name')}
        </div>

        <div className="field">
          <label className="label" htmlFor="courriel">{t.courriel} {etoile}</label>
          <div className="input-icon">
            <Mail size={18} aria-hidden="true" />
            <input id="courriel" className={classeInput('courriel')} type="email" autoComplete="email"
              placeholder="nom@exemple.cm" required maxLength={180} aria-invalid={!!champs.courriel}
              value={formulaire.courriel} onChange={(e) => modifier('courriel', e.target.value)} />
          </div>
          {messageSous('courriel')}
        </div>

        <div className="field">
          <label className="label" htmlFor="telephone">
            {t.telephone} <span className="muted" style={{ fontWeight: 400 }}>{t.facultatif}</span>
          </label>
          <div className="input-icon">
            <Smartphone size={18} aria-hidden="true" />
            <input id="telephone" className={classeInput('telephone')} type="tel" autoComplete="tel"
              placeholder="6XX XX XX XX" aria-invalid={!!champs.telephone}
              value={formulaire.telephone} onChange={(e) => modifier('telephone', e.target.value)} />
          </div>
          {messageSous('telephone')}
        </div>

        {classesEnErreur && (
          <div className="alert alert-danger" role="alert">
            <span>{t.classesIndisponibles} <button className="lien-texte" type="button" onClick={chargerClasses}>{t.reessayer}</button></span>
          </div>
        )}
        <div className="form-grid">
          {liste('systemeId', t.systeme, systemes)}
          {liste('cycleId', t.cycle, cyclesDe(formulaire.systemeId))}
        </div>
        {liste('classeId', t.classe, classesDe(formulaire.cycleId))}

        <ChampMotDePasse id="motDePasse" libelle={t.motDePasse} indication={t.indication} autoComplete="new-password"
          obligatoire jauge valeur={formulaire.motDePasse} changer={(v) => modifier('motDePasse', v)} erreur={champs.motDePasse} />

        <ChampMotDePasse id="confirmation" libelle={t.confirmation} indication={t.resaisir} autoComplete="new-password"
          obligatoire valeur={formulaire.confirmation} changer={(v) => modifier('confirmation', v)} erreur={champs.confirmation} />

        <div className="check">
          <input id="accepte" type="checkbox" required checked={accepte} onChange={(e) => setAccepte(e.target.checked)}
            aria-label={t.accepte + t.conditions + t.et + t.confidentialite} />
          <span>
            <label htmlFor="accepte">{t.accepte}</label>{lien('conditions')}{t.et}{lien('confidentialite')}.
          </span>
        </div>

        <button className="btn btn-primary btn-block btn-lg" type="submit" disabled={envoi}>
          {envoi ? t.envoi : t.bouton}
        </button>

        <p className="small muted text-center">
          {t.dejaInscrit} <Link to="/connexion"><strong>{t.connexion}</strong></Link>
        </p>
      </form>
      {document && <Conditions document={document} fermer={() => setDocument(null)} />}
    </CadreAuth>
  );
}
