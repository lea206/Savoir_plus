import { ChevronRight } from 'lucide-react';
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
  const activeMatName = matieresList.find((m) => m.id === catMatiereId)?.nom;
  const activeChapName = chapitresList.find((ch) => ch.id === catChapitreId)?.titre;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-neutral-950 dark:text-white">
            {t.workspace.catalogHeading}
          </h1>
          {/* Fil d'Ariane verrouillé sur Système / Cycle / Classe de l'utilisateur */}
          <nav
            aria-label="Fil d’Ariane"
            className="mt-2 flex flex-wrap items-center gap-1.5 text-xs font-medium text-neutral-500 dark:text-neutral-400"
          >
            <button
              type="button"
              onClick={() => {
                onSelectMatiere('');
                onSelectChapitre('');
                onChangePage(1);
              }}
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

        <button
          type="button"
          onClick={() => onNavigate('/app/profil')}
          className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141923] px-3 py-1.5 text-xs font-semibold text-neutral-700 dark:text-neutral-200 hover:border-accent cursor-pointer"
        >
          {t.workspace.modifyCycleClass}
        </button>
      </div>

      {/* Subject & Chapter selectors scoped strictly to the user's class */}
      <div className="grid gap-3 sm:grid-cols-2 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141923] p-4">
        <select
          aria-label={t.workspace.allSubjects}
          value={catMatiereId}
          onChange={(e) => {
            onSelectMatiere(e.target.value);
            onSelectChapitre('');
            onChangePage(1);
          }}
          className="rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-[#0B0E14] px-3 py-2 text-xs font-medium text-neutral-900 dark:text-white focus:border-accent focus:outline-none"
        >
          <option value="">{t.workspace.allSubjects}</option>
          {matieresList.map((m) => (
            <option key={m.id} value={m.id}>
              {m.nom}
            </option>
          ))}
        </select>

        <select
          aria-label={t.workspace.allChapters}
          value={catChapitreId}
          onChange={(e) => {
            onSelectChapitre(e.target.value);
            onChangePage(1);
          }}
          className="rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-[#0B0E14] px-3 py-2 text-xs font-medium text-neutral-900 dark:text-white focus:border-accent focus:outline-none"
        >
          <option value="">{t.workspace.allChapters}</option>
          {chapitresList.map((ch) => (
            <option key={ch.id} value={ch.id}>
              {ch.titre}
            </option>
          ))}
        </select>
      </div>

      {catLessons.length === 0 ? (
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141923] p-10 text-center text-sm text-neutral-500">
          {t.workspace.noCatalogMatch}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={catPage <= 1}
            onClick={() => onChangePage(catPage - 1)}
            className="rounded-lg border border-neutral-200 dark:border-neutral-800 px-3 py-1.5 text-xs font-semibold disabled:opacity-40 cursor-pointer"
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
            className="rounded-lg border border-neutral-200 dark:border-neutral-800 px-3 py-1.5 text-xs font-semibold disabled:opacity-40 cursor-pointer"
          >
            {t.common.next}
          </button>
        </div>
      )}
    </div>
  );
}
