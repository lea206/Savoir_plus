// Écran 11 : Chapitres publiés d'une matière dans une classe.
// La classe peut être précisée dans l'adresse avec ?classe=1 ; sinon le serveur prend
// la classe de l'élève si elle suit la matière, ou la première classe qui la propose.
import { useState } from 'react';
import { ChevronRight, Play, Search } from 'lucide-react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import FilAriane from '@/src/socle/composants/FilAriane';
import { useLangue } from '@/src/socle/langue/langue';
import { useSession } from '@/src/socle/session/session';
import { lireChapitresDeMatiere } from '../api';
import CadreCatalogue from '../composants/CadreCatalogue';
import EtapesCatalogue from '../composants/EtapesCatalogue';
import { ChargementCatalogue, ErreurCatalogue, VideCatalogue } from '../composants/EtatsCatalogue';
import { idPositif, usePrefixeCatalogue } from '../navigation';
import { textesCatalogue } from '../textes';
import type { ChapitreItem, ChapitresReponse } from '../types';
import { useChargement } from '../useChargement';

function BadgeEtat({ chapitre }: { chapitre: ChapitreItem }) {
  const t = textesCatalogue[useLangue()];
  if (chapitre.etat === 'TERMINE') {
    return <span className="badge badge-success">{t.termine}</span>;
  }
  if (chapitre.etat === 'EN_COURS') {
    return <span className="badge badge-info">{t.enCours}</span>;
  }
  return <span className="badge badge-neutral">{t.pasCommence}</span>;
}

function ContenuChapitres({ data }: { data: ChapitresReponse }) {
  const t = textesCatalogue[useLangue()];
  const prefixe = usePrefixeCatalogue();
  const [filtre, setFiltre] = useState('');

  const recherche = filtre.trim().toLowerCase();
  const visibles = data.chapitres.filter((ch) =>
    `${t.titreChapitre(ch.ordre, ch.titre)} ${ch.titre}`.toLowerCase().includes(recherche),
  );
  // « Reprendre le chapitre X » : premier chapitre commencé mais pas encore terminé.
  const chapitreEnCours = data.connecte ? data.chapitres.find((ch) => ch.etat === 'EN_COURS') : undefined;

  return (
    <>
      <div className="page-header">
        <div>
          <h1>{data.matiere.nom}</h1>
          <p className="desc">
            {data.classe.nom} · {t.nbChapitres(data.chapitres.length)} · {t.nbLecons(data.nombreLecons)} · {t.programmeOfficiel}
          </p>
        </div>
        {data.connecte && (
          <div className="actions ct-actions-chapitres">
            <div className="ct-bloc-progression">
              {data.progression} % {t.duProgrammeRegarde}
            </div>
            {chapitreEnCours && (
              <Link className="btn btn-primary" to={`${prefixe}/chapitres/${chapitreEnCours.id}/lecons`}>
                <Play size={15} fill="currentColor" aria-hidden="true" /> {t.reprendreChapitre(chapitreEnCours.ordre)}
              </Link>
            )}
          </div>
        )}
      </div>

      <EtapesCatalogue
        etape={4}
        systemeId={data.classe.systemeId}
        classeId={data.classe.id}
        matiereId={data.matiere.id}
      />

      <div>
        <div className="titre-section" style={{ flexWrap: 'wrap' }}>
          <h2>{t.chapitresTitre}</h2>
          {data.chapitres.length > 0 && (
            <div className="input-icon ct-filtre">
              <Search size={18} aria-hidden="true" />
              <input
                className="input"
                type="search"
                value={filtre}
                onChange={(e) => setFiltre(e.target.value)}
                placeholder={t.filtrerChapitres}
                aria-label={t.filtrerChapitres}
              />
            </div>
          )}
        </div>

        {data.chapitres.length === 0 ? (
          <VideCatalogue titre={t.aucunChapitre} />
        ) : visibles.length === 0 ? (
          <VideCatalogue
            titre={t.aucunChapitreFiltre}
            actionTexte={t.reinitialiserFiltre}
            onAction={() => setFiltre('')}
          />
        ) : (
          <div className="card ct-liste-chapitres">
            {visibles.map((ch) => {
              const couleurNum = !data.connecte ? '' : ch.etat === 'TERMINE' ? 'done' : ch.etat === 'EN_COURS' ? 'current' : '';
              return (
                <Link
                  key={ch.id}
                  className="ct-chapitre-ligne"
                  to={`${prefixe}/chapitres/${ch.id}/lecons`}
                >
                  <span className={`ct-chapitre-num ${couleurNum}`} aria-hidden="true">{ch.ordre}</span>
                  <div className="ct-chapitre-corps">
                    <div className="ct-chapitre-haut">
                      <h3 className="ct-titre-chapitre">{t.titreChapitre(ch.ordre, ch.titre)}</h3>
                      {data.connecte && <BadgeEtat chapitre={ch} />}
                    </div>
                    {data.connecte ? (
                      <div className="ct-chapitre-bas">
                        <span className="small muted">{t.leconsTerminees(ch.terminees, ch.nombreLecons)}</span>
                        <div
                          className="progress thin ct-chapitre-barre"
                          role="progressbar"
                          aria-label={ch.titre}
                          aria-valuenow={ch.taux}
                          aria-valuemin={0}
                          aria-valuemax={100}
                        >
                          <span style={{ width: `${ch.taux}%` }} />
                        </div>
                      </div>
                    ) : (
                      <span className="small muted">{t.nbLecons(ch.nombreLecons)}</span>
                    )}
                  </div>
                  <ChevronRight size={20} className="ct-chevron" aria-hidden="true" />
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}

export default function PageChapitres() {
  const t = textesCatalogue[useLangue()];
  const prefixe = usePrefixeCatalogue();
  const session = useSession();
  const matiereId = idPositif(useParams().matiereId);
  const [searchParams] = useSearchParams();
  const classeId = idPositif(searchParams.get('classe'));

  const { donnees, erreur, reessayer } = useChargement(
    () => (matiereId === undefined ? new Promise<ChapitresReponse>(() => {}) : lireChapitresDeMatiere(matiereId, classeId)),
    [matiereId, classeId, session?.jeton],
  );

  const messageErreur = matiereId === undefined ? t.contenuIntrouvable : erreur;

  return (
    <CadreCatalogue>
      <FilAriane
        elements={
          donnees
            ? [
                { titre: t.explorer, lien: `${prefixe}/exploration` },
                { titre: donnees.classe.systemeNom, lien: `${prefixe}/systemes` },
                { titre: donnees.classe.nom, lien: `${prefixe}/classes/${donnees.classe.id}/matieres` },
                { titre: donnees.matiere.nom },
              ]
            : [{ titre: t.explorer, lien: `${prefixe}/exploration` }, { titre: t.chapitresTitre }]
        }
      />

      {messageErreur ? (
        <ErreurCatalogue message={messageErreur} surReessayer={reessayer} />
      ) : !donnees ? (
        <ChargementCatalogue />
      ) : (
        <ContenuChapitres data={donnees} />
      )}
    </CadreCatalogue>
  );
}
