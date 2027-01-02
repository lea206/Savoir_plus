// Écran 21 : chargement (squelettes).
// Écran 21 : chargement (squelettes de cartes, ou écran complet avec le livre).
import type { CSSProperties } from 'react';
import '../styles/chargement-livre.css';

interface Props {
  nombre?: number;
  ecranComplet?: boolean;
}

export default function EtatChargement({ nombre = 3, ecranComplet = false }: Props) {
  if (ecranComplet) return <ChargementLivre />;

  return (
    <div role="status" aria-live="polite" className="grid gap-3">
      {Array.from({ length: nombre }, (_, i) => (
        <div key={i} className="card">
          <div className="card-body">
            <div className="skeleton" style={{ height: 112 }} />
            <div className="skeleton" style={{ height: 12, width: '33%', marginTop: 12 }} />
            <div className="skeleton" style={{ height: 16, width: '75%', marginTop: 8 }} />
            <div className="skeleton" style={{ height: 12, width: '50%', marginTop: 8 }} />
          </div>
        </div>
      ))}
      <span className="sr-only">Chargement…</span>
    </div>
  );
}

function ChargementLivre() {
  return (
    <div role="status" aria-live="polite" className="chargement-ecran">
      <img src="/icones/logo-savoirplus.svg" alt="" width={64} height={64} />

      <div className="chargement-scene" aria-hidden="true">
        <div className="livre-3d">
          <i className="g" />
          <i className="d" />
          <i className="dos" />
          <i className="page" style={{ '--delay': '0s' } as CSSProperties} />
          <i className="page" style={{ '--delay': '-1.1s' } as CSSProperties} />
        </div>
      </div>

      <p className="marque">Savoir<span>+</span></p>
      <span className="sr-only">Chargement…</span>
    </div>
  );
}