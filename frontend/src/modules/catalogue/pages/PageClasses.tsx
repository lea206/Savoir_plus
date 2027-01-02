// Écran 09 : Choix du cycle (onglets) puis de la classe (avec filtre par série).
// Accessible aussi sans connexion ; la classe de l'élève est marquée « Ma classe ».
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import FilAriane from '@/src/socle/composants/FilAriane';
import { useLangue } from '@/src/socle/langue/langue';
import { useSession } from '@/src/socle/session/session';
import { lireClassesDuSysteme } from '../api';
import CadreCatalogue from '../composants/CadreCatalogue';
import EtapesCatalogue from '../composants/EtapesCatalogue';
import { ChargementCatalogue, ErreurCatalogue, VideCatalogue } from '../composants/EtatsCatalogue';
import { idPositif, usePrefixeCatalogue } from '../navigation';
import { textesCatalogue, titreSysteme } from '../textes';
import type { ClassesSystemeReponse } from '../types';
import { useChargement } from '../useChargement';

// key={systemeId} sur ce sous-composant réinitialise les onglets et séries choisis
// lorsqu'on passe d'un système à un autre sans quitter la page.
function ContenuClasses({ data }: { data: ClassesSystemeReponse }) {
  const t = textesCatalogue[useLangue()];
  const prefixe = usePrefixeCatalogue();

  const maClasse = data.classes.find((c) => c.estMaClasse);
  const cycleDeMaClasseActif = maClasse && data.cycles.some((cy) => cy.id === maClasse.cycleId);

  const [cycleChoisi, setCycleChoisi] = useState<number | undefined>(
    cycleDeMaClasseActif ? maClasse.cycleId : data.cycles[0]?.id,
  );
  const [serie, setSerie] = useState<string | null>(null);

  const cycleActifId = data.cycles.some((cy) => cy.id === cycleChoisi)
    ? cycleChoisi
    : data.cycles[0]?.id;

  const classesDuCycle = data.classes.filter((c) => c.cycleId === cycleActifId);
  const series = Array.from(
    new Set(classesDuCycle.map((c) => c.serie).filter((s): s is string => Boolean(s))),
  ).sort((a, b) => a.localeCompare(b));

  const serieActive = serie && series.includes(serie) ? serie : null;
  const visibles = classesDuCycle.filter((c) => !serieActive || c.serie === serieActive);

  if (data.classes.length === 0) {
    return <VideCatalogue titre={t.aucuneClasseSysteme} />;
  }

  return (
    <>
      <div className="ct-bloc-filtres">
        <div className="tabs" role="tablist" aria-label={t.cycleEtClasse}>
          {data.cycles.map((cy) => (
            <button
              key={cy.id}
              type="button"
              role="tab"
              aria-selected={cy.id === cycleActifId}
              className={cy.id === cycleActifId ? 'tab active' : 'tab'}
              onClick={() => {
                setCycleChoisi(cy.id);
                setSerie(null);
              }}
            >
              {cy.nom}
            </button>
          ))}
        </div>

        {series.length > 1 && (
          <div className="chips" role="group" aria-label={t.serieLabel}>
            <button
              type="button"
              className={serieActive ? 'chip' : 'chip active'}
              aria-pressed={!serieActive}
              onClick={() => setSerie(null)}
            >
              {t.toutesSeries}
            </button>
            {series.map((s) => (
              <button
                key={s}
                type="button"
                className={serieActive === s ? 'chip active' : 'chip'}
                aria-pressed={serieActive === s}
                onClick={() => setSerie(s)}
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      {visibles.length ? (
        <div className="grid grid-3">
          {visibles.map((c) => (
            <Link key={c.id} className="card card-link card-body ct-classe-carte" to={`${prefixe}/classes/${c.id}/matieres`}>
              <div className="flex between items-center">
                <span className="ct-mono" aria-hidden="true">{c.monogramme}</span>
                {c.estMaClasse && <span className="badge badge-success">{t.maClasseBadge}</span>}
              </div>
              <h3>{c.nom}</h3>
              <p className="small muted">{t.nbLecons(c.nombreLecons)} · {t.nbMatieres(c.nombreMatieres)}</p>
            </Link>
          ))}
        </div>
      ) : (
        <VideCatalogue
          titre={t.aucuneClasseFiltre}
          actionTexte={t.reinitialiserFiltre}
          onAction={() => setSerie(null)}
        />
      )}
    </>
  );
}

export default function PageClasses() {
  const t = textesCatalogue[useLangue()];
  const prefixe = usePrefixeCatalogue();
  const session = useSession();
  const systemeId = idPositif(useParams().systemeId);

  const { donnees, erreur, reessayer } = useChargement(
    // Pas d'appel réseau si l'identifiant dans l'adresse n'est pas un entier positif.
    () => (systemeId === undefined ? new Promise<ClassesSystemeReponse>(() => {}) : lireClassesDuSysteme(systemeId)),
    [systemeId, session?.jeton],
  );

  const messageErreur = systemeId === undefined ? t.contenuIntrouvable : erreur;

  return (
    <CadreCatalogue>
      <FilAriane
        elements={[
          { titre: t.explorer, lien: `${prefixe}/exploration` },
          ...(donnees
            ? [
                { titre: donnees.systeme.nom, lien: `${prefixe}/systemes` },
                { titre: t.cycleEtClasse },
              ]
            : [{ titre: t.cycleEtClasse }]),
        ]}
      />

      {messageErreur ? (
        <ErreurCatalogue message={messageErreur} surReessayer={reessayer} />
      ) : !donnees ? (
        <ChargementCatalogue />
      ) : (
        <>
          <div className="page-header">
            <div>
              <h1>{t.choisirCycleClasse}</h1>
              <p className="desc">{titreSysteme(donnees.systeme, t)}</p>
            </div>
          </div>

          <EtapesCatalogue etape={2} systemeId={donnees.systeme.id} />

          <ContenuClasses key={donnees.systeme.id} data={donnees} />
        </>
      )}
    </CadreCatalogue>
  );
}
