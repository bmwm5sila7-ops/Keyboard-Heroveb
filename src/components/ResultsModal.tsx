import React from 'react';
import { Award, RotateCcw, ArrowRight, X, AlertCircle } from 'lucide-react';
import type { SessionResult } from '../types';

interface ResultsModalProps {
  result: SessionResult | null;
  hasNextLevel: boolean;
  onReplay: () => void;
  onNext: () => void;
  onClose: () => void;
}

const MODE_LABELS: Record<SessionResult['mode'], string> = {
  letters: 'Harflar mashqi',
  words: 'So‘zlar tez yozish',
  sentences: 'Gaplar ko‘chirish',
  timed: 'Vaqtga qarshi',
  free: 'Erkin mashq',
  levels: 'Daraja mashqi',
};

const LANG_LABELS: Record<SessionResult['language'], string> = {
  uz: 'O‘zbekcha',
  en: 'Inglizcha',
  ru: 'Ruscha',
};

export const ResultsModal: React.FC<ResultsModalProps> = ({
  result,
  hasNextLevel,
  onReplay,
  onNext,
  onClose,
}) => {
  if (!result) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="result-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131823] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {MODE_LABELS[result.mode]} · {LANG_LABELS[result.language]}
              {result.isDaily ? ' · Kundalik mashq' : ''}
            </p>
            <h2
              id="result-modal-title"
              className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-slate-50"
            >
              Mashq yakunlandi
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {result.isNewBest && (
          <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-amber-400/50 bg-amber-50 dark:bg-amber-950/40 px-4 py-2.5 text-sm font-medium text-amber-800 dark:text-amber-200">
            <Award className="h-5 w-5 shrink-0 text-amber-500" />
            <span>Yangi shaxsiy rekord o‘rnatildi: {result.wpm} WPM</span>
          </div>
        )}

        {/* Primary Metrics Grid */}
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d111a] p-3.5">
            <div className="text-xs text-slate-500 dark:text-slate-400">Tezlik (WPM)</div>
            <div className="mt-1 font-mono-code text-2xl font-bold text-amber-600 dark:text-amber-400 tabular-nums">
              {result.wpm}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d111a] p-3.5">
            <div className="text-xs text-slate-500 dark:text-slate-400">Belgilar (CPM)</div>
            <div className="mt-1 font-mono-code text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {result.cpm}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d111a] p-3.5">
            <div className="text-xs text-slate-500 dark:text-slate-400">Aniqlik</div>
            <div className="mt-1 font-mono-code text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {result.accuracy}%
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d111a] p-3.5">
            <div className="text-xs text-slate-500 dark:text-slate-400">Xatolar</div>
            <div className="mt-1 font-mono-code text-2xl font-bold text-rose-600 dark:text-rose-400 tabular-nums">
              {result.errors}
            </div>
          </div>
        </div>

        {/* Secondary breakdown */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-y border-slate-200 dark:border-slate-800 py-3 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
          <span>Sarflangan vaqt: <strong className="text-slate-900 dark:text-slate-100">{result.durationSec.toFixed(1)} s</strong></span>
          <span>To‘g‘ri belgilar: <strong className="text-slate-900 dark:text-slate-100">{result.correctChars}</strong></span>
          <span>Xom tezlik: <strong className="text-slate-900 dark:text-slate-100">{result.rawWpm} WPM</strong></span>
        </div>

        {result.hardKeys.length > 0 && (
          <div className="mt-4">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400">
              <AlertCircle className="h-4 w-4 text-rose-500" />
              <span>Ko‘p xato qilingan tugmalar:</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {result.hardKeys.map((item) => (
                <div
                  key={item.char}
                  className="flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1 font-mono-code text-xs"
                >
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    {item.char === ' ' ? 'Bo‘sh joy' : item.char}
                  </span>
                  <span className="text-rose-600 dark:text-rose-400">×{item.count}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onReplay}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Qayta boshlash</span>
          </button>

          <button
            type="button"
            onClick={onNext}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-amber-500 px-5 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>{hasNextLevel ? 'Keyingi bosqich' : 'Yangi mashq'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
