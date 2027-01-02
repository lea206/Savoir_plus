// Écran 08 : Systèmes éducatifs (francophone et anglophone), accessibles sans connexion.
import { BookOpen, GraduationCap, Layers } from 'lucide-react';
import { Link } from 'react-router-dom';
import FilAriane from '@/src/socle/composants/FilAriane';
import { useLangue } from '@/src/socle/langue/langue';
import { useSession } from '@/src/socle/session/session';
import { lireSystemes } from '../api';
import CadreCatalogue from '../composants/CadreCatalogue';
import EtapesCatalogue from '../composants/EtapesCatalogue';
import { ChargementCatalogue, ErreurCatalogue, VideCatalogue } from '../composants/EtatsCatalogue';
import { usePrefixeCatalogue } from '../navigation';
import { descriptionSysteme, textesCatalogue, titreSysteme } from '../textes';
import { useChargement } from '../useChargement';

export default function PageSystemes() {
  const t = textesCatalogue[useLangue()];
  const prefixe = usePrefixeCatalogue();
  const session = useSession();
  const { donnees, erreur, reessayer } = useChargement(lireSystemes, [session?.jeton]);

  return (
    <CadreCatalogue>
      <FilAriane
        elements={[
          { titre: t.explorer, lien: `${prefixe}/exploration` },
          { titre: t.arianeSysteme },
        ]}
      />

      <div className="page-header">
        <div>
          <h1>{t.choisirSysteme}</h1>
          <p className="desc">{t.choisirSystemeDesc}</p>
        </div>
      </div>

      <EtapesCatalogue etape={1} />

      {erreur ? (
        <ErreurCatalogue message={erreur} surReessayer={reessayer} />
      ) : !donnees ? (
        <ChargementCatalogue />
      ) : donnees.length === 0 ? (
        <VideCatalogue titre={t.aucunSysteme} />
      ) : (
        <div className="grid grid-2">
          {donnees.map((s) => (
            <Link key={s.id} className="card card-link choice" to={`${prefixe}/systemes/${s.id}/classes`}>
              <div className="flex between items-center">
                <span className={`flag ${s.code === 'EN' ? 'ct-flag-en' : 'ct-flag-fr'}`} aria-hidden="true">
                  {s.code}
                </span>
                {s.estMonSysteme && <span className="badge badge-success">{t.tonSysteme}</span>}
              </div>
              <h2 className="ct-choice-titre">{titreSysteme(s, t)}</h2>
              <p className="ct-choice-desc">{descriptionSysteme(s, t)}</p>
              <div className="ct-compteurs">
                <span><Layers size={15} aria-hidden="true" /> {t.nbCycles(s.nombreCycles)}</span>
                <span><GraduationCap size={15} aria-hidden="true" /> {t.nbClasses(s.nombreClasses)}</span>
                <span><BookOpen size={15} aria-hidden="true" /> {t.nbLecons(s.nombreLecons)}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </CadreCatalogue>
  );
}
