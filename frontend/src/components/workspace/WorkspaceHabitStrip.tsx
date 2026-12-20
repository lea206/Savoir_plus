import { CalendarClock, Flame, Play, Target } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext.tsx';
import type { LeconEnrichie, UserPublic } from '../../types.ts';
import {
  computeStreak,
  getLast7DaysStatus,
  getOfficialExamCountdown,
  getWeeklyActionCount,
  loadStudyHabits,
  setWeeklyGoalPreference,
  type StudyHabitState,
} from '../../utils/studyHabits.ts';
import { formatDuration } from '../shared/LessonCard.tsx';

interface WorkspaceHabitStripProps {
  user: UserPublic | null;
  recommendedLesson: LeconEnrichie | null;
  onNavigate: (path: string) => void;
}

const GOAL_OPTIONS = [3, 5, 7, 10];

export function WorkspaceHabitStrip({
  user,
  recommendedLesson,
  onNavigate,
}: WorkspaceHabitStripProps) {
  const { lang } = useLanguage();
  const [habits, setHabits] = useState<StudyHabitState>(() => loadStudyHabits());

  useEffect(() => {
    setHabits(loadStudyHabits());
  }, [user?.id]);

  const streak = computeStreak(habits.activeDates);
  const days = getLast7DaysStatus(habits.activeDates, lang);
  const weeklyDone = getWeeklyActionCount(habits);
  const goalPct = Math.min(100, Math.round((weeklyDone / Math.max(1, habits.weeklyGoal)) * 100));
  const exam = getOfficialExamCountdown(user?.classeNom || '', lang);

  const handleGoalChange = (nextGoal: number) => {
    const updated = setWeeklyGoalPreference(nextGoal);
    setHabits(updated);
  };

  const progressPct =
    recommendedLesson?.progression && recommendedLesson.duree > 0
      ? Math.min(
          100,
          Math.round((recommendedLesson.progression.dernierePosition / recommendedLesson.duree) * 100)
        )
      : 0;

  return (
    <section className="space-y-5">
      {/* Compact unboxed habit metrics separated by clean hairlines */}
      <div className="grid gap-5 sm:grid-cols-3 border-b border-neutral-200 dark:border-neutral-800 pb-5">
        {/* Streak + 7-day dots */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 dark:text-neutral-400">
              <Flame className={`h-4 w-4 ${streak > 0 ? 'text-amber-500' : 'text-neutral-400'}`} />
              <span>{lang === 'en' ? 'Revision streak' : 'Série de révision'}</span>
            </span>
            <span className="font-mono-num text-sm font-bold text-neutral-950 dark:text-white">
              {streak} {lang === 'en' ? 'd' : 'j'}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            {days.map((d) => (
              <div key={d.iso} className="flex flex-col items-center gap-1 flex-1">
                <span
                  className={`h-2 w-full rounded-full transition-colors ${
                    d.active
                      ? 'bg-accent'
                      : d.isToday
                        ? 'bg-neutral-300 dark:bg-neutral-700'
                        : 'bg-neutral-200/70 dark:bg-neutral-800/80'
                  }`}
                />
                <span className="text-[10px] font-medium text-neutral-400">{d.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Official exam countdown */}
        <div className="sm:border-l sm:border-neutral-200 sm:dark:border-neutral-800 sm:pl-5 space-y-1">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 dark:text-neutral-400">
            <CalendarClock className="h-4 w-4 text-accent" />
            <span>{exam.examName}</span>
          </span>
          <p className="font-display text-xl font-extrabold text-neutral-950 dark:text-white font-mono-num leading-tight">
            J−{exam.daysLeft}
          </p>
          <p className="text-[11px] text-neutral-500 truncate">{exam.targetDateLabel}</p>
        </div>

        {/* Weekly goal */}
        <div className="sm:border-l sm:border-neutral-200 sm:dark:border-neutral-800 sm:pl-5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 dark:text-neutral-400">
              <Target className="h-4 w-4 text-accent" />
              <span>{lang === 'en' ? 'Weekly goal' : 'Objectif semaine'}</span>
            </span>
            <select
              aria-label={lang === 'en' ? 'Weekly lesson goal' : 'Objectif hebdomadaire'}
              value={habits.weeklyGoal}
              onChange={(e) => handleGoalChange(Number(e.target.value))}
              className="rounded-md bg-transparent font-mono-num text-xs font-bold text-neutral-950 dark:text-white focus:outline-none cursor-pointer"
            >
              {GOAL_OPTIONS.map((g) => (
                <option key={g} value={g} className="bg-white dark:bg-[#111111]">
                  {weeklyDone} / {g}
                </option>
              ))}
            </select>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
            <div
              className="h-full bg-accent transition-all duration-300"
              style={{ width: `${goalPct}%` }}
            />
          </div>
          <p className="text-[11px] text-neutral-500">
            {goalPct >= 100
              ? lang === 'en'
                ? 'Weekly goal reached!'
                : 'Objectif atteint cette semaine !'
              : lang === 'en'
                ? 'Lessons & quizzes completed this week'
                : 'Leçons et QCM validés cette semaine'}
          </p>
        </div>
      </div>

      {/* Recommended Next Lesson editorial block */}
      {recommendedLesson && (
        <div className="group flex flex-col sm:flex-row items-start sm:items-center gap-4 -m-2 p-2 rounded-2xl transition-all duration-200 hover:bg-neutral-100/90 dark:hover:bg-[#11151F] hover:ring-1 hover:ring-neutral-200/90 dark:hover:ring-blue-500/25">
          <button
            type="button"
            onClick={() => onNavigate(`/app/lecon/${recommendedLesson.id}`)}
            className="relative aspect-video w-full sm:w-52 shrink-0 overflow-hidden rounded-xl bg-neutral-200 dark:bg-neutral-900 cursor-pointer"
          >
            <img
              src={recommendedLesson.miniature}
              alt={recommendedLesson.titre}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <span className="absolute bottom-2 right-2 rounded-md bg-black/80 px-1.5 py-0.5 font-mono-num text-[11px] font-semibold text-white">
              {formatDuration(recommendedLesson.duree)}
            </span>
            {progressPct > 0 && (
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/30">
                <div className="h-full bg-accent" style={{ width: `${progressPct}%` }} />
              </div>
            )}
          </button>

          <div className="min-w-0 flex-1 space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-accent">
              {progressPct > 0
                ? lang === 'en'
                  ? 'Continue where you left off'
                  : 'Reprendre où tu t’es arrêté'
                : lang === 'en'
                  ? 'Recommended next lesson'
                  : 'Prochaine leçon recommandée'}
            </p>
            <h2 className="font-display text-base sm:text-lg font-bold text-neutral-950 dark:text-white line-clamp-2">
              {recommendedLesson.titre}
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-400">
              {recommendedLesson.matiereNom} <span aria-hidden="true">·</span>{' '}
              {recommendedLesson.chapitreTitre}
            </p>
            <div className="pt-1.5">
              <button
                type="button"
                onClick={() => onNavigate(`/app/lecon/${recommendedLesson.id}`)}
                className="btn-sheen inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 fill-white" />
                <span>
                  {progressPct > 0
                    ? lang === 'en'
                      ? 'Resume lesson'
                      : 'Reprendre la leçon'
                    : lang === 'en'
                      ? 'Start lesson'
                      : 'Commencer la leçon'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
