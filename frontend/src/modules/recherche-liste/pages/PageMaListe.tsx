// Écran 16 des maquettes : Ma liste et historique
// À faire : contenu de la page.
// import PageAFaire from '@/src/socle/composants/PageAFaire';

// export default function PageMaListe() {
//   return <PageAFaire numero="16" titre="Ma liste et historique" />;
// }


// Écran 16 des maquettes : Ma liste et historique
import { Lock, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { adresseMiniature } from '@/src/socle/api/client';
import { listerPlusTard, retirerPlusTard } from '../api';
import EtatsDonnees from '../composants/EtatsDonnees';
import { useDonnees } from '../useDonnees';

export default function PageMaListe() {
  const { donnees: liste, erreur, chargement, recharger } = useDonnees(listerPlusTard);
  const [problemeRetrait, setProblemeRetrait] = useState<string | null>(null);

  async function retirer(leconId: number) {
    try {
      await retirerPlusTard(leconId);
      setProblemeRetrait(null);
      recharger();
    } catch (e) {
      setProblemeRetrait(e instanceof Error ? e.message : 'Impossible de retirer la leçon.');
    }
  }

  return (
    <div className="col gap-4">
      <div className="page-header">
        <div>
          <h1>Ma liste</h1>
          <p className="desc">Tes leçons gardées pour plus tard.</p>
        </div>
      </div>

      <div className="tabs" role="tablist">
        <button type="button" className="tab active" role="tab" aria-selected="true">
          À regarder plus tard ({liste?.length ?? 0})
        </button>
      </div>

      {problemeRetrait && <div className="alert alert-danger" role="alert">{problemeRetrait}</div>}

      <EtatsDonnees
        chargement={chargement}
        erreur={erreur}
        vide={liste?.length === 0}
        titreVide="Ta liste est vide"
        messageVide="Ajoute des leçons avec le bouton « Plus tard »."
        onReessayer={recharger}
      >
        <div className="card">
          {liste?.map((lecon) => (
            <div key={lecon.leconId} className="lesson-row">
              <Link to={`/eleve/lecons/${lecon.leconId}`} className="flex gap-3 grow" style={{ color: 'inherit' }}>
                <div className="thumb t-info">
                  {lecon.miniature && (
                    <img
                      src={adresseMiniature(lecon.miniature)}
                      alt=""
                      loading="lazy"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  )}
                  {lecon.reserveeAbonnes && (
                    <span className="lock badge badge-premium"><Lock size={12} aria-hidden="true" /></span>
                  )}
                </div>
                <div className="grow">
                  <h4>{lecon.titre}</h4>
                  <p className="small muted">{lecon.chapitreTitre}</p>
                </div>
              </Link>
              <button
                type="button"
                className="btn-icon"
                aria-label={`Retirer « ${lecon.titre} » de ma liste`}
                onClick={() => retirer(lecon.leconId)}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </EtatsDonnees>
    </div>
  );
}