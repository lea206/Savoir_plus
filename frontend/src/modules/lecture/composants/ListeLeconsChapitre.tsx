import { CheckCircle2, PlayCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { LeconResume } from '../types';
import { formaterDuree } from '../formatage';
import VignetteLecon from './VignetteLecon';

interface ListeLeconsChapitreProps {
  lecons: LeconResume[];
  leconActiveId: number;
  matiereNom?: string;
  symbole?: string;
  chapitreTitre?: string;
  mode?: 'details' | 'lecture';
}

export default function ListeLeconsChapitre({
  lecons,
  leconActiveId,
  matiereNom = 'Mathématiques',
  symbole,
  chapitreTitre = 'Chapitre',
  mode = 'lecture',
}: ListeLeconsChapitreProps) {
  const indexActif = lecons.findIndex((l) => l.id === leconActiveId);

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-sm sm:text-base font-semibold text-slate-900 truncate">
            {mode === 'details' ? 'Dans ce chapitre' : chapitreTitre}
          </h2>
          {lecons.length > 0 && (
            <p className="text-xs text-slate-500 mt-0.5">
              {mode === 'lecture' && indexActif >= 0
                ? `Leçon ${indexActif + 1} sur ${lecons.length}`
                : `${lecons.length} leçon${lecons.length > 1 ? 's' : ''} publiée${lecons.length > 1 ? 's' : ''}`}
            </p>
          )}
        </div>
        {mode === 'details' && (
          <Link
            to="/eleve/exploration"
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 shrink-0"
          >
            Tout voir
          </Link>
        )}
      </div>

      <ul className="divide-y divide-slate-100 max-h-[560px] overflow-y-auto">
        {lecons.map((lecon, idx) => {
          const estActive = lecon.id === leconActiveId;
          const cible = mode === 'details'
            ? `/eleve/lecons/${lecon.id}`
            : `/eleve/lecons/${lecon.id}/lecture`;

          return (
            <li key={lecon.id}>
              <Link
                to={cible}
                className={`flex items-start gap-3 px-4 py-3.5 transition-colors ${
                  estActive
                    ? 'bg-blue-50/75 hover:bg-blue-50'
                    : 'hover:bg-slate-50'
                }`}
              >
                <VignetteLecon
                  miniature={lecon.miniature}
                  symbole={symbole}
                  titre={lecon.titre}
                  duree={lecon.duree}
                  reserveeAbonnes={lecon.reserveeAbonnes}
                  taille="compacte"
                />

                <div className="min-w-0 flex-1">
                  <p
                    className={`text-sm font-medium leading-snug line-clamp-2 ${
                      estActive ? 'text-blue-700' : 'text-slate-900'
                    }`}
                  >
                    {lecon.titre}
                  </p>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5 flex-wrap">
                    <span>{matiereNom}</span>
                    <span>·</span>
                    <span>Leçon {lecon.ordre ?? idx + 1}</span>
                    {lecon.duree ? (
                      <>
                        <span>·</span>
                        <span className="tabular-nums">{formaterDuree(lecon.duree)}</span>
                      </>
                    ) : null}
                  </p>

                  <div className="mt-1.5 flex items-center gap-2">
                    {lecon.terminee ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Terminée
                      </span>
                    ) : estActive ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-700">
                        <PlayCircle className="w-3.5 h-3.5" />
                        En cours
                      </span>
                    ) : lecon.dernierePosition > 0 ? (
                      <span className="text-[11px] font-medium text-slate-500 tabular-nums">
                        Reprise à {formaterDuree(lecon.dernierePosition)}
                      </span>
                    ) : null}
                  </div>
                </div>
              </Link>
            </li>
          );
        })}

        {lecons.length === 0 && (
          <li className="px-5 py-6 text-sm text-slate-500 text-center">
            Aucune autre leçon dans ce chapitre.
          </li>
        )}
      </ul>
    </div>
  );
}
