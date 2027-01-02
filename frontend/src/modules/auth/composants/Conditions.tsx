// Fenêtre des conditions d'utilisation et de la politique de confidentialité (inscription).
import { X } from 'lucide-react';
import { useEffect } from 'react';
import { useLangue } from '@/src/socle/langue/langue';

export type Document = 'conditions' | 'confidentialite';

const textes = {
  fr: {
    fermer: 'Fermer',
    conditions: {
      titre: 'Conditions d’utilisation',
      texte: [
        'Savoir+ est un projet étudiant de Programmation Web (ENSP Yaoundé). Le site sert à suivre des leçons vidéo.',
        'Ton compte est personnel : garde ton mot de passe pour toi. Reste respectueux dans les commentaires, un administrateur peut les masquer.',
        'Les paiements sont simulés : aucun argent réel n’est prélevé.',
      ],
    },
    confidentialite: {
      titre: 'Politique de confidentialité',
      texte: [
        'Nous enregistrons ton nom, ton prénom, ton adresse électronique, ta classe et, si tu le donnes, ton numéro de téléphone.',
        'Nous gardons aussi ta progression, ta liste et tes commentaires pour te montrer ton tableau de bord.',
        'Ton mot de passe est chiffré de façon irréversible : personne ne peut le lire.',
      ],
    },
  },
  en: {
    fermer: 'Close',
    conditions: {
      titre: 'Terms of use',
      texte: [
        'Savoir+ is a student Web Programming project (ENSP Yaoundé). The site is used to follow video lessons.',
        'Your account is personal: keep your password to yourself. Be respectful in comments, an administrator can hide them.',
        'Payments are simulated: no real money is taken.',
      ],
    },
    confidentialite: {
      titre: 'Privacy policy',
      texte: [
        'We store your name, email address, class and, if you give it, your phone number.',
        'We also keep your progress, list and comments to show you your dashboard.',
        'Your password is irreversibly hashed: nobody can read it.',
      ],
    },
  },
};

export default function Conditions({ document: nom, fermer }: { document: Document; fermer: () => void }) {
  const t = textes[useLangue()];
  const { titre, texte } = t[nom];

  useEffect(() => {
    const echap = (e: KeyboardEvent) => e.key === 'Escape' && fermer();
    window.addEventListener('keydown', echap);
    return () => window.removeEventListener('keydown', echap);
  }, [fermer]);

  return (
    <div className="modal open" onClick={(e) => e.target === e.currentTarget && fermer()}>
      <div className="modal-dialog" role="dialog" aria-modal="true" aria-label={titre}>
        <div className="modal-header">
          <h3>{titre}</h3>
          <button className="btn-icon" type="button" aria-label={t.fermer} autoFocus onClick={fermer}><X size={20} /></button>
        </div>
        <div className="modal-body">{texte.map((phrase) => <p key={phrase}>{phrase}</p>)}</div>
      </div>
    </div>
  );
}
