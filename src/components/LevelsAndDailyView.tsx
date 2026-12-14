import React from 'react';
import { Calendar, CheckCircle2, Play, Star } from 'lucide-react';
import { LEVELS, getDailyChallengePrompt } from '../data/corpus';
import { calculateDailyStreak, getTodayDateString } from '../utils/storage';
import type { Language, LevelDefinition, StoredProgress } from '../types';

interface LevelsAndDailyViewProps {
  language: Language;
  progress: StoredProgress;
  onStartLevel: (level: LevelDefinition) => void;
  onStartDaily: () => void;
}

export const LevelsAndDailyView: React.FC<LevelsAndDailyViewProps> = ({
  language,
  progress,
  onStartLevel,
  onStartDaily,
}) => {
  const today = getTodayDateString();
  const dailyCompletedToday = progress.dailyCompletedDates.includes(today);
  const streak = calculateDailyStreak(progress.dailyCompletedDates);
  const dailyInfo = getDailyChallengePrompt(today, language);

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      {/* Daily Challenge Card */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131823] p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <Calendar className="h-4 w-4 text-amber-500" />
              <span>{dailyInfo.title}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                Ketma-ketlik: <strong className="text-slate-900 dark:text-slate-100">{streak} kun</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>Maqsad: {dailyInfo.targetWpm} WPM</span>
            </div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-50">
              Kundalik mashq
            </h2>
            <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Har kuni yangilanadigan maxsus matn orqali barqaror yozish odatini shakllantiring.
              Bugungi mashqni tugatib kunlik seriyangizni saqlab qoling.
            </p>
          </div>

          <div className="flex flex-col items-start md:items-end gap-2 shrink-0">
            {dailyCompletedToday && (
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                <span>Bugungi mashq bajarilgan</span>
              </div>
            )}
            <button
              type="button"
              onClick={onStartDaily}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Play className="h-4 w-4" />
              <span>{dailyCompletedToday ? 'Qayta bajarish' : 'Kundalik mashqni boshlash'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* 10 Progressive Levels */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-50">
            Bosqichma-bosqich darajalar
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Bajarilgan: {Object.keys(progress.completedLevels).length} / {LEVELS.length}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {LEVELS.map((lvl) => {
            const record = progress.completedLevels[lvl.id];
            const stars = record?.stars ?? 0;

            return (
              <div
                key={lvl.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131823] p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                      {lvl.number}-bosqich · Maqsad {lvl.targetWpm} WPM · {lvl.minAccuracy}%
                    </span>
                    <div className="flex items-center gap-1" aria-label={`${stars} yulduz`}>
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`h-4 w-4 ${
                            s <= stars
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-300 dark:text-slate-700'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <h3 className="mt-2 font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
                    {lvl.titleUz}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    {lvl.subtitleUz}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800/80 pt-3.5">
                  <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {record ? (
                      <span>
                        Rekord: <strong className="text-slate-900 dark:text-slate-100">{record.bestWpm} WPM</strong> ({record.bestAccuracy}%)
                      </span>
                    ) : (
                      <span>Hali bajarilmagan</span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onStartLevel(lvl)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-amber-500 hover:bg-amber-500 hover:text-slate-950 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>Boshlash</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
