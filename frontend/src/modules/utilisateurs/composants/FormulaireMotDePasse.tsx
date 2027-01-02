// Changement de mot de passe : profil élève et profil administrateur.
import { useState, type FormEvent } from 'react';
import { changerMotDePasse } from '../api';

const CHAMPS = [
  ['ancien', 'Mot de passe actuel', 'current-password'],
  ['nouveau', 'Nouveau mot de passe', 'new-password'],
  ['confirmation', 'Confirmer le nouveau mot de passe', 'new-password'],
] as const;

const VIDE = { ancien: '', nouveau: '', confirmation: '' };

export default function FormulaireMotDePasse() {
  const [valeurs, setValeurs] = useState(VIDE);
  const [message, setMessage] = useState<{ texte: string; erreur: boolean } | null>(null);

  const envoyer = async (e: FormEvent) => {
    e.preventDefault();
    if (valeurs.nouveau !== valeurs.confirmation) {
      setMessage({ texte: 'Les deux mots de passe sont différents.', erreur: true });
      return;
    }
    try {
      await changerMotDePasse({ ancienMotDePasse: valeurs.ancien, nouveauMotDePasse: valeurs.nouveau });
      setValeurs(VIDE);
      setMessage({ texte: 'Mot de passe modifié.', erreur: false });
    } catch (err) {
      setMessage({ texte: err instanceof Error ? err.message : 'Modification impossible.', erreur: true });
    }
  };

  return (
    <form className="card card-body col gap-4" onSubmit={envoyer} style={{ maxWidth: 520 }}>
      {CHAMPS.map(([cle, libelle, remplissage]) => (
        <label className="field" key={cle}>
          <span className="label">{libelle}</span>
          <input
            className="input"
            type="password"
            required
            minLength={cle === 'ancien' ? undefined : 8}
            autoComplete={remplissage}
            value={valeurs[cle]}
            onChange={(e) => setValeurs({ ...valeurs, [cle]: e.target.value })}
          />
        </label>
      ))}
      <span className="hint">Au moins 8 caractères.</span>
      {message && <div className={`alert alert-${message.erreur ? 'danger' : 'success'}`} role="status">{message.texte}</div>}
      <button type="submit" className="btn btn-primary">Changer le mot de passe</button>
    </form>
  );
}
