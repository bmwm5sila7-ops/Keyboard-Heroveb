import React, { useEffect, useState } from 'react';
import { KEYBOARD_ROWS, RGB_PALETTES } from '../data/keyboardLayout';
import type { KeyDefinition, Language, RgbMode, RgbPaletteId } from '../types';

interface MechanicalKeyboard2DProps {
  language: Language;
  pressedCodes: Set<string>;
  errorCode: string | null;
  targetMainCode: string | null;
  targetShiftCode: string | null;
  rgbMode: RgbMode;
  rgbPalette: RgbPaletteId;
  rgbBrightness: number;
  showFingerGuide: boolean;
  fingerHint: string | null;
  onVirtualKeyClick?: (key: KeyDefinition) => void;
}

const FINGER_COLORS: Record<KeyDefinition['finger'], string> = {
  lp: '#f43f5e',
  lr: '#f59e0b',
  lm: '#10b981',
  li: '#06b6d4',
  ri: '#3b82f6',
  rm: '#10b981',
  rr: '#f59e0b',
  rp: '#f43f5e',
  thumb: '#94a3b8',
};

export const MechanicalKeyboard2D: React.FC<MechanicalKeyboard2DProps> = ({
  language,
  pressedCodes,
  errorCode,
  targetMainCode,
  targetShiftCode,
  rgbMode,
  rgbPalette,
  rgbBrightness,
  showFingerGuide,
  fingerHint,
  onVirtualKeyClick,
}) => {
  const [waveTick, setWaveTick] = useState(0);
  const palette = RGB_PALETTES[rgbPalette];
  const brightnessAlpha = Math.max(0.1, Math.min(1, rgbBrightness / 100));

  useEffect(() => {
    if (rgbMode !== 'wave' && rgbMode !== 'breathing') return;
    const interval = window.setInterval(() => {
      setWaveTick((prev) => (prev + 1) % 360);
    }, 60);
    return () => window.clearInterval(interval);
  }, [rgbMode]);

  const getKeyUnderglow = (colIndex: number, isPressed: boolean, isTarget: boolean, isError: boolean) => {
    if (isError) {
      return '0 0 14px rgba(239, 68, 68, 0.72), inset 0 -2px 0 rgba(239, 68, 68, 0.9)';
    }
    if (isTarget) {
      return `0 0 14px ${palette.glow}, inset 0 -2px 0 ${palette.primary}`;
    }
    if (rgbMode === 'off') return undefined;

    if (rgbMode === 'reactive') {
      if (!isPressed) return undefined;
      return `0 0 18px ${palette.glow}, inset 0 -2px 0 ${palette.primary}`;
    }

    if (rgbMode === 'static') {
      return `0 3px 10px -2px ${palette.primary}${Math.round(brightnessAlpha * 65)
        .toString(16)
        .padStart(2, '0')}`;
    }

    if (rgbMode === 'breathing') {
      const pulse = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin((waveTick * Math.PI) / 45));
      const alpha = Math.round(brightnessAlpha * pulse * 95)
        .toString(16)
        .padStart(2, '0');
      return `0 3px 12px -1px ${palette.primary}${alpha}`;
    }

    // Wave mode
    const hue =
      rgbPalette === 'spectrum'
        ? (waveTick * 4 + colIndex * 22) % 360
        : undefined;
    if (hue !== undefined) {
      return `0 4px 12px -2px hsla(${hue}, 85%, 58%, ${0.42 * brightnessAlpha})`;
    }
    const mixWave = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(((waveTick * 6 + colIndex * 26) * Math.PI) / 180));
    const color = mixWave > 0.55 ? palette.primary : palette.secondary;
    const alpha = Math.round(brightnessAlpha * mixWave * 110)
      .toString(16)
      .padStart(2, '0');
    return `0 4px 12px -2px ${color}${alpha}`;
  };

  return (
    <div className="w-full select-none">
      {/* Aluminum CNC Keyboard Chassis */}
      <div className="relative mx-auto max-w-[980px] rounded-2xl border border-slate-300 dark:border-slate-700/90 bg-gradient-to-b from-slate-200 to-slate-300/95 dark:from-[#1b202c] dark:to-[#11151e] p-2.5 sm:p-4 shadow-[0_18px_40px_-16px_rgba(15,23,42,0.28)] dark:shadow-[0_24px_55px_-14px_rgba(0,0,0,0.75)]">
        {/* Subtle top anodized accent groove */}
        <div
          className="mb-2.5 flex items-center justify-between px-1 text-xs text-slate-600 dark:text-slate-400"
        >
          <div className="flex items-center gap-2">
            <span className="font-display font-semibold tracking-tight text-slate-800 dark:text-slate-200">
              KH-65 Mechanical
            </span>
            <span aria-hidden="true">·</span>
            <span>{language === 'ru' ? 'ЙЦУКЕН' : language === 'uz' ? 'O‘zbek Lotin (QWERTY)' : 'ANSI QWERTY'}</span>
          </div>
          <div className="truncate max-w-[220px] sm:max-w-none text-right">
            {fingerHint ? (
              <span>Barmoq: <strong className="font-semibold text-slate-800 dark:text-slate-100">{fingerHint}</strong></span>
            ) : (
              <span>65% Tactile Layout</span>
            )}
          </div>
        </div>

        {/* Recessed Switch Plate */}
        <div className="rounded-xl bg-slate-300/90 dark:bg-[#090c12] p-1.5 sm:p-2.5 border border-slate-400/50 dark:border-slate-800/90 shadow-inner">
          <div className="flex flex-col gap-1 sm:gap-1.5">
            {KEYBOARD_ROWS.map((row, rowIdx) => (
              <div key={rowIdx} className="flex w-full gap-1 sm:gap-1.5">
                {row.map((keyDef, colIdx) => {
                  const isPressed = pressedCodes.has(keyDef.code);
                  const isError = errorCode === keyDef.code;
                  const isTarget =
                    targetMainCode === keyDef.code || targetShiftCode === keyDef.code;
                  const isHoming = keyDef.code === 'KeyF' || keyDef.code === 'KeyJ';

                  const primaryLegend =
                    language === 'ru' && keyDef.ruLabel ? keyDef.ruLabel : keyDef.label;
                  const secondaryLegend =
                    language === 'ru'
                      ? keyDef.ruShiftLabel ?? (keyDef.ruLabel && !keyDef.isModifier ? keyDef.label : undefined)
                      : keyDef.shiftLabel;

                  const boxShadow = getKeyUnderglow(colIdx, isPressed, isTarget, isError);

                  return (
                    <button
                      key={keyDef.code}
                      type="button"
                      tabIndex={-1}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        onVirtualKeyClick?.(keyDef);
                      }}
                      style={{
                        flexGrow: keyDef.widthU,
                        flexBasis: 0,
                        boxShadow,
                      }}
                      aria-label={primaryLegend}
                      className={`keycap-surface group relative flex h-10 sm:h-12 md:h-[52px] flex-col justify-between rounded-lg border px-1.5 py-1 text-left cursor-pointer focus:outline-none ${
                        isPressed ? 'keycap-pressed' : ''
                      } ${
                        isError
                          ? 'border-red-500 bg-red-50 dark:bg-red-950/70 text-red-700 dark:text-red-200'
                          : isTarget
                            ? 'border-amber-500 dark:border-amber-400 bg-amber-50 dark:bg-[#231d14] text-slate-900 dark:text-amber-100'
                            : keyDef.isModifier
                              ? 'border-slate-300 dark:border-slate-700/80 bg-slate-200 dark:bg-[#191f2c] text-slate-700 dark:text-slate-300 shadow-[0_3px_0_0_rgba(148,163,184,0.8)] dark:shadow-[0_3px_0_0_rgba(10,13,20,0.95)]'
                              : 'border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#202736] text-slate-900 dark:text-slate-100 shadow-[0_3px_0_0_rgba(148,163,184,0.75)] dark:shadow-[0_3px_0_0_rgba(9,12,18,0.95)]'
                      }`}
                    >
                      {/* Top PBT dish highlight */}
                      <div className="flex w-full items-start justify-between leading-none">
                        <span
                          className={`font-mono-code font-semibold tracking-tight ${
                            keyDef.isModifier
                              ? 'text-[9px] sm:text-[11px]'
                              : 'text-[11px] sm:text-sm'
                          }`}
                        >
                          {keyDef.code === 'Space'
                            ? language === 'uz'
                              ? 'BO‘SH JOY'
                              : language === 'ru'
                                ? 'ПРОБЕЛ'
                                : 'SPACE'
                            : primaryLegend}
                        </span>
                        {secondaryLegend && (
                          <span className="hidden sm:inline font-mono-code text-[9px] text-slate-400 dark:text-slate-500">
                            {secondaryLegend}
                          </span>
                        )}
                      </div>

                      {/* Uzbek apostrophe tip on Quote key */}
                      {language === 'uz' && keyDef.code === 'Quote' && (
                        <span className="hidden md:block text-[9px] font-medium text-amber-600 dark:text-amber-400 leading-none">
                          o‘ / g‘
                        </span>
                      )}

                      {/* Homing bump on F and J */}
                      {isHoming && (
                        <span
                          aria-hidden="true"
                          className="mx-auto mb-0.5 h-[2px] w-3 rounded-full bg-slate-400 dark:bg-slate-500"
                        />
                      )}

                      {/* Optional finger guide bar */}
                      {showFingerGuide && !isHoming && (
                        <span
                          aria-hidden="true"
                          style={{ backgroundColor: FINGER_COLORS[keyDef.finger] }}
                          className="h-[2px] w-full rounded-full opacity-55"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
