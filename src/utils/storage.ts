import type {
  Difficulty,
  GameMode,
  Language,
  SessionResult,
  StoredProgress,
} from '../types';

const STORAGE_KEY = 'keyboard_hero_progress_v1';

export const DEFAULT_PROGRESS: StoredProgress = {
  bestWpmByKey: {},
  history: [],
  completedLevels: {},
  dailyCompletedDates: [],
  preferences: {
    theme: 'dark',
    language: 'uz',
    soundEnabled: true,
    switchProfile: 'tactile',
    rgbMode: 'reactive',
    rgbPalette: 'amber',
    rgbBrightness: 85,
    keyboardView: '2d',
    speedUnit: 'wpm',
    showFingerGuide: true,
  },
};

export function makeBestKey(
  mode: GameMode,
  language: Language,
  difficulty: Difficulty,
): string {
  return `${mode}:${language}:${difficulty}`;
}

export function loadProgress(): StoredProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<StoredProgress>;
    return {
      bestWpmByKey:
        parsed.bestWpmByKey && typeof parsed.bestWpmByKey === 'object'
          ? parsed.bestWpmByKey
          : {},
      history: Array.isArray(parsed.history) ? parsed.history.slice(0, 120) : [],
      completedLevels:
        parsed.completedLevels && typeof parsed.completedLevels === 'object'
          ? parsed.completedLevels
          : {},
      dailyCompletedDates: Array.isArray(parsed.dailyCompletedDates)
        ? parsed.dailyCompletedDates
        : [],
      preferences: {
        ...DEFAULT_PROGRESS.preferences,
        ...(parsed.preferences ?? {}),
      },
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: StoredProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getTodayDateString(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function calculateDailyStreak(dates: string[]): number {
  if (dates.length === 0) return 0;
  const unique = Array.from(new Set(dates)).sort().reverse();
  const today = getTodayDateString();
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = `${yesterdayDate.getFullYear()}-${String(
    yesterdayDate.getMonth() + 1,
  ).padStart(2, '0')}-${String(yesterdayDate.getDate()).padStart(2, '0')}`;

  if (unique[0] !== today && unique[0] !== yesterday) {
    return 0;
  }

  let streak = 1;
  for (let i = 1; i < unique.length; i += 1) {
    const prev = new Date(`${unique[i - 1]}T00:00:00`);
    const curr = new Date(`${unique[i]}T00:00:00`);
    const diffDays = Math.round((prev.getTime() - curr.getTime()) / 86400000);
    if (diffDays === 1) {
      streak += 1;
    } else {
      break;
    }
  }
  return streak;
}

export function recordSessionInProgress(
  prev: StoredProgress,
  result: SessionResult,
): { next: StoredProgress; isNewBest: boolean } {
  const bestKey = makeBestKey(result.mode, result.language, result.difficulty);
  const currentBest = prev.bestWpmByKey[bestKey] ?? 0;
  const isNewBest = result.wpm > currentBest && result.accuracy >= 70 && result.wpm > 0;

  const updatedBest = {
    ...prev.bestWpmByKey,
    ...(isNewBest ? { [bestKey]: result.wpm } : {}),
  };

  const entry: SessionResult = { ...result, isNewBest };
  const updatedHistory = [entry, ...prev.history].slice(0, 120);

  let updatedLevels = prev.completedLevels;
  if (result.levelId) {
    const prevLevel = prev.completedLevels[result.levelId];
    const stars =
      result.accuracy >= 96 ? 3 : result.accuracy >= 90 ? 2 : result.accuracy >= 80 ? 1 : 0;
    if (stars > 0) {
      updatedLevels = {
        ...prev.completedLevels,
        [result.levelId]: {
          bestWpm: Math.max(prevLevel?.bestWpm ?? 0, result.wpm),
          bestAccuracy: Math.max(prevLevel?.bestAccuracy ?? 0, result.accuracy),
          stars: Math.max(prevLevel?.stars ?? 0, stars),
        },
      };
    }
  }

  let updatedDaily = prev.dailyCompletedDates;
  if (result.isDaily) {
    const today = getTodayDateString();
    if (!updatedDaily.includes(today)) {
      updatedDaily = [...updatedDaily, today];
    }
  }

  return {
    isNewBest,
    next: {
      ...prev,
      bestWpmByKey: updatedBest,
      history: updatedHistory,
      completedLevels: updatedLevels,
      dailyCompletedDates: updatedDaily,
    },
  };
}
