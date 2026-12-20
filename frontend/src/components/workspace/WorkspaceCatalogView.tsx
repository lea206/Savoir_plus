import { ChevronRight, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext.tsx';
import type { Chapitre, LeconEnrichie, Matiere, UserPublic } from '../../types.ts';
import { LessonCard } from '../shared/LessonCard.tsx';

interface WorkspaceCatalogViewProps {
  user: UserPublic | null;
  matieresList: Matiere[];
  chapitresList: Chapitre[];
  catMatiereId: string;
  catChapitreId: string;
  catLessons: LeconEnrichie[];
  catPage: number;
  catTotalPages: number;
  onSelectMatiere: (id: string) => void;
  onSelectChapitre: (id: string) => void;
  onChangePage: (page: number) => void;
  onNavigate: (path: string) => void;
}

export function WorkspaceCatalogView({
  user,
  matieresList,
  chapitresList,
  catMatiereId,
  catChapitreId,
  catLessons,
  catPage,
  catTotalPages,
  onSelectMatiere,
  onSelectChapitre,
  onChangePage,
  onNavigate,
}: WorkspaceCatalogViewProps) {
  const { t } = useLanguage();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const activeMatName = matieresList.find((m) => m.id === catMatiereId)?.nom;
  const activeChapName = chapitresList.find((ch) => ch.id === catChapitreId)?.titre;
  const activeFilterCount = (catMatiereId ? 1 : 0) + (catChapitreId ? 1 : 0);

  const resetCatalogFilters = () => {
    onSelectMatiere('');
    onSelectChapitre('');
    onChangePage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-bold text-neutral-950 dark:text-white">
            {t.workspace.catalogHeading}
          </h1>
          {/* Fil d'Ariane verrouillé sur Système / Cycle / Classe de l'utilisateur */}
          <nav
            aria-label="Fil d’Ariane"
            className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs font-medium text-neutral-500 dark:text-neutral-400"
          >
            <button
              type="button"
              onClick={resetCatalogFilters}
              className="hover:text-accent cursor-pointer"
            >
              {user?.systemeNom} · {user?.cycleNom} · {user?.classeNom}
            </button>
            {activeMatName && (
              <>
                <ChevronRight className="h-3.5 w-3.5" />
                <button
                  type="button"
                  onClick={() => {
                    onSelectChapitre('');
                    onChangePage(1);
                  }}
                  className="hover:text-accent cursor-pointer"
                >
                  {activeMatName}
                </button>
              </>
            )}
            {activeChapName && (
              <>
                <ChevronRight className="h-3.5 w-3.5" />
                <span className="text-neutral-950 dark:text-white font-semibold">
                  {activeChapName}
                </span>
              </>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('/app/profil')}
            className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:text-accent cursor-pointer whitespace-nowrap px-2 py-2"
          >
            {t.workspace.modifyCycleClass}
          </button>

          <button
            type="button"
            aria-expanded={filtersOpen}
            onClick={() => setFiltersOpen((prev) => !prev)}
            className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filtersOpen || activeFilterCount > 0
                ? 'border-accent bg-accent text-white'
                : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111111] text-neutral-800 dark:text-neutral-200 hover:border-neutral-400 dark:hover:border-neutral-600'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4 shrink-0" />
            <span>{t.workspace.filterButton}</span>
            {activeFilterCount > 0 && (
              <span className="font-mono-num">· {activeFilterCount}</span>
            )}
          </button>
        </div>
      </div>

      {/* Expandable unboxed filter strip matching Home view */}
      {filtersOpen && (
        <div className="border-y border-neutral-200 dark:border-neutral-800 py-4 space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                {t.workspace.filterSubjectLabel}
              </span>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={resetCatalogFilters}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{t.workspace.resetFilters}</span>
                </button>
              )}
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
              <button
                type="button"
                onClick={() => {
                  onSelectMatiere('');
                  onSelectChapitre('');
                  onChangePage(1);
                }}
                className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  !catMatiereId
                    ? 'bg-neutral-950 dark:bg-white text-white dark:text-neutral-950'
                    : 'bg-neutral-100 dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-800'
                }`}
              >
                {t.workspace.allSubjects}
              </button>
              {matieresList.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    onSelectMatiere(m.id);
                    onSelectChapitre('');
                    onChangePage(1);
                  }}
                  className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    catMatiereId === m.id
                      ? 'bg-neutral-950 dark:bg-white text-white dark:text-neutral-950'
                      : 'bg-neutral-100 dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-800'
                  }`}
                >
                  {m.nom}
                </button>
              ))}
            </div>
          </div>

          <div className="max-w-sm space-y-1">
            <label className="block text-[11px] font-semibold text-neutral-500 dark:text-neutral-400">
              {t.workspace.filterChapterLabel}
            </label>
            <select
              aria-label={t.workspace.allChapters}
              value={catChapitreId}
              onChange={(e) => {
                onSelectChapitre(e.target.value);
                onChangePage(1);
              }}
              className="w-full min-h-[42px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-[#000000] px-3 py-2 text-xs font-medium text-neutral-900 dark:text-white focus:border-accent focus:outline-none"
            >
              <option value="">{t.workspace.allChapters}</option>
              {chapitresList.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  {ch.titre}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {catLessons.length === 0 ? (
        <div className="py-12 text-center space-y-3">
          <p className="text-sm text-neutral-500">{t.workspace.noCatalogMatch}</p>
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={resetCatalogFilters}
              className="inline-flex items-center gap-1.5 rounded-xl bg-neutral-950 dark:bg-white px-4 py-2 text-xs font-semibold text-white dark:text-neutral-950 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t.workspace.resetFilters}</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {catLessons.map((l) => (
            <LessonCard
              key={l.id}
              lesson={l}
              onOpen={(id) => onNavigate(`/app/lecon/${id}`)}
            />
          ))}
        </div>
      )}

      {catTotalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            type="button"
            disabled={catPage <= 1}
            onClick={() => onChangePage(catPage - 1)}
            className="min-h-[40px] rounded-xl border border-neutral-200 dark:border-neutral-800 px-3.5 py-1.5 text-xs font-semibold disabled:opacity-40 cursor-pointer"
          >
            {t.common.previous}
          </button>
          <span className="font-mono-num text-xs text-neutral-500">
            {catPage} / {catTotalPages}
          </span>
          <button
            type="button"
            disabled={catPage >= catTotalPages}
            onClick={() => onChangePage(catPage + 1)}
            className="min-h-[40px] rounded-xl border border-neutral-200 dark:border-neutral-800 px-3.5 py-1.5 text-xs font-semibold disabled:opacity-40 cursor-pointer"
          >
            {t.common.next}
          </button>
        </div>
      )}
    </div>
  );
}
