// Fenêtre commune aux écrans de la taxonomie : formulaire ou confirmation.
import { X } from 'lucide-react';
import { useEffect, type FormEvent, type ReactNode } from 'react';

type Props = {
  titre: string;
  enCours: boolean;
  libelle: string;
  danger?: boolean;
  onFermer: () => void;
  onValider: () => void;
  children: ReactNode;
};

export default function Modale({ titre, enCours, libelle, danger, onFermer, onValider, children }: Props) {
  useEffect(() => {
    const surTouche = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFermer();
    };
    window.addEventListener('keydown', surTouche);
    return () => window.removeEventListener('keydown', surTouche);
  }, [onFermer]);

  const envoyer = (e: FormEvent) => {
    e.preventDefault();
    onValider();
  };

  return (
    <div className="modal open" role="dialog" aria-modal="true" aria-label={titre}>
      <form className="modal-dialog" onSubmit={envoyer} noValidate>
        <div className="modal-header">
          <h3>{titre}</h3>
          <button type="button" className="btn-icon" aria-label="Fermer" onClick={onFermer}>
            <X size={18} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onFermer}>
            Annuler
          </button>
          <button type="submit" className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} disabled={enCours}>
            {enCours ? 'Patiente...' : libelle}
          </button>
        </div>
      </form>
    </div>
  );
}
