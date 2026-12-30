// Écran 14 des maquettes : Lecture vidéo et commentaires (version PC + responsive)
// Module lecture — Mvesso-André
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  ChevronRight,
  Heart,
  Play,
} from 'lucide-react';
import {
  aimerLecon,
  ajouterCommentaire,
  enregistrerProgression,
  listerCommentaires,
  obtenirDetailsLecon,
  retirerJAime,
  signalerCommentaire,
  supprimerCommentaire,
} from '../api';
import type { Commentaire, LeconDetails } from '../types';
import { formaterDateFr, formaterDuree, formaterNombre, initiales } from '../formatage';
import LecteurVideo from '../composants/LecteurVideo';
import SectionCommentaires from '../composants/SectionCommentaires';
import ListeLeconsChapitre from '../composants/ListeLeconsChapitre';

type OngletActif = 'description' | 'plan' | 'commentaires';

const LECON_DEMO: LeconDetails = {
  id: 3,
  titre: 'Limites et continuité — exercices corrigés',
  description:
    'Trois exercices types du bac pour maîtriser le calcul de limites, le prolongement par continuité et le théorème des valeurs intermédiaires. Mets la vidéo en pause pour chercher avant la correction.',
  enseignant: 'M. Jean Ndzana',
  objectifs: [
    'Calculer une limite en levant une forme indéterminée',
    'Prolonger une fonction par continuité',
  ],
  fichierVideo: null,
  miniature: null,
  duree: 980,
  ordre: 5,
  reserveeAbonnes: false,
  datePublication: '2026-12-12T10:00:00',
  nombreVues: 1284,
  chapitreId: 2,
  nombreJaimes: 213,
  aimeParMoi: false,
  nombreCommentaires: 2,
  progression: {
    leconId: 3,
    dernierePosition: 343,
    terminee: false,
    dateMaj: '2026-12-21T09:15:00',
  },
  fichiersJoints: [],
  autresLeconsChapitre: [
    { id: 1, titre: "Limite d'une fonction en un point", duree: 850, ordre: 1, reserveeAbonnes: false, miniature: null, terminee: true, dernierePosition: 850 },
    { id: 2, titre: "Limites à l'infini et asymptotes", duree: 1065, ordre: 2, reserveeAbonnes: false, miniature: null, terminee: true, dernierePosition: 1065 },
    { id: 3, titre: 'Limites et continuité — exercices corrigés', duree: 980, ordre: 5, reserveeAbonnes: false, miniature: null, terminee: false, dernierePosition: 343 },
    { id: 4, titre: 'Continuité et prolongement', duree: 905, ordre: 4, reserveeAbonnes: true, miniature: null, terminee: false, dernierePosition: 0 },
  ],
  matiereNom: 'Mathématiques',
  classeNom: 'Terminale C',
  chapitreTitre: 'Chapitre 2 · Limites et continuité',
  planVideo: [
    { tempsSecondes: 0, titre: 'Introduction et rappels' },
    { tempsSecondes: 135, titre: 'Exercice 1 : formes indéterminées' },
    { tempsSecondes: 400, titre: 'Exercice 2 : prolongement par continuité' },
    { tempsSecondes: 665, titre: 'Exercice 3 : valeurs intermédiaires' },
    { tempsSecondes: 910, titre: 'Méthode à retenir' },
  ],
};

const COMMENTAIRES_DEMO: Commentaire[] = [
  {
    id: 1,
    texte: 'Explication très claire sur les formes indéterminées, merci beaucoup !',
    dateCommentaire: '2026-12-19T14:20:00',
    utilisateurId: 2,
    estAuteur: true,
    auteurNom: 'Aïcha Mballa',
  },
  {
    id: 2,
    texte: 'À 6 min 40, est-ce que le prolongement par continuité marche aussi si la limite est infinie ?',
    dateCommentaire: '2026-12-20T18:05:00',
    utilisateurId: 7,
    estAuteur: false,
    auteurNom: 'Junior Kamdem',
  },
];

export default function PageLectureVideo() {
  const { leconId } = useParams();
  const [searchParams] = useSearchParams();
  const idNumerique = Number(leconId || 1);
  const tParam = searchParams.get('t');

  const [lecon, setLecon] = useState<LeconDetails | null>(null);
  const [commentaires, setCommentaires] = useState<Commentaire[]>([]);
  const [modeDemo, setModeDemo] = useState(false);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [onglet, setOnglet] = useState<OngletActif>('description');
  const [tempsForce, setTempsForce] = useState<number | null>(
    tParam ? Number(tParam) : null
  );
  const [actionJaimeEnCours, setActionJaimeEnCours] = useState(false);

  useEffect(() => {
    let actif = true;
    setChargement(true);
    setErreur(null);
    setModeDemo(false);

    Promise.all([obtenirDetailsLecon(idNumerique), listerCommentaires(idNumerique)])
      .then(([details, liste]) => {
        if (!actif) return;
        setLecon(details);
        setCommentaires(liste);
      })
      .catch((err) => {
        if (!actif) return;
        setErreur(err instanceof Error ? err.message : 'Impossible de charger la leçon.');
      })
      .finally(() => {
        if (actif) setChargement(false);
      });

    return () => {
      actif = false;
    };
  }, [idNumerique]);

  const sauvegarderPosition = useCallback(
    (position: number) => {
      if (!lecon || modeDemo) return;
      enregistrerProgression(lecon.id, position).catch(() => {
        // La sauvegarde échouera silencieusement si l'utilisateur est hors ligne.
      });
    },
    [lecon, modeDemo]
  );

  const basculerJAime = async () => {
    if (!lecon || actionJaimeEnCours) return;
    if (modeDemo) {
      setLecon({
        ...lecon,
        aimeParMoi: !lecon.aimeParMoi,
        nombreJaimes: lecon.nombreJaimes + (lecon.aimeParMoi ? -1 : 1),
      });
      return;
    }

    setActionJaimeEnCours(true);
    try {
      const res = lecon.aimeParMoi
        ? await retirerJAime(lecon.id)
        : await aimerLecon(lecon.id);
      setLecon({ ...lecon, aimeParMoi: res.aime, nombreJaimes: res.nombreJaimes });
    } catch {
      // L'utilisateur doit être connecté pour aimer une leçon.
    } finally {
      setActionJaimeEnCours(false);
    }
  };

  const gererAjoutCommentaire = async (texte: string) => {
    if (!lecon) return;
    if (modeDemo) {
      const nouveau: Commentaire = {
        id: Date.now(),
        texte,
        dateCommentaire: new Date().toISOString(),
        utilisateurId: 2,
        estAuteur: true,
        auteurNom: 'Moi (aperçu)',
      };
      setCommentaires((prev) => [nouveau, ...prev]);
      return;
    }
    const cree = await ajouterCommentaire(lecon.id, texte);
    setCommentaires((prev) => [cree, ...prev]);
    setLecon({ ...lecon, nombreCommentaires: lecon.nombreCommentaires + 1 });
  };

  const gererSuppressionCommentaire = async (commentaireId: number) => {
    if (!lecon) return;
    if (modeDemo) {
      setCommentaires((prev) => prev.filter((c) => c.id !== commentaireId));
      return;
    }
    await supprimerCommentaire(lecon.id, commentaireId);
    setCommentaires((prev) => prev.filter((c) => c.id !== commentaireId));
    setLecon({ ...lecon, nombreCommentaires: Math.max(0, lecon.nombreCommentaires - 1) });
  };

  const gererSignalement = async (commentaireId: number, motif: string) => {
    if (modeDemo) return;
    await signalerCommentaire(commentaireId, motif);
  };

  if (chargement) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-pulse">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-4">
            <div className="aspect-video bg-slate-200 rounded-2xl" />
            <div className="h-7 w-2/3 bg-slate-200 rounded" />
          </div>
          <div className="lg:col-span-4 h-96 bg-slate-200 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (erreur && !lecon) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm space-y-3">
          <h1 className="text-xl font-bold text-slate-900">Impossible d&apos;ouvrir la lecture</h1>
          <p className="text-sm text-slate-600">{erreur}</p>
          <p className="text-xs text-slate-500">
            Vérifie que l&apos;API Spring Boot tourne sur le port 8080.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setModeDemo(true);
                setLecon(LECON_DEMO);
                setCommentaires(COMMENTAIRES_DEMO);
                setErreur(null);
              }}
              className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2.5 transition-colors"
            >
              Ouvrir l&apos;aperçu de démonstration
            </button>
            <Link
              to={`/eleve/lecons/${idNumerique}`}
              className="rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold px-4 py-2.5 transition-colors"
            >
              Retour aux détails
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!lecon) return null;

  const matiere = lecon.matiereNom || 'Mathématiques';
  const classe = lecon.classeNom || 'Terminale C';
  const chapitre = lecon.chapitreTitre || `Chapitre ${lecon.chapitreId}`;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
        {/* Fil d'Ariane */}
        <nav aria-label="Fil d'Ariane" className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-500 flex-wrap">
          <Link to="/eleve/catalogue" className="hover:text-blue-600 font-medium">
            Explorer
          </Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <span>{matiere}</span>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <Link to={`/eleve/lecons/${lecon.id}`} className="hover:text-blue-600 font-medium">
            {chapitre}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <span className="text-slate-900 font-semibold">Lecture</span>
        </nav>

        {/* Mise en page mode cinéma PC (2 colonnes) / empilée sur mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Colonne vidéo + onglets */}
          <div className="lg:col-span-8 space-y-5">
            <LecteurVideo
              src={lecon.fichierVideo}
              titre={lecon.titre}
              dureeTotale={lecon.duree}
              positionInitiale={lecon.progression?.dernierePosition ?? 0}
              termineeInitiale={Boolean(lecon.progression?.terminee)}
              tempsForce={tempsForce}
              onSauvegarderPosition={sauvegarderPosition}
            />

            {/* En-tête de la leçon + boutons d'action */}
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-5 space-y-4">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
                  {matiere}
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  {classe} · {chapitre} · Leçon {lecon.ordre ?? 1}
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 leading-tight">
                {lecon.titre}
              </h1>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-10 h-10 rounded-full bg-blue-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {initiales(lecon.enseignant)}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {lecon.enseignant || 'Équipe pédagogique Savoir+'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {formaterNombre(lecon.nombreVues)} vues · {formaterDateFr(lecon.datePublication)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={basculerJAime}
                    disabled={actionJaimeEnCours}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold border transition-colors ${
                      lecon.aimeParMoi
                        ? 'bg-blue-600 text-white border-blue-600 hover:bg-blue-700'
                        : 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${lecon.aimeParMoi ? 'fill-current' : ''}`} />
                    <span>J&apos;aime · {formaterNombre(lecon.nombreJaimes)}</span>
                  </button>

                  <Link
                    to="/eleve/ma-liste"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold px-4 py-2 transition-colors"
                  >
                    <Bookmark className="w-4 h-4" />
                    Plus tard
                  </Link>

                  <Link
                    to={`/eleve/lecons/${lecon.id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold px-3 py-2 transition-colors"
                    title="Retour à la fiche de la leçon"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span className="hidden sm:inline">Détails</span>
                  </Link>
                </div>
              </div>
            </div>

            {/* Onglets Description / Plan / Commentaires */}
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
              <div className="flex border-b border-slate-200 px-2 sm:px-4 overflow-x-auto">
                <button
                  type="button"
                  onClick={() => setOnglet('description')}
                  className={`px-4 py-3.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
                    onglet === 'description'
                      ? 'border-blue-600 text-blue-700'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Description
                </button>
                <button
                  type="button"
                  onClick={() => setOnglet('plan')}
                  className={`px-4 py-3.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
                    onglet === 'plan'
                      ? 'border-blue-600 text-blue-700'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Plan de la vidéo
                </button>
                <button
                  type="button"
                  onClick={() => setOnglet('commentaires')}
                  className={`px-4 py-3.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
                    onglet === 'commentaires'
                      ? 'border-blue-600 text-blue-700'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Commentaires ({commentaires.length})
                </button>
              </div>

              <div className="p-5 sm:p-6">
                {onglet === 'description' && (
                  <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed whitespace-pre-line">
                    {lecon.description || 'Aucune description disponible pour cette leçon.'}
                  </p>
                )}

                {onglet === 'plan' && (
                  <ul className="divide-y divide-slate-100">
                    {(lecon.planVideo || []).map((etape, idx) => (
                      <li key={idx}>
                        <button
                          type="button"
                          onClick={() => setTempsForce(etape.tempsSecondes)}
                          className="w-full flex items-center justify-between gap-4 py-3 px-2 rounded-xl hover:bg-slate-50 transition-colors text-left"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-semibold tabular-nums shrink-0">
                              {formaterDuree(etape.tempsSecondes)}
                            </span>
                            <span className="text-sm font-medium text-slate-800 truncate">
                              {etape.titre}
                            </span>
                          </div>
                          <Play className="w-3.5 h-3.5 text-slate-400 shrink-0 fill-current" />
                        </button>
                      </li>
                    ))}
                    {(!lecon.planVideo || lecon.planVideo.length === 0) && (
                      <li className="text-sm text-slate-500 py-4">
                        Le plan détaillé n&apos;est pas encore renseigné pour cette vidéo.
                      </li>
                    )}
                  </ul>
                )}

                {onglet === 'commentaires' && (
                  <SectionCommentaires
                    commentaires={commentaires}
                    onAjouter={gererAjoutCommentaire}
                    onSupprimer={gererSuppressionCommentaire}
                    onSignaler={gererSignalement}
                  />
                )}
              </div>
            </div>
          </div>

          {/* Barre latérale droite : liste des leçons du chapitre */}
          <aside className="lg:col-span-4 lg:sticky lg:top-6">
            <ListeLeconsChapitre
              lecons={lecon.autresLeconsChapitre}
              leconActiveId={lecon.id}
              matiereNom={matiere}
              chapitreTitre={chapitre}
              mode="lecture"
            />
          </aside>
        </div>
      </div>
    </div>
  );
}
