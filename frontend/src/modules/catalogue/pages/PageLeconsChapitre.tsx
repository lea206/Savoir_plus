// Écran 12 : Vidéos publiées d'un chapitre, filtrables (Toutes, Gratuites, Abonnés)
// et triables (ordre du programme, plus récentes, plus vues, titre) côté navigateur.
import { useMemo, useState } from 'react';
import { BookmarkPlus, Lock, Play } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import CarteLecon from '@/src/socle/composants/CarteLecon';
import FilAriane from '@/src/socle/composants/FilAriane';
import { useLangue } from '@/src/socle/langue/langue';
import { useSession } from '@/src/socle/session/session';
import { lireLeconsDuChapitre } from '../api';
import CadreCatalogue from '../composants/CadreCatalogue';
import EtapesCatalogue from '../composants/EtapesCatalogue';
import { ChargementCatalogue, ErreurCatalogue, VideCatalogue } from '../composants/EtatsCatalogue';
import { idPositif, lienChapitres, usePrefixeCatalogue } from '../navigation';
import { formaterDureeTotale, textesCatalogue } from '../textes';
import type { LeconsChapitreReponse } from '../types';
import { useChargement } from '../useChargement';

type Categorie = 'toutes' | 'gratuites' | 'abonnes';
type Tri = 'programme' | 'recent' | 'vues' | 'titre';

function ContenuLecons({ data }: { data: LeconsChapitreReponse }) {
  const langue = useLangue();
  const t = textesCatalogue[langue];
  const [categorie, setCategorie] = useState<Categorie>('toutes');
  const [tri, setTri] = useState<Tri>('programme');
  const [noteAjout, setNoteAjout] = useState(false);

  // Filtrage et tri instantanés sur la liste déjà chargée (aucun nouvel appel serveur).
  const visibles = useMemo(() => {
    const base = data.lecons.filter((l) => {
      if (categorie === 'gratuites') return !l.reserveeAbonnes;
      if (categorie === 'abonnes') return l.reserveeAbonnes;
      return true;
    });
    return [...base].sort((a, b) => {
      switch (tri) {
        case 'recent':
          return (b.datePublication ?? '').localeCompare(a.datePublication ?? '') || b.id - a.id;
        case 'vues':
          return b.nombreVues - a.nombreVues || a.id - b.id;
        case 'titre':
          return a.titre.localeCompare(b.titre, langue) || a.id - b.id;
        default:
          return a.ordre - b.ordre || a.id - b.id;
      }
    });
  }, [data.lecons, categorie, tri, langue]);

  const onglets: { cle: Categorie; libelle: string; compte: number; cadenas?: boolean }[] = [
    { cle: 'toutes', libelle: t.toutesLecons, compte: data.nombreLecons },
    { cle: 'gratuites', libelle: t.gratuites, compte: data.nombreGratuites },
    { cle: 'abonnes', libelle: t.abonnes, compte: data.nombreAbonnes, cadenas: true },
  ];

  return (
    <>
      <div className="page-header">
        <div>
          <h1>{data.chapitreTitre}</h1>
          <p className="desc">
            {data.matiere.nom} · {data.classe.nom} · {t.chapitreLabel} {data.chapitreOrdre} · {t.nbLecons(data.nombreLecons)} · {formaterDureeTotale(data.dureeTotale)} {t.deVideo}
          </p>
        </div>
        <div className="actions">
          <button
            type="button"
            className="btn btn-secondary"
            aria-expanded={noteAjout}
            onClick={() => setNoteAjout((v) => !v)}
          >
            <BookmarkPlus size={18} aria-hidden="true" /> {t.ajouterLeChapitre}
          </button>
          {data.premiereLeconId !== null ? (
            <Link className="btn btn-primary" to={`/eleve/lecons/${data.premiereLeconId}/lecture`}>
              <Play size={16} fill="currentColor" aria-hidden="true" /> {t.toutRegarder}
            </Link>
          ) : (
            <button type="button" className="btn btn-primary" disabled>
              <Play size={16} fill="currentColor" aria-hidden="true" /> {t.toutRegarder}
            </button>
          )}
        </div>
      </div>

      {noteAjout && (
        <div className="alert alert-info" role="status">{t.ajouterIndisponibleNote}</div>
      )}

      <EtapesCatalogue
        etape={5}
        systemeId={data.classe.systemeId}
        classeId={data.classe.id}
        matiereId={data.matiere.id}
      />

      <div className="ct-filtre-barre">
        <div className="tabs ct-tabs-lecons" role="tablist" aria-label={t.lecons}>
          {onglets.map(({ cle, libelle, compte, cadenas }) => (
            <button
              key={cle}
              type="button"
              role="tab"
              aria-selected={categorie === cle}
              className={categorie === cle ? 'tab active' : 'tab'}
              onClick={() => setCategorie(cle)}
            >
              {cadenas && <Lock size={14} aria-hidden="true" />}
              {libelle} ({compte})
            </button>
          ))}
        </div>

        <label className="ct-tri">
          <span className="small muted">{t.triCourt}</span>
          <select className="select" value={tri} onChange={(e) => setTri(e.target.value as Tri)} aria-label={t.triLabel}>
            <option value="programme">{t.triProgramme}</option>
            <option value="recent">{t.triRecent}</option>
            <option value="vues">{t.triVues}</option>
            <option value="titre">{t.triTitre}</option>
          </select>
        </label>
      </div>

      {data.lecons.length === 0 ? (
        <VideCatalogue titre={t.aucuneLeconChapitre} />
      ) : visibles.length === 0 ? (
        <VideCatalogue
          titre={t.aucuneLeconCategorie}
          actionTexte={t.voirToutesLesLecons}
          onAction={() => {
            setCategorie('toutes');
            setTri('programme');
          }}
        />
      ) : (
        <div className="grid grid-4">
          {visibles.map((lecon) => (
            <CarteLecon key={lecon.id} lecon={lecon} progression={lecon.progression ?? undefined} />
          ))}
        </div>
      )}
    </>
  );
}

export default function PageLeconsChapitre() {
  const t = textesCatalogue[useLangue()];
  const prefixe = usePrefixeCatalogue();
  const session = useSession();
  const chapitreId = idPositif(useParams().chapitreId);

  const { donnees, erreur, reessayer } = useChargement(
    () => (chapitreId === undefined ? new Promise<LeconsChapitreReponse>(() => {}) : lireLeconsDuChapitre(chapitreId)),
    [chapitreId, session?.jeton],
  );

  const messageErreur = chapitreId === undefined ? t.contenuIntrouvable : erreur;

  return (
    <CadreCatalogue>
      <FilAriane
        elements={
          donnees
            ? [
                { titre: t.explorer, lien: `${prefixe}/exploration` },
                { titre: donnees.classe.nom, lien: `${prefixe}/classes/${donnees.classe.id}/matieres` },
                {
                  titre: donnees.matiere.nom,
                  lien: lienChapitres(prefixe, donnees.matiere.id, donnees.classe.id),
                },
                { titre: t.chapitreCourt(donnees.chapitreOrdre, donnees.chapitreTitre) },
              ]
            : [{ titre: t.explorer, lien: `${prefixe}/exploration` }, { titre: t.lecons }]
        }
      />

      {messageErreur ? (
        <ErreurCatalogue message={messageErreur} surReessayer={reessayer} />
      ) : !donnees ? (
        <ChargementCatalogue />
      ) : (
        <ContenuLecons data={donnees} />
      )}
    </CadreCatalogue>
  );
}
