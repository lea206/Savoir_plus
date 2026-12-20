export type VideoQuality = '360p' | '480p' | '720p';
export type PlaybackSpeed = 0.75 | 1 | 1.25 | 1.5 | 2;

export interface StudyHabitState {
  activeDates: string[]; // YYYY-MM-DD in local time
  weeklyGoal: number;
  weeklyActions: { date: string; key: string }[]; // unique lesson/quiz actions
  quizScores: Record<string, { score: number; total: number; passed: boolean; date: string }>;
}

const HABITS_KEY = 'savoirplus_study_habits_v1';
const QUALITY_KEY = 'savoirplus_video_quality';
const SPEED_KEY = 'savoirplus_video_speed';
const AUDIO_KEY = 'savoirplus_audio_mode';

function todayIso(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function isoOffset(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const DEFAULT_HABITS: StudyHabitState = {
  activeDates: [],
  weeklyGoal: 5,
  weeklyActions: [],
  quizScores: {},
};

export function loadStudyHabits(): StudyHabitState {
  try {
    const raw = localStorage.getItem(HABITS_KEY);
    if (!raw) return { ...DEFAULT_HABITS };
    const parsed = JSON.parse(raw) as Partial<StudyHabitState>;
    return {
      activeDates: Array.isArray(parsed.activeDates) ? parsed.activeDates : [],
      weeklyGoal: typeof parsed.weeklyGoal === 'number' ? parsed.weeklyGoal : 5,
      weeklyActions: Array.isArray(parsed.weeklyActions) ? parsed.weeklyActions : [],
      quizScores: parsed.quizScores && typeof parsed.quizScores === 'object' ? parsed.quizScores : {},
    };
  } catch {
    return { ...DEFAULT_HABITS };
  }
}

export function saveStudyHabits(state: StudyHabitState): void {
  try {
    localStorage.setItem(HABITS_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function recordStudyAction(actionKey: string): StudyHabitState {
  const state = loadStudyHabits();
  const today = todayIso();
  if (!state.activeDates.includes(today)) {
    state.activeDates = [...state.activeDates, today].slice(-90);
  }
  if (!state.weeklyActions.some((a) => a.key === actionKey && a.date === today)) {
    state.weeklyActions = [...state.weeklyActions, { date: today, key: actionKey }].slice(-120);
  }
  saveStudyHabits(state);
  return state;
}

export function recordQuizResult(lessonId: string, score: number, total: number): StudyHabitState {
  const state = loadStudyHabits();
  const today = todayIso();
  const passed = total > 0 && score / total >= 0.6;
  state.quizScores[lessonId] = { score, total, passed, date: today };
  if (!state.activeDates.includes(today)) {
    state.activeDates = [...state.activeDates, today].slice(-90);
  }
  if (!state.weeklyActions.some((a) => a.key === `quiz:${lessonId}` && a.date === today)) {
    state.weeklyActions = [...state.weeklyActions, { date: today, key: `quiz:${lessonId}` }].slice(-120);
  }
  saveStudyHabits(state);
  return state;
}

export function setWeeklyGoalPreference(goal: number): StudyHabitState {
  const state = loadStudyHabits();
  state.weeklyGoal = Math.min(20, Math.max(1, Math.round(goal)));
  saveStudyHabits(state);
  return state;
}

export function computeStreak(activeDates: string[]): number {
  const set = new Set(activeDates);
  let streak = 0;
  // Allow streak to stay alive if studied today OR yesterday
  let startOffset = set.has(todayIso()) ? 0 : set.has(isoOffset(1)) ? 1 : -1;
  if (startOffset === -1) return 0;
  while (set.has(isoOffset(startOffset))) {
    streak += 1;
    startOffset += 1;
  }
  return streak;
}

export function getLast7DaysStatus(activeDates: string[], lang: 'fr' | 'en') {
  const set = new Set(activeDates);
  const labelsFr = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
  const labelsEn = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const days: { iso: string; label: string; active: boolean; isToday: boolean }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = isoOffset(i);
    days.push({
      iso,
      label: (lang === 'en' ? labelsEn : labelsFr)[d.getDay()],
      active: set.has(iso),
      isToday: i === 0,
    });
  }
  return days;
}

export function getWeeklyActionCount(state: StudyHabitState): number {
  const d = new Date();
  const dayOfWeek = (d.getDay() + 6) % 7; // Monday = 0
  const monday = new Date(d);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(d.getDate() - dayOfWeek);
  const mondayIso = `${monday.getFullYear()}-${String(monday.getMonth() + 1).padStart(2, '0')}-${String(monday.getDate()).padStart(2, '0')}`;
  const uniqueKeys = new Set(
    state.weeklyActions.filter((a) => a.date >= mondayIso).map((a) => a.key)
  );
  return uniqueKeys.size;
}

export interface ExamCountdownInfo {
  examName: string;
  daysLeft: number;
  targetDateLabel: string;
}

export function getOfficialExamCountdown(classeNom: string, lang: 'fr' | 'en'): ExamCountdownInfo {
  const norm = classeNom.toLowerCase();
  let examName = lang === 'en' ? 'Term Exam' : 'Examen de trimestre';
  let month = 5; // June (0-indexed)
  let day = 15;

  if (norm.includes('3e')) {
    examName = 'BEPC';
    month = 5;
    day = 2;
  } else if (norm.includes('1re') || norm.includes('première') || norm.includes('premiere')) {
    examName = 'Probatoire';
    month = 5;
    day = 8;
  } else if (norm.includes('tle') || norm.includes('terminale')) {
    examName = 'Baccalauréat';
    month = 5;
    day = 15;
  } else if (norm.includes('form 5') || norm === 'f5') {
    examName = 'GCE O-Level';
    month = 4; // May
    day = 26;
  } else if (norm.includes('upper sixth') || norm.includes('us')) {
    examName = 'GCE A-Level';
    month = 5; // June
    day = 2;
  } else if (norm.includes('lower sixth') || norm.includes('ls')) {
    examName = lang === 'en' ? 'Lower Sixth Mock' : 'Examen blanc LS';
    month = 5;
    day = 10;
  } else if (norm.includes('6e') || norm.includes('5e') || norm.includes('4e') || norm.includes('2nde')) {
    examName = lang === 'en' ? 'Final Promotion Exam' : 'Compo de fin d’année';
    month = 4;
    day = 25;
  } else {
    examName = lang === 'en' ? 'End-of-Year Exam' : 'Examen de fin d’année';
    month = 4;
    day = 28;
  }

  const now = new Date();
  let target = new Date(now.getFullYear(), month, day, 8, 0, 0);
  if (target.getTime() <= now.getTime()) {
    target = new Date(now.getFullYear() + 1, month, day, 8, 0, 0);
  }
  const diffMs = target.getTime() - now.getTime();
  const daysLeft = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
  const targetDateLabel = target.toLocaleDateString(lang === 'en' ? 'en-GB' : 'fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  return { examName, daysLeft, targetDateLabel };
}

export function getSavedQuality(): VideoQuality {
  try {
    const q = localStorage.getItem(QUALITY_KEY);
    if (q === '360p' || q === '480p' || q === '720p') return q;
  } catch {
    // ignore
  }
  return '480p';
}

export function setSavedQuality(q: VideoQuality): void {
  try {
    localStorage.setItem(QUALITY_KEY, q);
  } catch {
    // ignore
  }
}

export function getSavedSpeed(): PlaybackSpeed {
  try {
    const v = Number(localStorage.getItem(SPEED_KEY));
    if (v === 0.75 || v === 1 || v === 1.25 || v === 1.5 || v === 2) return v;
  } catch {
    // ignore
  }
  return 1;
}

export function setSavedSpeed(s: PlaybackSpeed): void {
  try {
    localStorage.setItem(SPEED_KEY, String(s));
  } catch {
    // ignore
  }
}

export function getSavedAudioMode(): boolean {
  try {
    return localStorage.getItem(AUDIO_KEY) === '1';
  } catch {
    return false;
  }
}

export function setSavedAudioMode(enabled: boolean): void {
  try {
    localStorage.setItem(AUDIO_KEY, enabled ? '1' : '0');
  } catch {
    // ignore
  }
}

export const QUALITY_DATA_RATE: Record<VideoQuality, { fr: string; en: string }> = {
  '360p': { fr: '~4 Mo / min (Éco)', en: '~4 MB / min (Saver)' },
  '480p': { fr: '~8 Mo / min (Équilibré)', en: '~8 MB / min (Balanced)' },
  '720p': { fr: '~16 Mo / min (HD)', en: '~16 MB / min (HD)' },
};
