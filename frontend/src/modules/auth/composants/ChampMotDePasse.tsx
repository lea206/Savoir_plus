// Champ mot de passe : bouton pour l'afficher et, si jauge est vrai, indicateur de robustesse.
import { Eye, EyeOff, KeyRound } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useLangue } from '@/src/socle/langue/langue';

const textes = {
  fr: {
    afficher: 'Afficher le mot de passe',
    masquer: 'Masquer le mot de passe',
    aide: 'Au moins 8 caractères, avec majuscule, minuscule, chiffre et symbole',
    manque: 'Il manque : ',
    regles: ['8 caractères', 'majuscule et minuscule', 'un chiffre', 'un symbole'],
    solide: 'Mot de passe solide',
  },
  en: {
    afficher: 'Show password',
    masquer: 'Hide password',
    aide: 'At least 8 characters, with upper case, lower case, a digit and a symbol',
    manque: 'Missing: ',
    regles: ['8 characters', 'upper and lower case', 'a digit', 'a symbol'],
    solide: 'Strong password',
  },
};

// Mêmes règles que le serveur (InscriptionDemande et ReinitialisationDemande).
const verifier = (valeur: string) => [
  valeur.length >= 8,
  /[A-Z]/.test(valeur) && /[a-z]/.test(valeur),
  /\d/.test(valeur),
  /[^A-Za-z0-9]/.test(valeur),
];

type Props = {
  id: string;
  libelle: string;
  indication: string;
  valeur: string;
  changer: (valeur: string) => void;
  autoComplete: 'current-password' | 'new-password';
  obligatoire?: boolean;
  jauge?: boolean;
  erreur?: string;
  /** Lien affiché à droite du libellé. */
  lien?: ReactNode;
};

export default function ChampMotDePasse({
  id, libelle, indication, valeur, changer, autoComplete, obligatoire, jauge, erreur, lien,
}: Props) {
  const t = textes[useLangue()];
  const [visible, setVisible] = useState(false);
  const regles = verifier(valeur);
  const manquantes = t.regles.filter((_, i) => !regles[i]);

  let aide = t.aide;
  if (valeur) aide = manquantes.length > 0 ? t.manque + manquantes.join(', ') : t.solide;

  return (
    <div className="field">
      <div className="flex between items-center">
        <label className="label" htmlFor={id}>
          {libelle} {obligatoire && <span className="req" aria-hidden="true">*</span>}
        </label>
        {lien}
      </div>
      <div className="input-icon">
        <KeyRound size={18} aria-hidden="true" />
        <input id={id} className={erreur ? 'input is-invalid' : 'input'} style={{ paddingRight: 50 }}
          type={visible ? 'text' : 'password'} autoComplete={autoComplete} placeholder={indication} required
          aria-invalid={!!erreur} aria-describedby={jauge || erreur ? `${id}-aide` : undefined}
          value={valeur} onChange={(e) => changer(e.target.value)} />
        <button className="btn-icon toggle-pass" type="button" aria-label={visible ? t.masquer : t.afficher}
          onClick={() => setVisible(!visible)}>
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      {jauge && (
        <div className="strength" data-level={regles.filter(Boolean).length} aria-hidden="true"><i /><i /><i /><i /></div>
      )}
      {erreur
        ? <span id={`${id}-aide`} className="error-text">{erreur}</span>
        : jauge && <span id={`${id}-aide`} className="hint">{aide}</span>}
    </div>
  );
}
