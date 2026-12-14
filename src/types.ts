export type Language = 'uz' | 'en' | 'ru';

export type GameMode =
  | 'letters'
  | 'words'
  | 'sentences'
  | 'timed'
  | 'free'
  | 'levels';

export type Difficulty = 'easy' | 'medium' | 'hard';

export type ThemeMode = 'dark' | 'light';

export type KeyboardView = '2d' | '3d';

export type RgbMode = 'wave' | 'reactive' | 'breathing' | 'static' | 'off';

export type RgbPaletteId = 'amber' | 'emerald' | 'cyan' | 'crimson' | 'spectrum';

export type SwitchProfile = 'tactile' | 'linear' | 'clicky';

export type SpeedUnit = 'wpm' | 'cpm';

export type MainTab = 'play' | 'levels' | 'history' | 'guide';

export type GameStatus = 'idle' | 'playing' | 'paused' | 'finished';

export interface SessionResult {
  id: string;
  timestamp: number;
  mode: GameMode;
  language: Language;
  difficulty: Difficulty;
  levelId?: string;
  isDaily?: boolean;
  wpm: number;
  rawWpm: number;
  cpm: number;
  accuracy: number;
  errors: number;
  totalKeystrokes: number;
  correctChars: number;
  durationSec: number;
  hardKeys: Array<{ char: string; count: number }>;
  isNewBest?: boolean;
}

export interface LevelDefinition {
  id: string;
  number: number;
  titleUz: string;
  subtitleUz: string;
  targetWpm: number;
  minAccuracy: number;
  mode: 'letters' | 'words' | 'sentences';
  difficulty: Difficulty;
  focusKeys?: string[];
  promptByLang: Record<Language, string>;
}

export interface StoredProgress {
  bestWpmByKey: Record<string, number>;
  history: SessionResult[];
  completedLevels: Record<string, { bestWpm: number; bestAccuracy: number; stars: number }>;
  dailyCompletedDates: string[];
  preferences: {
    theme: ThemeMode;
    language: Language;
    soundEnabled: boolean;
    switchProfile: SwitchProfile;
    rgbMode: RgbMode;
    rgbPalette: RgbPaletteId;
    rgbBrightness: number;
    keyboardView: KeyboardView;
    speedUnit: SpeedUnit;
    showFingerGuide: boolean;
  };
}

export interface KeyDefinition {
  code: string;
  label: string;
  shiftLabel?: string;
  ruLabel?: string;
  ruShiftLabel?: string;
  widthU: number;
  finger: 'lp' | 'lr' | 'lm' | 'li' | 'ri' | 'rm' | 'rr' | 'rp' | 'thumb';
  isModifier?: boolean;
}
