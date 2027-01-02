// Écran 21 : erreur du serveur.
interface Props {
  message?: string;
  onReessayer?: () => void;   // fonction à appeler si l'élève clique
}

export default function EtatErreur({
  message = 'Un problème est survenu. Veuillez réessayer.',
  onReessayer,
}: Props) {
  return (
    <div className="card" role="alert">
      <p>{message}</p>
      {onReessayer && (
        <button type="button" className="btn btn-primary" onClick={onReessayer}>
          Réessayer
        </button>
      )}
    </div>
  );
}
