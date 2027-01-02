// Affiché par le routeur quand une page plante.
import { useRouteError } from 'react-router-dom';
import EtatErreur from '../composants/EtatErreur';

export default function ErreurRoute() {
  const erreur = useRouteError();
  if (import.meta.env.DEV) console.error(erreur);

  return (
    <div className="container" style={{ padding: '48px 24px' }}>
      <EtatErreur onReessayer={() => window.location.reload()} />
    </div>
  );
}