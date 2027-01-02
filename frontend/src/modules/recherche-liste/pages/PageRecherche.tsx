// Écran 15 des maquettes : Recherche et filtres
// À faire : contenu de la page.
// import PageAFaire from '@/src/socle/composants/PageAFaire';

// export default function PageRecherche() {
//   return <PageAFaire numero="15" titre="Recherche et filtres" />;
// }

// Écran 15 des maquettes : Recherche et filtres
import { Lock, Search } from 'lucide-react';
import { useCallback, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { adresseMiniature } from '@/src/socle/api/client';
import { listerFiltres, rechercherLecons } from '../api';
import EtatsDonnees from '../composants/EtatsDonnees';
import type { Criteres } from '../types';
import { useDonnees } from '../useDonnees';

const CRITERES_VIDES: Criteres = { q: '', page: 0 };

// La durée est supposée en secondes : 980 devient « 16:20 ».
const formaterDuree = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export default function PageRecherche() {
  // Ce que l'élève est en train de saisir, et ce qui a été réellement recherché.
  const [saisie, setSaisie] = useState({ q: '', matiere: '', chapitre: '' });
  const [criteres, setCriteres] = useState<Criteres>(CRITERES_VIDES);

  // La recherche se relance toute seule quand `criteres` change.
  const charger = useCallback(() => rechercherLecons(criteres), [criteres]);
  const { donnees, erreur, chargement, recharger } = useDonnees(charger);

  // Les listes des menus. Si elles échouent, la recherche par mot-clé marche quand même.
  const { donnees: filtres } = useDonnees(listerFiltres);

  const matieres = useMemo(() => {
    const vues = new Map<number, string>();
    filtres?.forEach((f) => vues.set(f.matiereId, f.matiereNom));
    return [...vues].map(([id, nom]) => ({ id, nom }));
  }, [filtres]);

  const chapitres = useMemo(
    () => (filtres ?? []).filter((f) => !saisie.matiere || f.matiereId === Number(saisie.matiere)),
    [filtres, saisie.matiere],
  );

  function lancer(e: FormEvent) {
    e.preventDefault();
    setCriteres({
      q: saisie.q.trim(),
      matiere: saisie.matiere ? Number(saisie.matiere) : undefined,
      chapitre: saisie.chapitre ? Number(saisie.chapitre) : undefined,
      page: 0,
    });
  }

  function reinitialiser() {
    setSaisie({ q: '', matiere: '', chapitre: '' });
    setCriteres(CRITERES_VIDES);
  }

  const allerPage = (page: number) => setCriteres({ ...criteres, page });

  return (
    <div className="col gap-4">
      <div className="page-header">
        <div>
          <h1>Recherche</h1>
          <p className="desc">Trouve une leçon par mots-clés et affine avec les filtres.</p>
        </div>
      </div>

      <form className="card card-body col gap-3" onSubmit={lancer}>
        <div className="input-icon">
          <Search size={18} aria-hidden="true" />
          <input
            className="input"
            type="search"
            placeholder="Ex. dérivée, limites, génétique…"
            aria-label="Mots-clés"
            value={saisie.q}
            onChange={(e) => setSaisie({ ...saisie, q: e.target.value })}
          />
        </div>

        <div className="form-grid">
          <div className="field">
            <label className="label" htmlFor="filtre-matiere">Matière</label>
            <select
              id="filtre-matiere"
              className="select"
              value={saisie.matiere}
              onChange={(e) => setSaisie({ ...saisie, matiere: e.target.value, chapitre: '' })}
            >
              <option value="">Toutes</option>
              {matieres.map((m) => <option key={m.id} value={m.id}>{m.nom}</option>)}
            </select>
          </div>
          <div className="field">
            <label className="label" htmlFor="filtre-chapitre">Chapitre</label>
            <select
              id="filtre-chapitre"
              className="select"
              value={saisie.chapitre}
              onChange={(e) => setSaisie({ ...saisie, chapitre: e.target.value })}
            >
              <option value="">Tous les chapitres</option>
              {chapitres.map((c) => (
                <option key={c.chapitreId} value={c.chapitreId}>
                  {c.classeNom} · {c.chapitreTitre}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex gap-2 wrap">
          <button type="submit" className="btn btn-primary">Rechercher</button>
          <button type="button" className="btn btn-ghost" onClick={reinitialiser}>Réinitialiser</button>
        </div>
      </form>

      {donnees && !chargement && (
        <p className="small muted" role="status">
          {donnees.total} résultat{donnees.total > 1 ? 's' : ''}
        </p>
      )}

      <EtatsDonnees
        chargement={chargement}
        erreur={erreur}
        vide={donnees?.resultats.length === 0}
        titreVide="Aucun résultat"
        messageVide="Essaie d'autres mots-clés ou retire un filtre."
        onReessayer={recharger}
      >
        <div className="grid grid-2">
          {donnees?.resultats.map((l) => (
            <Link key={l.leconId} to={`/eleve/lecons/${l.leconId}`} className="card card-link lesson-card">
              <div className="thumb t-info">
                {l.miniature && (
                  <img
                    src={adresseMiniature(l.miniature)}
                    alt=""
                    loading="lazy"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                )}
                <span className="dur">{formaterDuree(l.duree)}</span>
              </div>
              <div className="body">
                <div className="meta">{l.matiereNom} · {l.chapitreTitre}</div>
                <h4>{l.titre}</h4>
                <div className="foot">
                  {l.reserveeAbonnes ? (
                    <span className="badge badge-premium"><Lock size={12} aria-hidden="true" /> Abonnés</span>
                  ) : (
                    <span className="badge badge-success">Gratuite</span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>

        {donnees && donnees.totalPages > 1 && (
          <div className="pagination">
            <span>Page {donnees.page + 1} sur {donnees.totalPages}</span>
            <div className="flex gap-2">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={donnees.page === 0}
                onClick={() => allerPage(donnees.page - 1)}
              >
                Précédent
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={donnees.page + 1 >= donnees.totalPages}
                onClick={() => allerPage(donnees.page + 1)}
              >
                Suivant
              </button>
            </div>
          </div>
        )}
      </EtatsDonnees>
    </div>
  );
}