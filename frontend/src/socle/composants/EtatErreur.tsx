// Écran 21 : erreur du serveur.
import { TriangleAlert } from 'lucide-react';
interface Props {
  message?: string;
  onReessayer?: () => void;   // fonction à appeler si l'élève clique
}

export default function EtatErreur({
  message = 'Un problème est survenu. Veuillez réessayer.',
  onReessayer,
}: Props) {
  return (
    <div className="card empty-state" role="alert">
      <span className="art" aria-hidden="true"><TriangleAlert size={36} /></span>
      <p>{message}</p>
      {onReessayer && (
        <button type="button" className="btn btn-primary" onClick={onReessayer}>
          Réessayer
        </button>
      )}
    </div>
  );
}
