import { CheckCircle2, HelpCircle, RotateCcw, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext.tsx';
import type { QuizQuestion } from '../../data/learningContent.ts';
import { loadStudyHabits, recordQuizResult } from '../../utils/studyHabits.ts';

interface LessonQuizPanelProps {
  lessonId: string;
  questions: QuizQuestion[];
  onQuizPassed?: (score: number, total: number) => void;
}

export function LessonQuizPanel({ lessonId, questions, onQuizPassed }: LessonQuizPanelProps) {
  const { lang } = useLanguage();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [bestScore, setBestScore] = useState<{ score: number; total: number; passed: boolean } | null>(
    null
  );

  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
    const saved = loadStudyHabits().quizScores[lessonId];
    setBestScore(saved || null);
  }, [lessonId]);

  const answeredCount = Object.keys(answers).length;
  const score = questions.reduce(
    (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
    0
  );
  const passed = questions.length > 0 && score / questions.length >= 0.6;

  const handleSubmit = () => {
    if (answeredCount < questions.length) return;
    setSubmitted(true);
    const nextState = recordQuizResult(lessonId, score, questions.length);
    const saved = nextState.quizScores[lessonId];
    if (saved) setBestScore(saved);
    if (onQuizPassed && passed) onQuizPassed(score, questions.length);
  };

  const handleRetry = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <section className="space-y-4 border-t border-neutral-200 dark:border-neutral-800 pt-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-5 w-5 text-accent" />
          <h2 className="font-display text-lg font-bold text-neutral-950 dark:text-white">
            {lang === 'en' ? 'Mini-quiz · Validate this lesson' : 'Mini-QCM · Valider le chapitre'}
          </h2>
        </div>

        {bestScore && (
          <span
            className={`inline-flex items-center gap-1.5 font-mono-num text-xs font-semibold ${
              bestScore.passed
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-neutral-500 dark:text-neutral-400'
            }`}
          >
            {bestScore.passed && <CheckCircle2 className="h-3.5 w-3.5" />}
            <span>
              {lang === 'en' ? 'Best:' : 'Meilleur :'} {bestScore.score}/{bestScore.total}
            </span>
          </span>
        )}
      </div>

      <div className="divide-y divide-neutral-200 dark:divide-neutral-800/80">
        {questions.map((q, idx) => {
          const picked = answers[q.id];
          const isCorrect = picked === q.correctIndex;
          return (
            <div key={q.id} className="py-4 space-y-2.5">
              <p className="text-sm font-semibold text-neutral-950 dark:text-white">
                <span className="font-mono-num text-accent mr-1.5">{idx + 1}.</span>
                {q.question}
              </p>

              <div className="grid gap-2 sm:grid-cols-2">
                {q.options.map((opt, optIdx) => {
                  const selected = picked === optIdx;
                  const revealCorrect = submitted && optIdx === q.correctIndex;
                  const revealWrong = submitted && selected && !isCorrect;

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={submitted}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                      className={`text-left rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm transition-colors cursor-pointer disabled:cursor-default ${
                        revealCorrect
                          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-semibold'
                          : revealWrong
                            ? 'border-red-500 bg-red-500/10 text-red-700 dark:text-red-300'
                            : selected
                              ? 'border-accent bg-accent/10 text-neutral-950 dark:text-white font-semibold'
                              : 'border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:border-neutral-400 dark:hover:border-neutral-600'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <p
                  className={`flex items-start gap-1.5 text-xs pt-1 ${
                    isCorrect
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-amber-600 dark:text-amber-400'
                  }`}
                >
                  {isCorrect ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  )}
                  <span>{q.explanation}</span>
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        {!submitted ? (
          <>
            <span className="text-xs text-neutral-500 font-mono-num">
              {answeredCount} / {questions.length}{' '}
              {lang === 'en' ? 'answered' : 'répondues'}
            </span>
            <button
              type="button"
              disabled={answeredCount < questions.length}
              onClick={handleSubmit}
              className="rounded-xl bg-accent px-5 py-2.5 text-xs font-semibold text-white hover:bg-accent-hover disabled:opacity-40 cursor-pointer"
            >
              {lang === 'en' ? 'Check answers' : 'Valider le QCM'}
            </button>
          </>
        ) : (
          <>
            <p className="text-sm font-bold text-neutral-950 dark:text-white">
              <span className="font-mono-num text-accent">
                {score}/{questions.length}
              </span>{' '}
              —{' '}
              {passed
                ? lang === 'en'
                  ? 'Great work! Chapter validated.'
                  : 'Bravo ! Chapitre validé.'
                : lang === 'en'
                  ? 'Review the explanation above and try again.'
                  : 'Relis les explications ci-dessus et réessaie.'}
            </p>
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 px-4 py-2 text-xs font-semibold text-neutral-800 dark:text-neutral-200 hover:border-accent cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{lang === 'en' ? 'Retry' : 'Recommencer'}</span>
            </button>
          </>
        )}
      </div>
    </section>
  );
}
