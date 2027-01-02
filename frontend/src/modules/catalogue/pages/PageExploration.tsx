// Écran 07 : Exploration — point d'entrée du catalogue (raccourci « Ma classe »,
// parcours par système éducatif, matières populaires et leçons les plus vues).
import { ChevronRight, Compass, Globe, GraduationCap } from 'lucide-react';
import { Link } from 'react-router-dom';
import CarteLecon from '@/src/socle/composants/CarteLecon';
import { useLangue } from '@/src/socle/langue/langue';
import { useSession } from '@/src/socle/session/session';
import { lireExploration } from '../api';
import CadreCatalogue from '../composants/CadreCatalogue';
import EtapesCatalogue from '../composants/EtapesCatalogue';
import { ChargementCatalogue, ErreurCatalogue, VideCatalogue } from '../composants/EtatsCatalogue';
import { lienChapitres, usePrefixeCatalogue } from '../navigation';
import { fondCouleur, textesCatalogue } from '../textes';
import type { ExplorationReponse } from '../types';
import { useChargement } from '../useChargement';

function Contenu({ data }: { data: ExplorationReponse }) {
  const t = textesCatalogue[useLangue()];
  const prefixe = usePrefixeCatalogue();
  const session = useSession();
  const { maClasse } = data;

  return (
    <>
      <div className="grid grid-2">
        {maClasse ? (
          <Link className="card card-link ct-raccourci" to={`${prefixe}/classes/${maClasse.id}/matieres`}>
            <span className="ct-icone-raccourci"><GraduationCap size={26} aria-hidden="true" /></span>
            <div className="grow">
              <span className="ct-sur-titre">{t.raccourci}</span>
              <h2>{t.maClasseTitre(maClasse.nom)}</h2>
              <p>{t.maClasseDetail(maClasse.systemeNom, maClasse.cycleNom, maClasse.nombreMatieres, maClasse.nombreLecons)}</p>
            </div>
            <ChevronRight size={20} className="ct-chevron" aria-hidden="true" />
          </Link>
        ) : (
          <Link className="card card-link ct-raccourci" to={`${prefixe}/systemes`}>
            <span className="ct-icone-raccourci"><Compass size={26} aria-hidden="true" /></span>
            <div className="grow">
              <span className="ct-sur-titre">{t.raccourci}</span>
              <h2>{t.choisirMaClasse}</h2>
              <p>{t.maClasseVisiteurDesc}</p>
            </div>
            <ChevronRight size={20} className="ct-chevron" aria-hidden="true" />
          </Link>
        )}

        <Link className="card card-link ct-raccourci" to={`${prefixe}/systemes`}>
          <span className="ct-icone-raccourci"><Globe size={26} aria-hidden="true" /></span>
          <div className="grow">
            <span className="ct-sur-titre">{t.toutLeCatalogue}</span>
            <h2>{t.parcourirSysteme}</h2>
            <p>{t.parcourirSystemeDesc}</p>
          </div>
          <ChevronRight size={20} className="ct-chevron" aria-hidden="true" />
        </Link>
      </div>

      <section>
        <div className="titre-section">
          <h2>{maClasse ? t.matieresPopulairesEn(maClasse.nom) : t.matieresPopulaires}</h2>
        </div>
        {data.matieresPopulaires.length ? (
          <div className="grid grid-4 ct-matieres-compactes">
            {data.matieresPopulaires.map((m) => (
              <Link
                key={m.id}
                className="card card-link tile ct-tile-matiere"
                to={lienChapitres(prefixe, m.id, maClasse?.id)}
              >
                <span
                  className="ic"
                  style={{ color: m.couleur || undefined, background: fondCouleur(m.couleur) }}
                  aria-hidden="true"
                >
                  {m.symbole || m.nom.slice(0, 2)}
                </span>
                <h3>{m.nom}</h3>
                <span className="small muted">{t.nbLecons(m.nombreLecons)}</span>
              </Link>
            ))}
          </div>
        ) : (
          <VideCatalogue titre={t.aucuneMatierePopulaire} />
        )}
      </section>

      <section>
        <div className="titre-section">
          <h2>{t.leconsPlusVues}</h2>
          {session && <Link to="/eleve/recherche">{t.rechercher}</Link>}
        </div>
        {data.leconsPlusVues.length ? (
          <div className="grid grid-4">
            {data.leconsPlusVues.map((lecon) => (
              <CarteLecon key={lecon.id} lecon={lecon} progression={lecon.progression ?? undefined} />
            ))}
          </div>
        ) : (
          <VideCatalogue titre={t.aucuneLeconPubliee} />
        )}
      </section>
    </>
  );
}

export default function PageExploration() {
  const t = textesCatalogue[useLangue()];
  const session = useSession();
  const { donnees, erreur, reessayer } = useChargement(lireExploration, [session?.jeton]);

  return (
    <CadreCatalogue>
      <div className="page-header">
        <div>
          <h1>{t.explorationTitre}</h1>
          <p className="desc">{t.explorationSousTitre}</p>
        </div>
      </div>

      <EtapesCatalogue etape={0} />

      {erreur ? (
        <ErreurCatalogue message={erreur} surReessayer={reessayer} />
      ) : !donnees ? (
        <ChargementCatalogue />
      ) : (
        <Contenu data={donnees} />
      )}
    </CadreCatalogue>
  );
}
