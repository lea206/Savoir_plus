import { BookOpenCheck, ChevronDown, ChevronUp, Download, FlaskConical, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext.tsx';
import {
  downloadExamSheet,
  EXAM_PAPERS,
  FORMULAS_AND_NOTIONS,
} from '../../data/learningContent.ts';
import type { UserPublic } from '../../types.ts';

interface WorkspaceExamsViewProps {
  user: UserPublic | null;
}

export function WorkspaceExamsView({ user }: WorkspaceExamsViewProps) {
  const { lang } = useLanguage();
  const [tab, setTab] = useState<'annales' | 'formules'>('annales');
  const [examFilter, setExamFilter] = useState<string>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [formulaQ, setFormulaQ] = useState('');
  const [formulaSubject, setFormulaSubject] = useState<string>('all');

  const userSystemIsEn = user?.systemeId === 'sys-en' || user?.systemeNom?.toLowerCase().includes('anglo');

  const examOptions = userSystemIsEn
    ? ['all', 'GCE O-Level', 'GCE A-Level', 'BEPC', 'Probatoire', 'Baccalauréat']
    : ['all', 'BEPC', 'Probatoire', 'Baccalauréat', 'GCE O-Level', 'GCE A-Level'];

  const filteredExams = useMemo(() => {
    return EXAM_PAPERS.filter((p) => examFilter === 'all' || p.exam === examFilter);
  }, [examFilter]);

  const subjects = useMemo(
    () => ['all', ...Array.from(new Set(FORMULAS_AND_NOTIONS.map((f) => f.subject)))],
    []
  );

  const filteredFormulas = useMemo(() => {
    const q = formulaQ.trim().toLowerCase();
    return FORMULAS_AND_NOTIONS.filter((item) => {
      if (formulaSubject !== 'all' && item.subject !== formulaSubject) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.expression.toLowerCase().includes(q) ||
        item.explanation.toLowerCase().includes(q) ||
        item.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [formulaQ, formulaSubject]);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-bold text-neutral-950 dark:text-white">
          {lang === 'en' ? 'Past Papers & Formulas' : 'Annales & Formules'}
        </h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          {lang === 'en'
            ? 'Solved BEPC, Probatoire, Bac, and GCE papers plus an instant formula lookup.'
            : 'Sujets corrigés BEPC, Probatoire, Bac et GCE, et mémo de formules instantané.'}
        </p>
      </div>

      {/* Clean underline tabs */}
      <div className="flex items-center gap-6 border-b border-neutral-200 dark:border-neutral-800">
        <button
          type="button"
          onClick={() => setTab('annales')}
          className={`inline-flex items-center gap-2 pb-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
            tab === 'annales'
              ? 'border-accent text-accent'
              : 'border-transparent text-neutral-500 hover:text-neutral-950 dark:hover:text-white'
          }`}
        >
          <BookOpenCheck className="h-4 w-4" />
          <span>{lang === 'en' ? 'Solved Past Papers' : 'Annales corrigées'}</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('formules')}
          className={`inline-flex items-center gap-2 pb-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
            tab === 'formules'
              ? 'border-accent text-accent'
              : 'border-transparent text-neutral-500 hover:text-neutral-950 dark:hover:text-white'
          }`}
        >
          <FlaskConical className="h-4 w-4" />
          <span>{lang === 'en' ? 'Formulas & Notions' : 'Formules & notions'}</span>
        </button>
      </div>

      {tab === 'annales' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            {examOptions.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setExamFilter(opt)}
                className={`min-h-[36px] rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  examFilter === opt
                    ? 'bg-neutral-950 dark:bg-white text-white dark:text-neutral-950'
                    : 'bg-neutral-100 dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-800'
                }`}
              >
                {opt === 'all' ? (lang === 'en' ? 'All exams' : 'Tous') : opt}
              </button>
            ))}
          </div>

          <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
            {filteredExams.map((paper) => {
              const isOpen = expandedId === paper.id;
              return (
                <article key={paper.id} className="py-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0 flex-1">
                      <p className="text-xs font-semibold text-accent">
                        {paper.exam} {paper.year} <span aria-hidden="true">·</span> {paper.subject}{' '}
                        <span aria-hidden="true">·</span>{' '}
                        <span className="text-neutral-500 font-normal">{paper.durationLabel}</span>
                      </p>
                      <h2 className="font-display text-base font-bold text-neutral-950 dark:text-white">
                        {paper.title}
                      </h2>
                      <p className="text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed pt-1">
                        {paper.statement}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => downloadExamSheet(paper, lang)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 px-3 py-2 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:border-accent hover:text-accent cursor-pointer shrink-0"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>{lang === 'en' ? 'Offline sheet' : 'Fiche hors ligne'}</span>
                    </button>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : paper.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline cursor-pointer"
                    >
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                      <span>
                        {isOpen
                          ? lang === 'en'
                            ? 'Hide worked solution'
                            : 'Masquer le corrigé'
                          : lang === 'en'
                            ? 'Show worked solution'
                            : 'Voir le corrigé détaillé'}
                      </span>
                    </button>

                    {isOpen && (
                      <ol className="mt-3 space-y-2 border-l-2 border-accent pl-4 text-sm text-neutral-700 dark:text-neutral-300">
                        {paper.solutionSteps.map((step, i) => (
                          <li key={i}>{step}</li>
                        ))}
                      </ol>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'formules' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
              <input
                type="search"
                value={formulaQ}
                onChange={(e) => setFormulaQ(e.target.value)}
                placeholder={
                  lang === 'en'
                    ? 'Search formula or concept (Ohm, Newton, quadratic...)'
                    : 'Rechercher une formule ou notion (Ohm, Newton, discriminant...)'
                }
                className="w-full min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111111] pl-10 pr-4 py-2 text-sm focus:border-accent focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {subjects.map((sub) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setFormulaSubject(sub)}
                  className={`min-h-[40px] rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    formulaSubject === sub
                      ? 'bg-neutral-950 dark:bg-white text-white dark:text-neutral-950'
                      : 'bg-neutral-100 dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300'
                  }`}
                >
                  {sub === 'all' ? (lang === 'en' ? 'All' : 'Toutes') : sub}
                </button>
              ))}
            </div>
          </div>

          {filteredFormulas.length === 0 ? (
            <p className="py-10 text-center text-sm text-neutral-500">
              {lang === 'en' ? 'No formula matched your search.' : 'Aucune formule trouvée.'}
            </p>
          ) : (
            <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
              {filteredFormulas.map((item) => (
                <article
                  key={item.id}
                  className="border-b border-neutral-200 dark:border-neutral-800 pb-4 space-y-2"
                >
                  <p className="text-xs text-neutral-500">
                    {item.subject} <span aria-hidden="true">·</span> {item.level}
                  </p>
                  <h3 className="font-display text-sm font-bold text-neutral-950 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="font-mono-num text-sm font-semibold text-accent break-words">
                    {item.expression}
                  </p>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                    {item.explanation}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
