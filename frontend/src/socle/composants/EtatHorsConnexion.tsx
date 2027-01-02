// Écran 21 : hors connexion.
interface Props {
  onReessayer?: () => void;   // facultatif : fonction appelée au clic sur « Réessayer »
}

export default function EtatHorsConnexion({ onReessayer }: Props) {
  return (
    <div className="card" role="alert">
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