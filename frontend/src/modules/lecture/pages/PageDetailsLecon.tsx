// Écran 13 des maquettes : Détails d'une leçon (version PC + responsive)
// Module lecture — Mvesso-André
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  Download,
  Eye,
  FileText,
  Heart,
  Play,
  Share2,
} from 'lucide-react';
import { adresseApi } from '@/src/socle/api/client';
import BoutonPlusTard from '@/src/modules/recherche-liste/composants/BoutonPlusTard';
import { obtenirDetailsLecon } from '../api';
import type { LeconDetails } from '../types';
import {
  formaterDateFr,
  formaterDuree,
  formaterDureeLongue,
  formaterNombre,
  formaterTailleFichier,
  initiales,
  pourcentageProgression,
} from '../formatage';
import VignetteLecon from '../composants/VignetteLecon';
import ListeLeconsChapitre from '../composants/ListeLeconsChapitre';

export default function PageDetailsLecon() {
  const { leconId } = useParams();
  const navigate = useNavigate();
  const idNumerique = Number(leconId || 1);

  const [lecon, setLecon] = useState<LeconDetails | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [messagePartage, setMessagePartage] = useState<string | null>(null);

  useEffect(() => {
    let actif = true;
    setChargement(true);
    setErreur(null);

    obtenirDetailsLecon(idNumerique)
      .then((donnees) => {
        if (actif) setLecon(donnees);
      })
      .catch((err) => {
        if (actif) {
          setErreur(err instanceof Error ? err.message : 'Impossible de charger cette leçon.');
        }
      })
      .finally(() => {
        if (actif) setChargement(false);
      });

    return () => {
      actif = false;
    };
  }, [idNumerique]);

  const copierLien = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    setMessagePartage('Lien copié dans le presse-papiers.');
    window.setTimeout(() => setMessagePartage(null), 2500);
  };

  if (chargement) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-pulse space-y-6">
        <div className="h-4 w-56 bg-slate-200 rounded" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-4">
            <div className="aspect-video bg-slate-200 rounded-2xl" />
            <div className="h-8 w-3/4 bg-slate-200 rounded" />
            <div className="h-24 w-full bg-slate-200 rounded-xl" />
          </div>
          <div className="lg:col-span-4 space-y-4">
            <div className="h-48 bg-slate-200 rounded-2xl" />
            <div className="h-64 bg-slate-200 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (erreur && !lecon) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm space-y-3">
          <h1 className="text-xl font-bold text-slate-900">Leçon indisponible</h1>
          <p className="text-sm text-slate-600">{erreur}</p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <Link
              to="/eleve/exploration"
              className="rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold px-4 py-2.5 transition-colors"
            >
              Retour au catalogue
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!lecon) return null;

  const matiere = lecon.matiereNom ?? '';
  const classe = lecon.classeNom ?? '';
  const chapitre = lecon.chapitreTitre || `Chapitre ${lecon.chapitreId}`;
  const positionReprise = lecon.progression?.dernierePosition ?? 0;
  const pct = pourcentageProgression(positionReprise, lecon.duree);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Fil d'Ariane */}
        <nav aria-label="Fil d'Ariane" className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-500 flex-wrap">
          <Link to="/eleve/exploration" className="hover:text-blue-600 font-medium">
            Explorer
          </Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <span>{matiere}</span>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <span>{chapitre}</span>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <span className="text-slate-900 font-semibold truncate max-w-[240px] sm:max-w-none">
            {lecon.titre}
          </span>
        </nav>

        {/* Grille PC 2 colonnes / empilée sur mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Colonne principale */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
              <button
                type="button"
                onClick={() => navigate(`/eleve/lecons/${lecon.id}/lecture`)}
                className="block w-full text-left"
                aria-label="Lancer la lecture de la leçon"
              >
                <VignetteLecon
                  miniature={lecon.miniature}
                  symbole={lecon.matiereSymbole}
                  titre={lecon.titre}
                  duree={lecon.duree}
                  reserveeAbonnes={lecon.reserveeAbonnes}
                  taille="grande"
                />
              </button>

              <div className="p-5 sm:p-6 space-y-4">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
                    {matiere}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                    {classe}
                  </span>
                  {lecon.reserveeAbonnes ? (
                    <span className="px-2.5 py-1 rounded-full bg-slate-900 text-white text-xs font-semibold">
                      Abonnés
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
                      Gratuite
                    </span>
                  )}
                </div>

                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 leading-tight">
                  {lecon.titre}
                </h1>

                <div className="flex items-center gap-x-5 gap-y-2 flex-wrap text-xs sm:text-sm text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-slate-400" />
                    {formaterDureeLongue(lecon.duree)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Eye className="w-4 h-4 text-slate-400" />
                    {formaterNombre(lecon.nombreVues)} vues
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Heart className={`w-4 h-4 ${lecon.aimeParMoi ? 'text-blue-600 fill-blue-600' : 'text-slate-400'}`} />
                    {formaterNombre(lecon.nombreJaimes)} J&apos;aime
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    {formaterDateFr(lecon.datePublication)}
                  </span>
                </div>

                {lecon.description && (
                  <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed pt-1">
                    {lecon.description}
                  </p>
                )}

                {/* Actions, comme sur la maquette 13 */}
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <Link
                    to={`/eleve/lecons/${lecon.id}/lecture`}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-3 shadow-sm transition-colors"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    {positionReprise > 0 && !lecon.progression?.terminee
                      ? `Reprendre (${formaterDuree(positionReprise)})`
                      : 'Regarder la leçon'}
                  </Link>
                  <BoutonPlusTard leconId={lecon.id} className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold px-4 py-3" />
                  <button
                    type="button"
                    onClick={copierLien}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold px-4 py-3"
                  >
                    <Share2 className="w-4 h-4" />
                    Partager
                  </button>
                </div>
                {messagePartage && <p className="text-xs text-emerald-700 font-medium" role="status">{messagePartage}</p>}
                {lecon.progression && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 font-medium">Ta progression</span>
                      <span className="font-semibold text-slate-800 tabular-nums">
                        {lecon.progression.terminee ? 'Terminée' : `${pct} %`}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${lecon.progression.terminee ? 'bg-emerald-500' : 'bg-blue-600'}`}
                        style={{ width: `${lecon.progression.terminee ? 100 : pct}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Objectifs */}
            {lecon.objectifs.length > 0 && (
              <section className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-5 sm:p-6 space-y-4">
                <h2 className="text-base sm:text-lg font-bold text-slate-900">
                  Ce que tu vas apprendre
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {lecon.objectifs.map((obj, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <CheckCircle2 className="w-4.5 h-4.5 text-blue-600 shrink-0 mt-0.5" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Plan de la vidéo */}
            {lecon.planVideo && lecon.planVideo.length > 0 && (
              <section className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base sm:text-lg font-bold text-slate-900">
                    Plan de la vidéo
                  </h2>
                  <span className="text-xs font-medium text-slate-500">
                    {lecon.planVideo.length} parties
                  </span>
                </div>
                <ul className="divide-y divide-slate-100">
                  {lecon.planVideo.map((etape, idx) => (
                    <li key={idx}>
                      <Link
                        to={`/eleve/lecons/${lecon.id}/lecture?t=${etape.tempsSecondes}`}
                        className="flex items-center justify-between gap-4 py-3 hover:bg-slate-50 px-2 rounded-xl transition-colors group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-semibold tabular-nums shrink-0">
                            {formaterDuree(etape.tempsSecondes)}
                          </span>
                          <span className="text-sm text-slate-800 font-medium truncate">
                            {etape.titre}
                          </span>
                        </div>
                        <Play className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 shrink-0 fill-current" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          {/* Colonne latérale PC (sticky) */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-6">
            {/* Enseignant */}
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-5 space-y-3">
              <h2 className="text-sm font-bold text-slate-900">Enseignant</h2>
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-full bg-blue-900 text-white text-sm font-bold flex items-center justify-center shrink-0">
                  {initiales(lecon.enseignant)}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {lecon.enseignant || 'Équipe pédagogique Savoir+'}
                  </p>
                  <p className="text-xs text-slate-500">Professeur de {matiere}</p>
                </div>
              </div>
            </div>

            {/* Ressources jointes */}
            {lecon.fichiersJoints.length > 0 && (
              <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-5 space-y-3">
                <h2 className="text-sm font-bold text-slate-900">Ressources</h2>
                <ul className="space-y-2.5">
                  {lecon.fichiersJoints.map((f) => (
                    <li key={f.id}>
                      <a
                        href={f.chemin ? adresseApi(f.chemin) : '/eleve/acces-abonnes'}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 hover:border-blue-300 hover:bg-blue-50/40 px-3.5 py-2.5 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-9 h-9 rounded-lg bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                            <FileText className="w-4 h-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-800 truncate">{f.nom}</p>
                            <p className="text-xs text-slate-500">PDF · {formaterTailleFichier(f.taille)}</p>
                          </div>
                        </div>
                        <Download className="w-4 h-4 text-slate-400 shrink-0" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Autres leçons du chapitre */}
            <ListeLeconsChapitre
              lecons={lecon.autresLeconsChapitre}
              leconActiveId={lecon.id}
              matiereNom={matiere}
              symbole={lecon.matiereSymbole}
              chapitreTitre={chapitre}
              mode="details"
            />
          </aside>
        </div>
      </div>
    </div>
  );
}
