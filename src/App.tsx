import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Sun,
  Moon,
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Box,
  Keyboard,
  SlidersHorizontal,
  Check,
  Edit3,
} from 'lucide-react';
import {
  LEVELS,
  charsMatch,
  computeTypingMetrics,
  generatePrompt,
  generateWordsText,
  getDailyChallengePrompt,
  normalizeInputText,
} from './data/corpus';
import { RGB_PALETTES, findTargetKeyCodes } from './data/keyboardLayout';
import { audioEngine } from './utils/audio';
import {
  getTodayDateString,
  loadProgress,
  makeBestKey,
  recordSessionInProgress,
  saveProgress,
} from './utils/storage';
import { MechanicalKeyboard2D } from './components/MechanicalKeyboard2D';
import { MechanicalKeyboard3D } from './components/MechanicalKeyboard3D';
import { ResultsModal } from './components/ResultsModal';
import { LevelsAndDailyView } from './components/LevelsAndDailyView';
import { HistoryView } from './components/HistoryView';
import { GuideView } from './components/GuideView';
import type {
  Difficulty,
  GameMode,
  GameStatus,
  KeyDefinition,
  Language,
  LevelDefinition,
  MainTab,
  RgbMode,
  RgbPaletteId,
  SessionResult,
  StoredProgress,
  SwitchProfile,
} from './types';

const MODE_OPTIONS: Array<{ id: GameMode; label: string }> = [
  { id: 'letters', label: 'Harflar' },
  { id: 'words', label: 'So‘zlar' },
  { id: 'sentences', label: 'Gaplar' },
  { id: 'timed', label: 'Vaqtga qarshi' },
  { id: 'free', label: 'Erkin mashq' },
  { id: 'levels', label: 'Daraja' },
];

const LANG_OPTIONS: Array<{ id: Language; label: string }> = [
  { id: 'uz', label: 'O‘zbekcha' },
  { id: 'en', label: 'Inglizcha' },
  { id: 'ru', label: 'Ruscha' },
];

const DIFF_OPTIONS: Array<{ id: Difficulty; label: string }> = [
  { id: 'easy', label: 'Oson' },
  { id: 'medium', label: 'O‘rta' },
  { id: 'hard', label: 'Qiyin' },
];

const TIMED_DURATIONS = [30, 60, 120] as const;

export default function App() {
  const [progress, setProgress] = useState<StoredProgress>(() => loadProgress());
  const { preferences } = progress;

  const [activeTab, setActiveTab] = useState<MainTab>('play');
  const [mode, setMode] = useState<GameMode>('words');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [timedDuration, setTimedDuration] = useState<30 | 60 | 120>(60);
  const [activeLevel, setActiveLevel] = useState<LevelDefinition | null>(null);
  const [isDailySession, setIsDailySession] = useState(false);

  // Free practice mode state
  const [freeSubMode, setFreeSubMode] = useState<'custom' | 'sandbox'>('custom');
  const [customDraft, setCustomDraft] = useState(
    'O‘zbekiston go‘zal yurt. Har kuni klaviaturada mashq qilish tezlik va aniqlikni oshiradi.',
  );
  const [isEditingCustom, setIsEditingCustom] = useState(false);

  // Core typing session state
  const [targetText, setTargetText] = useState<string>(() =>
    generatePrompt('words', loadProgress().preferences.language, 'medium'),
  );
  const [typedText, setTypedText] = useState('');
  const [status, setStatus] = useState<GameStatus>('idle');
  const [elapsedMs, setElapsedMs] = useState(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState(0);
  const [errorKeystrokes, setErrorKeystrokes] = useState(0);
  const [sessionResult, setSessionResult] = useState<SessionResult | null>(null);

  // Keyboard visual & settings UI state
  const [pressedCodes, setPressedCodes] = useState<Set<string>>(() => new Set());
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [showControlsDrawer, setShowControlsDrawer] = useState(false);
  const [showVisualKeyboard, setShowVisualKeyboard] = useState(true);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const promptCardRef = useRef<HTMLDivElement | null>(null);
  const startPerfRef = useRef<number>(0);
  const accumMsRef = useRef<number>(0);
  const hardKeysRef = useRef<Map<string, number>>(new Map());
  const errorFlashTimerRef = useRef<number>(0);
  const virtualPressTimerRef = useRef<Map<string, number>>(new Map());

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (preferences.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [preferences.theme]);

  // Persist progress whenever it updates
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const updatePref = useCallback(
    <K extends keyof StoredProgress['preferences']>(
      key: K,
      value: StoredProgress['preferences'][K],
    ) => {
      setProgress((prev) => ({
        ...prev,
        preferences: {
          ...prev.preferences,
          [key]: value,
        },
      }));
    },
    [],
  );

  const resetSession = useCallback(
    (nextPrompt?: string) => {
      setTypedText('');
      setStatus('idle');
      setElapsedMs(0);
      setTotalKeystrokes(0);
      setErrorKeystrokes(0);
      setSessionResult(null);
      setErrorCode(null);
      startPerfRef.current = 0;
      accumMsRef.current = 0;
      hardKeysRef.current = new Map();
      if (nextPrompt !== undefined) {
        setTargetText(nextPrompt);
      }
    },
    [],
  );

  const loadPromptForConfig = useCallback(
    (
      nextMode: GameMode,
      nextLang: Language,
      nextDiff: Difficulty,
      levelOverride?: LevelDefinition | null,
      daily?: boolean,
    ) => {
      if (daily) {
        const d = getDailyChallengePrompt(getTodayDateString(), nextLang);
        setIsDailySession(true);
        setActiveLevel(null);
        resetSession(d.prompt);
        return;
      }

      if (nextMode === 'levels') {
        const lvl = levelOverride ?? activeLevel ?? LEVELS[0];
        setActiveLevel(lvl);
        setIsDailySession(false);
        resetSession(lvl.promptByLang[nextLang]);
        return;
      }

      setActiveLevel(null);
      setIsDailySession(false);

      if (nextMode === 'free') {
        if (freeSubMode === 'custom') {
          const clean = customDraft.trim() || 'Salom! Erkin matn kiriting va tez yozishni mashq qiling.';
          resetSession(clean);
        } else {
          resetSession('');
        }
        return;
      }

      resetSession(generatePrompt(nextMode, nextLang, nextDiff));
    },
    [activeLevel, customDraft, freeSubMode, resetSession],
  );

  const finishSession = useCallback(
    (finalTyped: string, finalElapsedMs: number, finalTotalKeys: number, finalErrKeys: number) => {
      setStatus('finished');

      const isSandbox = mode === 'free' && freeSubMode === 'sandbox';
      let correctChars = 0;
      if (isSandbox) {
        correctChars = finalTyped.length;
      } else {
        const len = Math.min(finalTyped.length, targetText.length);
        for (let i = 0; i < len; i += 1) {
          if (charsMatch(targetText[i], finalTyped[i])) {
            correctChars += 1;
          }
        }
      }

      const minutes = Math.max(finalElapsedMs / 60000, 1 / 60);
      const wpm = finalElapsedMs < 300 ? 0 : Math.round(correctChars / 5 / minutes);
      const rawWpm = finalElapsedMs < 300 ? 0 : Math.round(finalTotalKeys / 5 / minutes);
      const cpm = finalElapsedMs < 300 ? 0 : Math.round(correctChars / minutes);
      const accuracy =
        finalTotalKeys > 0
          ? Math.max(0, Math.min(100, Math.round(((finalTotalKeys - finalErrKeys) / finalTotalKeys) * 100)))
          : 100;

      const hardKeys = Array.from(hardKeysRef.current.entries())
        .map(([char, count]) => ({ char, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      const baseResult: SessionResult = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: Date.now(),
        mode,
        language: preferences.language,
        difficulty,
        levelId: activeLevel?.id,
        isDaily: isDailySession,
        wpm,
        rawWpm,
        cpm,
        accuracy,
        errors: finalErrKeys,
        totalKeystrokes: finalTotalKeys,
        correctChars,
        durationSec: Math.round(finalElapsedMs / 100) / 10,
        hardKeys,
      };

      setProgress((prev) => {
        const { next, isNewBest } = recordSessionInProgress(prev, baseResult);
        setSessionResult({ ...baseResult, isNewBest });
        return next;
      });

      if (preferences.soundEnabled) {
        audioEngine.playSuccess();
      }
    },
    [
      activeLevel?.id,
      difficulty,
      freeSubMode,
      isDailySession,
      mode,
      preferences.language,
      preferences.soundEnabled,
      targetText,
    ],
  );

  // High-resolution game clock for playing state
  useEffect(() => {
    if (status !== 'playing') return;
    const interval = window.setInterval(() => {
      const currentTotal = accumMsRef.current + (performance.now() - startPerfRef.current);
      setElapsedMs(currentTotal);

      if (mode === 'timed' && currentTotal >= timedDuration * 1000) {
        window.clearInterval(interval);
        finishSession(
          typedText,
          timedDuration * 1000,
          totalKeystrokes,
          errorKeystrokes,
        );
      }
    }, 80);
    return () => window.clearInterval(interval);
  }, [
    errorKeystrokes,
    finishSession,
    mode,
    status,
    timedDuration,
    totalKeystrokes,
    typedText,
  ]);

  // Mobile virtual keyboard viewport resize support
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const onResize = () => {
      if (document.activeElement === inputRef.current && inputRef.current) {
        inputRef.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    };
    vv.addEventListener('resize', onResize);
    return () => vv.removeEventListener('resize', onResize);
  }, []);

  // Global physical keyboard listener: captures key press highlights and auto-focuses typing field
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code) {
        setPressedCodes((prev) => {
          if (prev.has(e.code)) return prev;
          const next = new Set(prev);
          next.add(e.code);
          return next;
        });
      }

      if (activeTab !== 'play' || isEditingCustom) return;

      if (e.key === 'Escape') {
        if (status === 'playing') {
          accumMsRef.current += performance.now() - startPerfRef.current;
          setElapsedMs(accumMsRef.current);
          setStatus('paused');
        } else if (status === 'paused') {
          startPerfRef.current = performance.now();
          setStatus('playing');
          inputRef.current?.focus();
        }
        return;
      }

      // Auto-focus typing input when user starts typing on desktop without clicking first
      if (
        status !== 'finished' &&
        status !== 'paused' &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        !e.isComposing &&
        e.key.length === 1
      ) {
        const activeTag = document.activeElement?.tagName;
        if (
          document.activeElement !== inputRef.current &&
          activeTag !== 'INPUT' &&
          activeTag !== 'TEXTAREA' &&
          activeTag !== 'SELECT'
        ) {
          inputRef.current?.focus();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (!e.code) return;
      setPressedCodes((prev) => {
        if (!prev.has(e.code)) return prev;
        const next = new Set(prev);
        next.delete(e.code);
        return next;
      });
    };

    const onBlur = () => {
      setPressedCodes(new Set());
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [activeTab, isEditingCustom, status]);

  const flashErrorOnKey = useCallback(
    (expectedChar: string | undefined) => {
      const targetInfo = findTargetKeyCodes(expectedChar, preferences.language);
      if (!targetInfo.mainCode) return;
      setErrorCode(targetInfo.mainCode);
      window.clearTimeout(errorFlashTimerRef.current);
      errorFlashTimerRef.current = window.setTimeout(() => {
        setErrorCode(null);
      }, 220);
    },
    [preferences.language],
  );

  // Unified input handler used by desktop keyboard, mobile virtual keyboard, and clickable visual keys
  const processTypedChange = useCallback(
    (rawNextValue: string) => {
      if (status === 'paused' || status === 'finished') return;

      const normalizedNext = normalizeInputText(rawNextValue);
      const isSandbox = mode === 'free' && freeSubMode === 'sandbox';

      // Clamp to target length in prompt-based modes
      const nextValue = isSandbox
        ? normalizedNext
        : normalizedNext.slice(0, targetText.length);

      let currentAccum = accumMsRef.current;
      let currentStart = startPerfRef.current;

      if (status === 'idle' && nextValue.length > 0) {
        currentStart = performance.now();
        startPerfRef.current = currentStart;
        currentAccum = 0;
        accumMsRef.current = 0;
        setStatus('playing');
      }

      const prevLen = typedText.length;
      const nextLen = nextValue.length;

      let nextTotalKeys = totalKeystrokes;
      let nextErrKeys = errorKeystrokes;

      if (nextLen > prevLen) {
        let hadError = false;
        let lastAddedChar = '';
        for (let i = prevLen; i < nextLen; i += 1) {
          nextTotalKeys += 1;
          const actualChar = nextValue[i];
          lastAddedChar = actualChar;
          if (!isSandbox) {
            const expectedChar = targetText[i];
            if (!charsMatch(expectedChar, actualChar)) {
              hadError = true;
              nextErrKeys += 1;
              if (expectedChar) {
                hardKeysRef.current.set(
                  expectedChar,
                  (hardKeysRef.current.get(expectedChar) ?? 0) + 1,
                );
              }
              flashErrorOnKey(expectedChar);
            }
          }
        }
        if (preferences.soundEnabled) {
          if (hadError) {
            audioEngine.playError();
          } else {
            audioEngine.playKeyPress(preferences.switchProfile, lastAddedChar === ' ');
          }
        }
      } else if (nextLen < prevLen) {
        if (preferences.soundEnabled) {
          audioEngine.playKeyPress(preferences.switchProfile, true);
        }
      }

      setTypedText(nextValue);
      setTotalKeystrokes(nextTotalKeys);
      setErrorKeystrokes(nextErrKeys);

      // In timed mode, append fresh words seamlessly before reaching the end
      if (mode === 'timed' && targetText.length - nextValue.length < 35) {
        setTargetText((prev) => `${prev} ${generateWordsText(preferences.language, difficulty, 30)}`);
      }

      // Check completion for prompt-based modes (non-timed, non-sandbox)
      if (!isSandbox && mode !== 'timed' && nextValue.length >= targetText.length && targetText.length > 0) {
        const nowElapsed =
          currentStart > 0 ? currentAccum + (performance.now() - currentStart) : 0;
        setElapsedMs(nowElapsed);
        finishSession(nextValue, nowElapsed, nextTotalKeys, nextErrKeys);
      }
    },
    [
      difficulty,
      errorKeystrokes,
      finishSession,
      flashErrorOnKey,
      freeSubMode,
      mode,
      preferences.language,
      preferences.soundEnabled,
      preferences.switchProfile,
      status,
      targetText,
      totalKeystrokes,
      typedText.length,
    ],
  );

  // Virtual clickable key handler on 2D mechanical keyboard
  const handleVirtualKeyClick = useCallback(
    (keyDef: KeyDefinition) => {
      if (status === 'paused' || status === 'finished') return;

      // Visual depression pulse
      setPressedCodes((prev) => {
        const next = new Set(prev);
        next.add(keyDef.code);
        return next;
      });
      const existingTimer = virtualPressTimerRef.current.get(keyDef.code);
      if (existingTimer) window.clearTimeout(existingTimer);
      const timer = window.setTimeout(() => {
        setPressedCodes((prev) => {
          const next = new Set(prev);
          next.delete(keyDef.code);
          return next;
        });
      }, 130);
      virtualPressTimerRef.current.set(keyDef.code, timer);

      if (keyDef.code === 'Backspace') {
        if (typedText.length > 0) {
          processTypedChange(typedText.slice(0, -1));
        }
        return;
      }

      if (keyDef.code === 'Space') {
        processTypedChange(`${typedText} `);
        return;
      }

      if (keyDef.isModifier) return;

      // Match expected character case if it aligns with this key, otherwise use lowercase legend
      const expectedChar = targetText[typedText.length];
      const rawLegend =
        preferences.language === 'ru' && keyDef.ruLabel ? keyDef.ruLabel : keyDef.label;
      let charToInsert = rawLegend.length === 1 ? rawLegend.toLowerCase() : '';

      if (expectedChar) {
        const targetInfo = findTargetKeyCodes(expectedChar, preferences.language);
        if (targetInfo.mainCode === keyDef.code) {
          charToInsert = expectedChar;
        }
      }

      if (charToInsert) {
        processTypedChange(`${typedText}${charToInsert}`);
      }
      inputRef.current?.focus();
    },
    [preferences.language, processTypedChange, status, targetText, typedText],
  );

  const togglePause = useCallback(() => {
    if (status === 'playing') {
      accumMsRef.current += performance.now() - startPerfRef.current;
      setElapsedMs(accumMsRef.current);
      setStatus('paused');
    } else if (status === 'paused') {
      startPerfRef.current = performance.now();
      setStatus('playing');
      inputRef.current?.focus();
    }
  }, [status]);

  const handleModeChange = (nextMode: GameMode) => {
    setMode(nextMode);
    if (nextMode === 'levels') {
      loadPromptForConfig('levels', preferences.language, difficulty, activeLevel ?? LEVELS[0]);
    } else {
      loadPromptForConfig(nextMode, preferences.language, difficulty);
    }
    window.setTimeout(() => inputRef.current?.focus(), 40);
  };

  const handleLanguageChange = (nextLang: Language) => {
    updatePref('language', nextLang);
    loadPromptForConfig(mode, nextLang, difficulty, activeLevel, isDailySession);
    window.setTimeout(() => inputRef.current?.focus(), 40);
  };

  const handleDifficultyChange = (nextDiff: Difficulty) => {
    setDifficulty(nextDiff);
    loadPromptForConfig(mode, preferences.language, nextDiff);
    window.setTimeout(() => inputRef.current?.focus(), 40);
  };

  const handleStartLevel = (lvl: LevelDefinition) => {
    setMode('levels');
    setDifficulty(lvl.difficulty);
    setActiveTab('play');
    loadPromptForConfig('levels', preferences.language, lvl.difficulty, lvl);
    window.setTimeout(() => inputRef.current?.focus(), 60);
  };

  const handleStartDaily = () => {
    setMode('sentences');
    setDifficulty('medium');
    setActiveTab('play');
    loadPromptForConfig('sentences', preferences.language, 'medium', null, true);
    window.setTimeout(() => inputRef.current?.focus(), 60);
  };

  const handleReplay = () => {
    if (isDailySession || activeLevel || (mode === 'free' && freeSubMode === 'custom')) {
      resetSession(targetText);
    } else {
      loadPromptForConfig(mode, preferences.language, difficulty);
    }
    window.setTimeout(() => inputRef.current?.focus(), 60);
  };

  const handleNext = () => {
    if (activeLevel) {
      const idx = LEVELS.findIndex((l) => l.id === activeLevel.id);
      if (idx >= 0 && idx < LEVELS.length - 1) {
        const nextLvl = LEVELS[idx + 1];
        setDifficulty(nextLvl.difficulty);
        loadPromptForConfig('levels', preferences.language, nextLvl.difficulty, nextLvl);
        window.setTimeout(() => inputRef.current?.focus(), 60);
        return;
      }
    }
    loadPromptForConfig(mode, preferences.language, difficulty);
    window.setTimeout(() => inputRef.current?.focus(), 60);
  };

  const liveMetrics = useMemo(() => {
    const isSandbox = mode === 'free' && freeSubMode === 'sandbox';
    if (isSandbox) {
      const minutes = Math.max(elapsedMs / 60000, 1 / 60);
      const wpm = elapsedMs < 400 ? 0 : Math.round(typedText.length / 5 / minutes);
      const cpm = elapsedMs < 400 ? 0 : Math.round(typedText.length / minutes);
      return {
        correctChars: typedText.length,
        activeErrors: 0,
        wpm,
        rawWpm: wpm,
        cpm,
        accuracy: 100,
        elapsedSec: Math.round(elapsedMs / 100) / 10,
      };
    }
    return computeTypingMetrics({
      target: targetText,
      typed: typedText,
      elapsedMs,
      totalKeystrokes,
      errorKeystrokes,
    });
  }, [elapsedMs, errorKeystrokes, freeSubMode, mode, targetText, totalKeystrokes, typedText]);

  const currentBestWpm =
    progress.bestWpmByKey[makeBestKey(mode, preferences.language, difficulty)] ?? 0;

  const isSandbox = mode === 'free' && freeSubMode === 'sandbox';
  const nextExpectedChar = !isSandbox ? targetText[typedText.length] : undefined;
  const targetKeyInfo = useMemo(
    () => findTargetKeyCodes(nextExpectedChar, preferences.language),
    [nextExpectedChar, preferences.language],
  );

  const remainingTimedSec =
    mode === 'timed' ? Math.max(0, Math.ceil(timedDuration - elapsedMs / 1000)) : null;

  const progressRatio =
    isSandbox || targetText.length === 0
      ? 0
      : Math.min(100, Math.round((typedText.length / targetText.length) * 100));

  const hasNextLevel =
    Boolean(activeLevel) &&
    LEVELS.findIndex((l) => l.id === activeLevel?.id) < LEVELS.length - 1;

  return (
    <div className="min-h-dvh flex flex-col bg-[#f4f5f7] dark:bg-[#0d1017] text-slate-900 dark:text-slate-100">
      {/* 3-Zone Top Bar */}
      <header className="border-b border-slate-200 dark:border-slate-800/90 bg-white/95 dark:bg-[#11151f]/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 py-3.5">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('play')}
            className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            Keyboard Hero
          </button>

          {/* Zone 2: 4 Clean Single-Line Nav Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-400">
            {(
              [
                { id: 'play', label: 'Mashq maydoni' },
                { id: 'levels', label: 'Darajalar' },
                { id: 'history', label: 'Tarix va rekordlar' },
                { id: 'guide', label: 'Qo‘llanma' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === item.id
                    ? 'border-amber-500 text-slate-900 dark:text-white font-semibold'
                    : 'border-transparent hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 Primary Action (Light/Dark Theme Switch) */}
          <button
            type="button"
            onClick={() =>
              updatePref('theme', preferences.theme === 'dark' ? 'light' : 'dark')
            }
            aria-label="Mavzuni almashtirish"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/90 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-amber-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {preferences.theme === 'dark' ? (
              <>
                <Sun className="h-4 w-4 text-amber-400" />
                <span>Yorug‘</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-slate-700" />
                <span>Qorong‘i</span>
              </>
            )}
          </button>
        </div>

        {/* Mobile Nav Strip */}
        <div className="flex md:hidden items-center gap-1 overflow-x-auto border-t border-slate-200 dark:border-slate-800 px-3 py-2">
          {(
            [
              { id: 'play', label: 'Mashq' },
              { id: 'levels', label: 'Darajalar' },
              { id: 'history', label: 'Tarix' },
              { id: 'guide', label: 'Qo‘llanma' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === item.id
                  ? 'bg-amber-500 text-slate-950 font-semibold'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-3 sm:px-6 py-4 sm:py-6">
        {activeTab === 'levels' && (
          <LevelsAndDailyView
            language={preferences.language}
            progress={progress}
            onStartLevel={handleStartLevel}
            onStartDaily={handleStartDaily}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView
            progress={progress}
            onClearHistory={() =>
              setProgress((prev) => ({
                ...prev,
                history: [],
                bestWpmByKey: {},
              }))
            }
          />
        )}

        {activeTab === 'guide' && <GuideView />}

        {activeTab === 'play' && (
          <div className="mx-auto max-w-6xl space-y-4">
            {/* Mode, Language & Difficulty Toolbar */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131823] p-2.5 sm:p-3">
              {/* 6 Modes */}
              <div className="flex items-center gap-1 overflow-x-auto pb-1 lg:pb-0">
                {MODE_OPTIONS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleModeChange(m.id)}
                    className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      mode === m.id
                        ? 'bg-amber-500 text-slate-950'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {/* Language & Difficulty */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-slate-900 p-1">
                  {LANG_OPTIONS.map((lang) => (
                    <button
                      key={lang.id}
                      type="button"
                      onClick={() => handleLanguageChange(lang.id)}
                      className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        preferences.language === lang.id
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>

                {mode !== 'levels' && mode !== 'free' && (
                  <div className="flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-slate-900 p-1">
                    {DIFF_OPTIONS.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => handleDifficultyChange(d.id)}
                        className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                          difficulty === d.id
                            ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                )}

                {mode === 'timed' && (
                  <div className="flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-slate-900 p-1">
                    {TIMED_DURATIONS.map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => {
                          setTimedDuration(sec);
                          loadPromptForConfig('timed', preferences.language, difficulty);
                        }}
                        className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-mono-code font-semibold whitespace-nowrap cursor-pointer ${
                          timedDuration === sec
                            ? 'bg-amber-500 text-slate-950'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {sec}s
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Active Level or Daily Info Strip */}
            {(activeLevel || isDailySession) && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-400/40 bg-amber-50/70 dark:bg-amber-950/20 px-4 py-2.5 text-xs">
                <div className="flex flex-wrap items-center gap-2 text-slate-800 dark:text-amber-100">
                  <strong className="font-display text-sm">
                    {isDailySession
                      ? 'Kundalik mashq'
                      : `${activeLevel?.number}-bosqich: ${activeLevel?.titleUz}`}
                  </strong>
                  <span aria-hidden="true">·</span>
                  <span>
                    Maqsad: {isDailySession ? 45 : activeLevel?.targetWpm} WPM
                    {activeLevel ? ` · Aniqlik ≥ ${activeLevel.minAccuracy}%` : ''}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('levels')}
                  className="font-semibold text-amber-700 dark:text-amber-300 hover:underline cursor-pointer whitespace-nowrap"
                >
                  Barcha bosqichlar
                </button>
              </div>
            )}

            {/* Free Practice Sub-Controls */}
            {mode === 'free' && (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131823] p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-slate-900 p-1">
                    <button
                      type="button"
                      onClick={() => {
                        setFreeSubMode('custom');
                        setIsEditingCustom(false);
                        resetSession(customDraft.trim() || 'Salom! Erkin mashq.');
                      }}
                      className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                        freeSubMode === 'custom'
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      Shaxsiy matn bo‘yicha
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setFreeSubMode('sandbox');
                        setIsEditingCustom(false);
                        resetSession('');
                      }}
                      className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                        freeSubMode === 'sandbox'
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      Cheklovsiz erkin yozish
                    </button>
                  </div>

                  {freeSubMode === 'custom' ? (
                    <button
                      type="button"
                      onClick={() => setIsEditingCustom((v) => !v)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-amber-500 cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>{isEditingCustom ? 'Yopish' : 'Matnni tahrirlash'}</span>
                    </button>
                  ) : (
                    typedText.length > 0 &&
                    status !== 'finished' && (
                      <button
                        type="button"
                        onClick={() =>
                          finishSession(typedText, elapsedMs, totalKeystrokes, errorKeystrokes)
                        }
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Natijani yakunlash</span>
                      </button>
                    )
                  )}
                </div>

                {freeSubMode === 'custom' && isEditingCustom && (
                  <div className="space-y-2">
                    <textarea
                      rows={3}
                      value={customDraft}
                      onChange={(e) => setCustomDraft(e.target.value)}
                      placeholder="Mashq qilish uchun istalgan matnni kiriting..."
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0d111a] p-3 text-sm text-slate-900 dark:text-slate-100 focus:border-amber-500 focus:outline-none"
                    />
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          const clean = customDraft.trim();
                          if (!clean) return;
                          setIsEditingCustom(false);
                          resetSession(clean);
                          window.setTimeout(() => inputRef.current?.focus(), 40);
                        }}
                        className="min-h-[40px] rounded-xl bg-amber-500 px-4 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 cursor-pointer"
                      >
                        Matnni qo‘llash
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Live Metrics HUD + Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131823] px-4 py-3">
              <div className="flex flex-wrap items-center gap-5 sm:gap-7 tabular-nums">
                <div>
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {preferences.speedUnit === 'wpm' ? 'Tezlik (WPM)' : 'Tezlik (CPM)'}
                  </div>
                  <div className="font-mono-code text-xl sm:text-2xl font-bold text-amber-600 dark:text-amber-400">
                    {preferences.speedUnit === 'wpm' ? liveMetrics.wpm : liveMetrics.cpm}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Aniqlik
                  </div>
                  <div className="font-mono-code text-xl sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                    {liveMetrics.accuracy}%
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Xatolar
                  </div>
                  <div className="font-mono-code text-xl sm:text-2xl font-bold text-rose-600 dark:text-rose-400">
                    {errorKeystrokes}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {mode === 'timed' ? 'Qolgan vaqt' : 'Vaqt'}
                  </div>
                  <div className="font-mono-code text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                    {mode === 'timed'
                      ? `${remainingTimedSec}s`
                      : `${liveMetrics.elapsedSec.toFixed(1)}s`}
                  </div>
                </div>

                {currentBestWpm > 0 && (
                  <div className="hidden sm:block">
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Shaxsiy rekord
                    </div>
                    <div className="font-mono-code text-lg font-semibold text-slate-700 dark:text-slate-300">
                      {currentBestWpm} WPM
                    </div>
                  </div>
                )}
              </div>

              {/* Pause, Restart, Sound, Keyboard View & Settings */}
              <div className="flex flex-wrap items-center gap-2">
                {(status === 'playing' || status === 'paused') && (
                  <button
                    type="button"
                    onClick={togglePause}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-amber-500 cursor-pointer whitespace-nowrap"
                  >
                    {status === 'paused' ? (
                      <>
                        <Play className="h-4 w-4 text-emerald-500" />
                        <span>Davom ettirish</span>
                      </>
                    ) : (
                      <>
                        <Pause className="h-4 w-4" />
                        <span>Pauza</span>
                      </>
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleReplay}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-amber-500 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Qayta boshlash</span>
                </button>

                <button
                  type="button"
                  onClick={() => updatePref('soundEnabled', !preferences.soundEnabled)}
                  aria-label="Ovoz effektlarini yoqish yoki o‘chirish"
                  className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                    preferences.soundEnabled
                      ? 'border-amber-500/60 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-200'
                      : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {preferences.soundEnabled ? (
                    <Volume2 className="h-4 w-4" />
                  ) : (
                    <VolumeX className="h-4 w-4" />
                  )}
                  <span className="hidden sm:inline">
                    {preferences.soundEnabled ? 'Ovoz yoqilgan' : 'Ovoz o‘chiq'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowControlsDrawer((v) => !v)}
                  className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                    showControlsDrawer
                      ? 'border-amber-500 bg-amber-500 text-slate-950'
                      : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100'
                  }`}
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  <span>RGB va Sozlama</span>
                </button>
              </div>
            </div>

            {/* Expandable Hardware / RGB / Sound Settings Panel */}
            {showControlsDrawer && (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131823] p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* View & Unit */}
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Klaviatura ko‘rinishi va o‘lchov
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => updatePref('keyboardView', '2d')}
                        className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                          preferences.keyboardView === '2d'
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <Keyboard className="h-3.5 w-3.5" />
                        <span>2D Mexanik</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => updatePref('keyboardView', '3d')}
                        className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                          preferences.keyboardView === '3d'
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <Box className="h-3.5 w-3.5" />
                        <span>3D Sahna (Three.js)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          updatePref('speedUnit', preferences.speedUnit === 'wpm' ? 'cpm' : 'wpm')
                        }
                        className="min-h-[38px] rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        Birlik: {preferences.speedUnit.toUpperCase()}
                      </button>
                    </div>
                  </div>

                  {/* RGB Mode & Palette */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                      <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                      <span>RGB yoritish rejimi</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          { id: 'reactive', label: 'Reaktiv' },
                          { id: 'wave', label: 'To‘lqin' },
                          { id: 'breathing', label: 'Nafas' },
                          { id: 'static', label: 'Statik' },
                          { id: 'off', label: 'O‘chiq' },
                        ] as Array<{ id: RgbMode; label: string }>
                      ).map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => updatePref('rgbMode', r.id)}
                          className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                            preferences.rgbMode === r.id
                              ? 'bg-amber-500 text-slate-950 font-semibold'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {r.label}
                        </button>
                      ))}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {(Object.keys(RGB_PALETTES) as RgbPaletteId[]).map((pid) => (
                        <button
                          key={pid}
                          type="button"
                          onClick={() => updatePref('rgbPalette', pid)}
                          aria-label={RGB_PALETTES[pid].name}
                          title={RGB_PALETTES[pid].name}
                          style={{
                            background: `linear-gradient(135deg, ${RGB_PALETTES[pid].primary}, ${RGB_PALETTES[pid].secondary})`,
                          }}
                          className={`h-6 w-6 rounded-full border-2 cursor-pointer ${
                            preferences.rgbPalette === pid
                              ? 'border-slate-900 dark:border-white scale-110'
                              : 'border-transparent opacity-75 hover:opacity-100'
                          }`}
                        />
                      ))}
                      <label className="ml-2 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span>Yorqinlik</span>
                        <input
                          type="range"
                          min={20}
                          max={100}
                          value={preferences.rgbBrightness}
                          onChange={(e) => updatePref('rgbBrightness', Number(e.target.value))}
                          className="w-20 accent-amber-500 cursor-pointer"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Switch Sound Profile & Finger Guide */}
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Mexanik svitch ovozi va qo‘llanma
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          { id: 'tactile', label: 'Tactile (Brown)' },
                          { id: 'linear', label: 'Linear (Red)' },
                          { id: 'clicky', label: 'Clicky (Blue)' },
                        ] as Array<{ id: SwitchProfile; label: string }>
                      ).map((sw) => (
                        <button
                          key={sw.id}
                          type="button"
                          onClick={() => updatePref('switchProfile', sw.id)}
                          className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                            preferences.switchProfile === sw.id
                              ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-semibold'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {sw.label}
                        </button>
                      ))}
                    </div>
                    <div className="pt-1 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => updatePref('showFingerGuide', !preferences.showFingerGuide)}
                        className={`min-h-[34px] rounded-lg border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                          preferences.showFingerGuide
                            ? 'border-emerald-500/60 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300'
                            : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        Barmoq ranglari: {preferences.showFingerGuide ? 'Yoqilgan' : 'O‘chiq'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Typing Prompt & Accessible Input Box */}
            <div
              ref={promptCardRef}
              onClick={() => inputRef.current?.focus()}
              className="relative rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131823] p-4 sm:p-6 cursor-text"
            >
              {/* Progress hairline */}
              {!isSandbox && (
                <div className="mb-4 h-1 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full bg-amber-500 transition-transform duration-150 origin-left"
                    style={{ width: `${progressRatio}%` }}
                  />
                </div>
              )}

              {/* Pause Mask */}
              {status === 'paused' && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-2xl bg-white/95 dark:bg-[#131823]/95 p-6 text-center">
                  <p className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    Mashq pauzaga qo‘yildi
                  </p>
                  <button
                    type="button"
                    onClick={togglePause}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 cursor-pointer"
                  >
                    <Play className="h-4 w-4" />
                    <span>Davom ettirish</span>
                  </button>
                </div>
              )}

              {/* Prompt Characters */}
              {isSandbox ? (
                <div className="min-h-[96px] font-mono-code text-lg sm:text-xl leading-relaxed text-slate-800 dark:text-slate-100 break-words whitespace-pre-wrap">
                  {typedText.length > 0 ? (
                    typedText
                  ) : (
                    <span className="text-slate-400 dark:text-slate-500">
                      Erkin mashq rejimi: xohlagan matningizni yozing, tezlik va belgilar jonli hisoblanadi...
                    </span>
                  )}
                  <span className="typing-caret inline-block h-6 w-0.5 translate-y-1 bg-amber-500 ml-0.5" />
                </div>
              ) : (
                <div
                  aria-live="off"
                  className="font-mono-code text-lg sm:text-[22px] leading-[1.75] tracking-[0.01em] select-none break-words"
                >
                  {targetText.split('').map((char, idx) => {
                    const hasTyped = idx < typedText.length;
                    const isCurrent = idx === typedText.length;
                    const isCorrect = hasTyped && charsMatch(char, typedText[idx]);

                    let cls = 'text-slate-400 dark:text-slate-500';
                    if (hasTyped) {
                      cls = isCorrect
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'bg-rose-500/20 text-rose-600 dark:text-rose-300 underline decoration-rose-500 decoration-2 underline-offset-4 rounded-xs';
                    } else if (isCurrent) {
                      cls =
                        'bg-amber-500/20 text-slate-950 dark:text-white border-b-2 border-amber-500 rounded-xs';
                    }

                    return (
                      <span key={idx} className={cls}>
                        {char}
                      </span>
                    );
                  })}
                </div>
              )}

              {/* Explicit Mobile & Desktop Typing Input Field */}
              <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 border-t border-slate-100 dark:border-slate-800/90 pt-3.5">
                <input
                  ref={inputRef}
                  type="text"
                  value={typedText}
                  onChange={(e) => processTypedChange(e.target.value)}
                  disabled={status === 'paused' || status === 'finished'}
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  enterKeyHint="done"
                  placeholder={
                    status === 'idle'
                      ? 'Yozishni boshlash uchun bu yerga bosing yoki klaviaturadan tering...'
                      : 'Davom eting...'
                  }
                  aria-label="Yozish maydoni"
                  className="min-h-[46px] flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0d111a] px-3.5 py-2 font-mono-code text-base text-slate-900 dark:text-slate-100 placeholder:font-sans placeholder:text-sm placeholder:text-slate-400 focus:border-amber-500 focus:outline-none"
                />

                <button
                  type="button"
                  onClick={() => setShowVisualKeyboard((v) => !v)}
                  className="min-h-[46px] rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-amber-500 cursor-pointer whitespace-nowrap"
                >
                  {showVisualKeyboard ? 'Klaviaturani yashirish' : 'Klaviaturani ko‘rsatish'}
                </button>
              </div>
            </div>

            {/* Visual Mechanical Keyboard (2D or 3D Three.js) */}
            {showVisualKeyboard && (
              <div className="pt-1">
                {preferences.keyboardView === '3d' ? (
                  <MechanicalKeyboard3D
                    language={preferences.language}
                    theme={preferences.theme}
                    pressedCodes={pressedCodes}
                    errorCode={errorCode}
                    targetMainCode={targetKeyInfo.mainCode}
                    targetShiftCode={targetKeyInfo.shiftCode}
                    rgbMode={preferences.rgbMode}
                    rgbPalette={preferences.rgbPalette}
                    rgbBrightness={preferences.rgbBrightness}
                  />
                ) : (
                  <MechanicalKeyboard2D
                    language={preferences.language}
                    pressedCodes={pressedCodes}
                    errorCode={errorCode}
                    targetMainCode={targetKeyInfo.mainCode}
                    targetShiftCode={targetKeyInfo.shiftCode}
                    rgbMode={preferences.rgbMode}
                    rgbPalette={preferences.rgbPalette}
                    rgbBrightness={preferences.rgbBrightness}
                    showFingerGuide={preferences.showFingerGuide}
                    fingerHint={targetKeyInfo.fingerHint}
                    onVirtualKeyClick={handleVirtualKeyClick}
                  />
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Post-session Results Modal */}
      <ResultsModal
        result={sessionResult}
        hasNextLevel={hasNextLevel}
        onReplay={handleReplay}
        onNext={handleNext}
        onClose={() => setSessionResult(null)}
      />
    </div>
  );
}
