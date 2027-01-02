// Écran 21 : hors connexion.
import { WifiOff } from 'lucide-react';
interface Props {
  onReessayer?: () => void;   // facultatif : fonction appelée au clic sur « Réessayer »
}

export default function EtatHorsConnexion({ onReessayer }: Props) {
  return (
    <div className="card empty-state" role="alert">
      <span className="art" aria-hidden="true"><WifiOff size={36} /></span>
      <h2>Vous êtes hors connexion</h2>
      <p>Vérifiez votre connexion Internet, puis réessayez.</p>
      {onReessayer && (
        <button type="button" className="btn btn-primary" onClick={onReessayer}>
          Réessayer
        </button>
      )}
    </div>
  );
}