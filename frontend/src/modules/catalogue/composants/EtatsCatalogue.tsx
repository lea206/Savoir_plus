// États d'attente, d'erreur et de liste vide propres au module catalogue.
// (Les composants EtatChargement/EtatErreur/EtatVide du socle sont encore des fichiers vides,
// réservés à Kotchap pour l'écran 21 : on ne les modifie pas.)
import { CloudOff, Inbox } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLangue } from '@/src/socle/langue/langue';
import { textesCatalogue } from '../textes';

export function ChargementCatalogue({ texte }: { texte?: string }) {
  const t = textesCatalogue[useLangue()];
  return (
    <>
      <p className="sr-only" role="status">{texte ?? t.chargement}</p>
      <div className="skeleton" style={{ height: 92 }} aria-hidden="true" />
      <div className="grid grid-2" aria-hidden="true">
        <div className="skeleton" style={{ height: 120 }} />
        <div className="skeleton" style={{ height: 120 }} />
      </div>
      <div className="grid grid-4" aria-hidden="true">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="skeleton" style={{ height: 220 }} />
        ))}
      </div>
    </>
  );
}

export function ErreurCatalogue({ message, surReessayer }: { message: string; surReessayer: () => void }) {
  const t = textesCatalogue[useLangue()];
  return (
    <div className="card empty-state" role="alert">
      <span className="art"><CloudOff size={38} aria-hidden="true" /></span>
      <h2>{t.erreurTitre}</h2>
      <p>{message}</p>
      <button className="btn btn-primary" type="button" onClick={surReessayer}>{t.reessayer}</button>
    </div>
  );
}

type PropsVide = {
  titre: string;
  texte?: string;
  actionTexte?: string;
  onAction?: () => void;
  versAction?: string;
};

export function VideCatalogue({ titre, texte, actionTexte, onAction, versAction }: PropsVide) {
  return (
    <div className="card empty-state">
      <span className="art"><Inbox size={38} aria-hidden="true" /></span>
      <h2>{titre}</h2>
      {texte && <p>{texte}</p>}
      {actionTexte && versAction && (
        <Link className="btn btn-primary" to={versAction}>{actionTexte}</Link>
      )}
      {actionTexte && onAction && !versAction && (
        <button className="btn btn-primary" type="button" onClick={onAction}>{actionTexte}</button>
      )}
    </div>
  );
}
