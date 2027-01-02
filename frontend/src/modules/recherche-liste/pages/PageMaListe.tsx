// Écran 16 des maquettes : Ma liste et historique
// À faire : contenu de la page.
// import PageAFaire from '@/src/socle/composants/PageAFaire';

// export default function PageMaListe() {
//   return <PageAFaire numero="16" titre="Ma liste et historique" />;
// }


// Écran 16 des maquettes : Ma liste et historique
import Miniature from '../composants/Miniature';
import { Lock, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { listerHistorique, listerPlusTard, retirerPlusTard } from '../api';
import LignesHistorique from '../composants/LignesHistorique';
import EtatsDonnees from '@/src/socle/composants/EtatsDonnees';
import { useDonnees } from '@/src/socle/hooks/useDonnees';

export default function PageMaListe() {
  const { donnees: liste, erreur, chargement, recharger } = useDonnees(listerPlusTard);
  const historique = useDonnees(listerHistorique);
  const [onglet, setOnglet] = useState<'liste' | 'historique'>('liste');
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
          <p className="desc">Tes leçons gardées pour plus tard et ton historique de visionnage.</p>
        </div>
      </div>

      <div className="tabs" role="tablist">
        <button
          type="button"
          className={`tab${onglet === 'liste' ? ' active' : ''}`}
          role="tab"
          aria-selected={onglet === 'liste'}
          onClick={() => setOnglet('liste')}
        >
          À regarder plus tard ({liste?.length ?? 0})
        </button>
        <button
          type="button"
          className={`tab${onglet === 'historique' ? ' active' : ''}`}
          role="tab"
          aria-selected={onglet === 'historique'}
          onClick={() => setOnglet('historique')}
        >
          Historique ({historique.donnees?.length ?? 0})
        </button>
      </div>

      {problemeRetrait && <div className="alert alert-danger" role="alert">{problemeRetrait}</div>}

      {onglet === 'historique' && (
        <EtatsDonnees
          chargement={historique.chargement}
          erreur={historique.erreur}
          vide={historique.donnees?.length === 0}
          titreVide="Aucune leçon regardée"
          messageVide="Les leçons que tu regardes apparaîtront ici."
          onReessayer={historique.recharger}
        >
          <div className="card"><LignesHistorique lecons={historique.donnees ?? []} /></div>
        </EtatsDonnees>
      )}

      {onglet === 'liste' && <EtatsDonnees
        chargement={chargement}
        erreur={erreur}
        vide={liste?.length === 0}
        titreVide="Ta liste est vide"
        messageVide="Ajoute des leçons avec le bouton « Plus tard »."
        onReessayer={recharger}
      >
        <div className="grid grid-2">
          {liste?.map((lecon) => (
            <div key={lecon.leconId} className="card lesson-row">
              <Link to={`/eleve/lecons/${lecon.leconId}`} className="flex gap-3 grow" style={{ color: 'inherit' }}>
                <Miniature lecon={lecon}>
                  {lecon.reserveeAbonnes && (
                    <span className="lock badge badge-premium"><Lock size={12} aria-hidden="true" /></span>
                  )}
                </Miniature>
                <div className="grow">
                  <h4>{lecon.titre}</h4>
                  <p className="small muted">{lecon.matiereNom} · {lecon.chapitreTitre}</p>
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
      </EtatsDonnees>}
    </div>
  );
}