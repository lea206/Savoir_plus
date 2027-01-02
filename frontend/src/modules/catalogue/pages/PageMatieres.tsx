// Écran 10 : Matières de la classe choisie, avec progression de l'élève si connecté
// et champ « Filtrer les matières ».
import { useState } from 'react';
import { Search } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import FilAriane from '@/src/socle/composants/FilAriane';
import { useLangue } from '@/src/socle/langue/langue';
import { useSession } from '@/src/socle/session/session';
import { lireMatieresDeClasse } from '../api';
import CadreCatalogue from '../composants/CadreCatalogue';
import EtapesCatalogue from '../composants/EtapesCatalogue';
import { ChargementCatalogue, ErreurCatalogue, VideCatalogue } from '../composants/EtatsCatalogue';
import { idPositif, lienChapitres, usePrefixeCatalogue } from '../navigation';
import { fondCouleur, textesCatalogue } from '../textes';
import type { MatieresClasseReponse } from '../types';
import { useChargement } from '../useChargement';

function ContenuMatieres({ data }: { data: MatieresClasseReponse }) {
  const t = textesCatalogue[useLangue()];
  const prefixe = usePrefixeCatalogue();
  const [filtre, setFiltre] = useState('');

  const recherche = filtre.trim().toLowerCase();
  const visibles = data.matieres.filter((m) => m.nom.toLowerCase().includes(recherche));

  return (
    <>
      <div className="page-header">
        <div>
          <h1>{t.matieresDe(data.classe.nom)}</h1>
          <p className="desc">{t.nbMatieres(data.matieres.length)} · {t.nbLecons(data.nombreLecons)}</p>
        </div>
        {data.matieres.length > 0 && (
          <div className="input-icon ct-filtre ct-page-header-filtre">
            <Search size={18} aria-hidden="true" />
            <input
              className="input"
              type="search"
              value={filtre}
              onChange={(e) => setFiltre(e.target.value)}
              placeholder={t.filtrerMatieres}
              aria-label={t.filtrerMatieres}
            />
          </div>
        )}
      </div>

      <EtapesCatalogue etape={3} systemeId={data.classe.systemeId} classeId={data.classe.id} />

      {data.matieres.length === 0 ? (
        <VideCatalogue titre={t.aucuneMatiereClasse} />
      ) : visibles.length === 0 ? (
        <VideCatalogue
          titre={t.aucuneMatiereFiltre}
          actionTexte={t.reinitialiserFiltre}
          onAction={() => setFiltre('')}
        />
      ) : (
        <div className="grid grid-4 ct-matieres-compactes">
          {visibles.map((m) => (
            <Link
              key={m.id}
              className="card card-link ct-matiere-carte"
              to={lienChapitres(prefixe, m.id, data.classe.id)}
            >
              <div className="flex between items-center">
                <span
                  className="ct-symbole"
                  style={{ color: m.couleur || undefined, background: fondCouleur(m.couleur) }}
                  aria-hidden="true"
                >
                  {m.symbole || m.nom.slice(0, 2)}
                </span>
                {data.connecte && <strong>{m.progression} %</strong>}
              </div>

              {data.connecte && (
                <div
                  className="progress thin"
                  role="progressbar"
                  aria-label={m.nom}
                  aria-valuenow={m.progression}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <span style={{ width: `${m.progression}%`, background: m.couleur || undefined }} />
                </div>
              )}

              <h3>{m.nom}</h3>
              <p className="small muted" style={{ margin: 0 }}>
                {t.nbChapitres(m.nombreChapitres)} · {t.nbLecons(m.nombreLecons)}
              </p>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}

export default function PageMatieres() {
  const t = textesCatalogue[useLangue()];
  const prefixe = usePrefixeCatalogue();
  const session = useSession();
  const classeId = idPositif(useParams().classeId);

  const { donnees, erreur, reessayer } = useChargement(
    () => (classeId === undefined ? new Promise<MatieresClasseReponse>(() => {}) : lireMatieresDeClasse(classeId)),
    [classeId, session?.jeton],
  );

  const messageErreur = classeId === undefined ? t.contenuIntrouvable : erreur;

  return (
    <CadreCatalogue>
      <FilAriane
        elements={
          donnees
            ? [
                { titre: t.explorer, lien: `${prefixe}/exploration` },
                { titre: donnees.classe.systemeNom, lien: `${prefixe}/systemes` },
                {
                  titre: donnees.classe.cycleNom,
                  lien: `${prefixe}/systemes/${donnees.classe.systemeId}/classes`,
                },
                { titre: donnees.classe.nom },
              ]
            : [{ titre: t.explorer, lien: `${prefixe}/exploration` }, { titre: t.matieres }]
        }
      />

      {messageErreur ? (
        <ErreurCatalogue message={messageErreur} surReessayer={reessayer} />
      ) : !donnees ? (
        <ChargementCatalogue />
      ) : (
        <ContenuMatieres data={donnees} />
      )}
    </CadreCatalogue>
  );
}
