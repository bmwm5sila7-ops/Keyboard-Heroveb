import React, { useMemo, useState } from 'react';
import { Trash2, Trophy } from 'lucide-react';
import type { GameMode, StoredProgress } from '../types';

interface HistoryViewProps {
  progress: StoredProgress;
  onClearHistory: () => void;
}

const MODE_NAMES: Record<GameMode, string> = {
  letters: 'Harflar',
  words: 'So‘zlar',
  sentences: 'Gaplar',
  timed: 'Vaqtga qarshi',
  free: 'Erkin mashq',
  levels: 'Daraja',
};

const LANG_NAMES = {
  uz: 'O‘zbekcha',
  en: 'Inglizcha',
  ru: 'Ruscha',
};

export const HistoryView: React.FC<HistoryViewProps> = ({ progress, onClearHistory }) => {
  const [filterMode, setFilterMode] = useState<'all' | GameMode>('all');
  const [confirmClear, setConfirmClear] = useState(false);

  const filtered = useMemo(() => {
    if (filterMode === 'all') return progress.history;
    return progress.history.filter((item) => item.mode === filterMode);
  }, [progress.history, filterMode]);

  const summary = useMemo(() => {
    const list = progress.history;
    if (list.length === 0) {
      return { count: 0, bestWpm: 0, avgWpm: 0, avgAccuracy: 0 };
    }
    const bestWpm = Math.max(...list.map((r) => r.wpm));
    const avgWpm = Math.round(list.reduce((acc, r) => acc + r.wpm, 0) / list.length);
    const avgAccuracy = Math.round(
      list.reduce((acc, r) => acc + r.accuracy, 0) / list.length,
    );
    return { count: list.length, bestWpm, avgWpm, avgAccuracy };
  }, [progress.history]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Top Summary Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131823] p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Eng yuqori tezlik</div>
          <div className="mt-1 font-mono-code text-2xl font-bold text-amber-600 dark:text-amber-400 tabular-nums">
            {summary.bestWpm} WPM
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131823] p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">O‘rtacha tezlik</div>
          <div className="mt-1 font-mono-code text-2xl font-bold text-slate-900 dark:text-slate-50 tabular-nums">
            {summary.avgWpm} WPM
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131823] p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">O‘rtacha aniqlik</div>
          <div className="mt-1 font-mono-code text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {summary.avgAccuracy}%
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131823] p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Jami mashqlar</div>
          <div className="mt-1 font-mono-code text-2xl font-bold text-slate-900 dark:text-slate-50 tabular-nums">
            {summary.count}
          </div>
        </div>
      </div>

      {/* Filter & Clear Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-200/80 dark:bg-slate-900 p-1">
          {(
            [
              { id: 'all', label: 'Barchasi' },
              { id: 'letters', label: 'Harflar' },
              { id: 'words', label: 'So‘zlar' },
              { id: 'sentences', label: 'Gaplar' },
              { id: 'timed', label: 'Vaqtga qarshi' },
              { id: 'levels', label: 'Darajalar' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterMode(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                filterMode === tab.id
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {progress.history.length > 0 && (
          <div className="flex items-center gap-2">
            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-rose-500 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Tarixni tozalash</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClearHistory();
                    setConfirmClear(false);
                  }}
                  className="min-h-[40px] rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500 cursor-pointer whitespace-nowrap"
                >
                  Tasdiqlash
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="min-h-[40px] rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer whitespace-nowrap"
                >
                  Bekor qilish
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* History List */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131823]">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <Trophy className="h-9 w-9 text-slate-400 dark:text-slate-600" />
            <h3 className="mt-3 font-display text-lg font-semibold text-slate-800 dark:text-slate-200">
              Hozircha natijalar saqlanmagan
            </h3>
            <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
              Mashq maydonida birinchi matnni yakunlang — barcha tezlik, aniqlik va rekordlar
              avtomatik ravishda qurilmangizda saqlanadi.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0e131d] text-xs font-medium text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">Sana</th>
                  <th className="px-4 py-3">Rejim</th>
                  <th className="px-4 py-3">Til</th>
                  <th className="px-4 py-3 text-right">WPM</th>
                  <th className="px-4 py-3 text-right">CPM</th>
                  <th className="px-4 py-3 text-right">Aniqlik</th>
                  <th className="px-4 py-3 text-right">Xatolar</th>
                  <th className="px-4 py-3 text-right">Vaqt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 tabular-nums">
                {filtered.map((item) => {
                  const dateLabel = new Date(item.timestamp).toLocaleString('uz-UZ', {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  });
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-900/40 transition-colors"
                    >
                      <td className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {dateLabel}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {MODE_NAMES[item.mode]}
                        {item.isNewBest ? ' · Rekord' : ''}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {LANG_NAMES[item.language]}
                      </td>
                      <td className="px-4 py-3 text-right font-mono-code font-bold text-amber-600 dark:text-amber-400">
                        {item.wpm}
                      </td>
                      <td className="px-4 py-3 text-right font-mono-code text-slate-700 dark:text-slate-300">
                        {item.cpm}
                      </td>
                      <td className="px-4 py-3 text-right font-mono-code font-medium text-emerald-600 dark:text-emerald-400">
                        {item.accuracy}%
                      </td>
                      <td className="px-4 py-3 text-right font-mono-code text-rose-600 dark:text-rose-400">
                        {item.errors}
                      </td>
                      <td className="px-4 py-3 text-right font-mono-code text-slate-500 dark:text-slate-400">
                        {item.durationSec.toFixed(1)}s
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
