import {
  FolderTree,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext.tsx';
import type { Chapitre, LeconEnrichie, Matiere, UserPublic } from '../../types.ts';
import { LessonCard } from '../shared/LessonCard.tsx';

export type SearchAccessFilter = '' | 'gratuit' | 'abonne';
export type SearchProgressFilter = '' | 'en_cours' | 'terminees';
export type SearchSortOption = 'recent' | 'populaire' | 'duree_asc' | 'duree_desc';

interface WorkspaceHomeViewProps {
  user: UserPublic | null;
  enCours: LeconEnrichie[];
  classMatieres: Matiere[];
  searchQ: string;
  searchMatiereId: string;
  searchChapitreId: string;
  searchAccess: SearchAccessFilter;
  searchProgress: SearchProgressFilter;
  searchSort: SearchSortOption;
  searchChapitres: Chapitre[];
  searchResults: LeconEnrichie[];
  searchTotal: number;
  searchPage: number;
  searchTotalPages: number;
  onChangeSearchQ: (q: string) => void;
  onChangeMatiere: (id: string) => void;
  onChangeChapitre: (id: string) => void;
  onChangeAccess: (val: SearchAccessFilter) => void;
  onChangeProgress: (val: SearchProgressFilter) => void;
  onChangeSort: (val: SearchSortOption) => void;
  onChangePage: (page: number) => void;
  onResetFilters: () => void;
  onNavigate: (path: string) => void;
}

export function WorkspaceHomeView({
  user,
  enCours,
  classMatieres,
  searchQ,
  searchMatiereId,
  searchChapitreId,
  searchAccess,
  searchProgress,
  searchSort,
  searchChapitres,
  searchResults,
  searchTotal,
  searchPage,
  searchTotalPages,
  onChangeSearchQ,
  onChangeMatiere,
  onChangeChapitre,
  onChangeAccess,
  onChangeProgress,
  onChangeSort,
  onChangePage,
  onResetFilters,
  onNavigate,
}: WorkspaceHomeViewProps) {
  const { t } = useLanguage();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const activeFilterCount =
    (searchMatiereId ? 1 : 0) +
    (searchChapitreId ? 1 : 0) +
    (searchAccess ? 1 : 0) +
    (searchProgress ? 1 : 0) +
    (searchSort !== 'recent' ? 1 : 0);

  const isSearchingOrFiltering = Boolean(searchQ.trim()) || activeFilterCount > 0;

  return (
    <div className="space-y-6">
      {/* Desktop Hero Banner adapted to user's system, cycle, and class */}
      <div className="hidden lg:flex rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141923] p-7 items-center justify-between gap-6">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-accent">
            {user?.systemeNom} · {user?.cycleNom} · {user?.classeNom}
          </p>
          <h1 className="font-display text-2xl font-bold text-neutral-950 dark:text-white">
            {t.workspace.hello} {user?.prenom}, {t.workspace.readyToStudy}
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            {t.workspace.homeSubtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('/app/catalogue')}
          className="btn-sheen inline-flex items-center gap-2 rounded-xl bg-neutral-950 dark:bg-white px-4 py-2.5 text-xs font-semibold text-white dark:text-neutral-950 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <FolderTree className="h-4 w-4" />
          <span>{t.workspace.browseCatalog}</span>
        </button>
      </div>

      {/* Integrated Responsive Search + Filter Toolbar */}
      <section aria-label={t.workspace.searchHeading} className="space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="relative flex-1 min-w-0">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
            <input
              type="search"
              value={searchQ}
              onChange={(e) => {
                onChangeSearchQ(e.target.value);
                onChangePage(1);
              }}
              placeholder={t.workspace.searchInputPlaceholder}
              className="w-full min-h-[44px] rounded-2xl lg:rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141923] pl-10 pr-10 py-2.5 text-sm text-neutral-950 dark:text-white placeholder:text-neutral-400 focus:border-accent focus:outline-none"
            />
            {searchQ && (
              <button
                type="button"
                onClick={() => {
                  onChangeSearchQ('');
                  onChangePage(1);
                }}
                aria-label={t.workspace.clearSearchAria}
                className="absolute right-2 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            aria-expanded={filtersOpen}
            onClick={() => setFiltersOpen((prev) => !prev)}
            className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl lg:rounded-xl border px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filtersOpen || activeFilterCount > 0
                ? 'border-accent bg-accent text-white'
                : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141923] text-neutral-800 dark:text-neutral-200 hover:border-neutral-400 dark:hover:border-neutral-600'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4 shrink-0" />
            <span>{t.workspace.filterButton}</span>
            {activeFilterCount > 0 && (
              <span className="font-mono-num">· {activeFilterCount}</span>
            )}
          </button>
        </div>

        {/* Expandable Filter Panel */}
        {filtersOpen && (
          <div className="rounded-3xl lg:rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141923] p-4 sm:p-5 space-y-4">
            {/* Subject Quick Filter Buttons */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                  {t.workspace.filterSubjectLabel}
                </span>
                {isSearchingOrFiltering && (
                  <button
                    type="button"
                    onClick={onResetFilters}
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
                    onChangeMatiere('');
                    onChangeChapitre('');
                    onChangePage(1);
                  }}
                  className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    !searchMatiereId
                      ? 'bg-neutral-950 dark:bg-white text-white dark:text-neutral-950'
                      : 'bg-neutral-100 dark:bg-[#0B0E14] text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-800'
                  }`}
                >
                  {t.workspace.allSubjects}
                </button>
                {classMatieres.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      onChangeMatiere(m.id);
                      onChangeChapitre('');
                      onChangePage(1);
                    }}
                    className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      searchMatiereId === m.id
                        ? 'bg-neutral-950 dark:bg-white text-white dark:text-neutral-950'
                        : 'bg-neutral-100 dark:bg-[#0B0E14] text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-800'
                    }`}
                  >
                    {m.nom}
                  </button>
                ))}
              </div>
            </div>

            {/* Granular Select Filters */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 pt-1 border-t border-neutral-100 dark:border-neutral-800/80">
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-neutral-500 dark:text-neutral-400">
                  {t.workspace.filterChapterLabel}
                </label>
                <select
                  aria-label={t.workspace.allChapters}
                  value={searchChapitreId}
                  onChange={(e) => {
                    onChangeChapitre(e.target.value);
                    onChangePage(1);
                  }}
                  className="w-full min-h-[42px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-[#0B0E14] px-3 py-2 text-xs font-medium text-neutral-900 dark:text-white focus:border-accent focus:outline-none"
                >
                  <option value="">{t.workspace.allChapters}</option>
                  {searchChapitres.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      {ch.titre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-neutral-500 dark:text-neutral-400">
                  {t.workspace.filterAccessLabel}
                </label>
                <select
                  aria-label={t.workspace.filterAccessLabel}
                  value={searchAccess}
                  onChange={(e) => {
                    onChangeAccess(e.target.value as SearchAccessFilter);
                    onChangePage(1);
                  }}
                  className="w-full min-h-[42px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-[#0B0E14] px-3 py-2 text-xs font-medium text-neutral-900 dark:text-white focus:border-accent focus:outline-none"
                >
                  <option value="">{t.workspace.filterAccessAll}</option>
                  <option value="gratuit">{t.workspace.filterAccessFree}</option>
                  <option value="abonne">{t.workspace.filterAccessSub}</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-neutral-500 dark:text-neutral-400">
                  {t.workspace.filterProgressLabel}
                </label>
                <select
                  aria-label={t.workspace.filterProgressLabel}
                  value={searchProgress}
                  onChange={(e) => {
                    onChangeProgress(e.target.value as SearchProgressFilter);
                    onChangePage(1);
                  }}
                  className="w-full min-h-[42px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-[#0B0E14] px-3 py-2 text-xs font-medium text-neutral-900 dark:text-white focus:border-accent focus:outline-none"
                >
                  <option value="">{t.workspace.filterProgressAll}</option>
                  <option value="en_cours">{t.workspace.filterProgressInProgress}</option>
                  <option value="terminees">{t.workspace.filterProgressCompleted}</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-neutral-500 dark:text-neutral-400">
                  {t.workspace.filterSortLabel}
                </label>
                <select
                  aria-label={t.workspace.filterSortLabel}
                  value={searchSort}
                  onChange={(e) => {
                    onChangeSort(e.target.value as SearchSortOption);
                    onChangePage(1);
                  }}
                  className="w-full min-h-[42px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-[#0B0E14] px-3 py-2 text-xs font-medium text-neutral-900 dark:text-white focus:border-accent focus:outline-none"
                >
                  <option value="recent">{t.workspace.sortRecent}</option>
                  <option value="populaire">{t.workspace.sortPopular}</option>
                  <option value="duree_asc">{t.workspace.sortShort}</option>
                  <option value="duree_desc">{t.workspace.sortLong}</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Resume Watching (shown when not actively filtering/searching so results stay immediate) */}
      {!isSearchingOrFiltering && enCours.length > 0 && (
        <section className="space-y-3.5">
          <h2 className="font-display text-base sm:text-lg font-bold text-neutral-950 dark:text-white">
            {t.workspace.resumeWatching}
          </h2>
          <div className="flex gap-3.5 overflow-x-auto snap-x snap-mandatory pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-3 lg:overflow-visible">
            {enCours.map((l) => (
              <div key={l.id} className="min-w-[265px] sm:min-w-[290px] lg:min-w-0 shrink-0 snap-start">
                <LessonCard lesson={l} onOpen={(id) => onNavigate(`/app/lecon/${id}`)} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Search Results / Class Lessons Section */}
      <section className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base sm:text-lg font-bold text-neutral-950 dark:text-white">
            {isSearchingOrFiltering
              ? t.workspace.resultsCount.replace('{count}', String(searchTotal))
              : `${t.workspace.classLessons} · ${user?.classeNom}`}
          </h2>
          {isSearchingOrFiltering && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t.workspace.resetFilters}</span>
            </button>
          )}
        </div>

        {searchResults.length === 0 ? (
          <div className="rounded-3xl lg:rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141923] p-8 text-center space-y-3">
            <p className="text-sm text-neutral-500">
              {isSearchingOrFiltering ? t.workspace.noSearchResults : t.workspace.noLessonsInClass}
            </p>
            {isSearchingOrFiltering && (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex items-center gap-1.5 rounded-xl bg-neutral-950 dark:bg-white px-4 py-2 text-xs font-semibold text-white dark:text-neutral-950 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{t.workspace.resetFilters}</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {searchResults.map((l) => (
              <LessonCard
                key={l.id}
                lesson={l}
                onOpen={(id) => onNavigate(`/app/lecon/${id}`)}
              />
            ))}
          </div>
        )}

        {searchTotalPages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-2">
            <button
              type="button"
              disabled={searchPage <= 1}
              onClick={() => onChangePage(searchPage - 1)}
              className="min-h-[40px] rounded-xl border border-neutral-200 dark:border-neutral-800 px-3.5 py-1.5 text-xs font-semibold disabled:opacity-40 cursor-pointer"
            >
              {t.common.previous}
            </button>
            <span className="font-mono-num text-xs text-neutral-500">
              {searchPage} / {searchTotalPages}
            </span>
            <button
              type="button"
              disabled={searchPage >= searchTotalPages}
              onClick={() => onChangePage(searchPage + 1)}
              className="min-h-[40px] rounded-xl border border-neutral-200 dark:border-neutral-800 px-3.5 py-1.5 text-xs font-semibold disabled:opacity-40 cursor-pointer"
            >
              {t.common.next}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
