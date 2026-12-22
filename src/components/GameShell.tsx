import type { ReactNode } from 'react';
import { ArrowLeft, Volume2, Star } from 'lucide-react';
import type { GameMeta, Language } from '../types/game';
import { t } from '../data/i18n';
import { GameIcon } from './MathObject';

interface GameShellProps {
  meta: GameMeta;
  lang: Language;
  roundIndex: number;
  totalRounds: number;
  starsThisRound: number;
  onBack: () => void;
  onRepeatVoice?: () => void;
  rightSlot?: ReactNode;
  children: ReactNode;
}

export function GameShell({
  meta,
  lang,
  roundIndex,
  totalRounds,
  starsThisRound,
  onBack,
  onRepeatVoice,
  rightSlot,
  children,
}: GameShellProps) {
  const isUr = lang === 'ur';
  const progressPct = Math.min(100, Math.round(((roundIndex) / Math.max(1, totalRounds)) * 100));

  return (
    <div className="mx-auto w-full max-w-5xl px-3 sm:px-6 pb-10 pt-3">
      {/* Unobtrusive Game HUD Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-white px-3.5 py-2.5 sm:px-5 sm:py-3 toy-card">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="toy-btn inline-flex h-11 shrink-0 items-center gap-1.5 rounded-2xl bg-slate-100 px-3.5 font-display text-sm sm:text-base font-bold text-slate-700 hover:bg-slate-200 cursor-pointer whitespace-nowrap"
            style={{ boxShadow: '0 4px 0 #CBD5E1' }}
            aria-label={t(lang, 'backHome')}
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="hidden sm:inline">{t(lang, 'backHome')}</span>
          </button>

          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-white"
              style={{ backgroundColor: meta.color, boxShadow: `0 3px 0 ${meta.shadowColor}` }}
            >
              <GameIcon iconKey={meta.iconKey} className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h1 className={`font-display text-lg sm:text-xl font-bold leading-tight text-slate-800 truncate ${isUr ? 'urdu-text' : ''}`}>
                {isUr ? meta.titleUr : meta.titleEn}
              </h1>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {rightSlot}
          {onRepeatVoice && (
            <button
              type="button"
              onClick={onRepeatVoice}
              className="toy-btn inline-flex h-11 items-center gap-1.5 rounded-2xl bg-amber-400 px-3.5 font-display text-sm font-bold text-amber-950 cursor-pointer whitespace-nowrap"
              style={{ boxShadow: '0 4px 0 #D97706' }}
              title={t(lang, 'repeatVoice')}
            >
              <Volume2 className="h-5 w-5" />
              <span className="hidden sm:inline">{t(lang, 'repeatVoice')}</span>
            </button>
          )}
          <div className="inline-flex h-11 items-center gap-1.5 rounded-2xl bg-amber-50 px-3 font-display text-base font-bold text-amber-700 tabular-nums whitespace-nowrap">
            <Star className="h-5 w-5 fill-amber-400 text-amber-500" />
            <span>{starsThisRound}</span>
          </div>
        </div>
      </div>

      {/* Progress Track */}
      {totalRounds > 0 && (
        <div className="mb-5 flex items-center gap-3 px-1">
          <div className="h-3.5 flex-1 overflow-hidden rounded-full bg-white shadow-inner">
            <div
              className="h-full rounded-full transition-all duration-300 ease-out"
              style={{ width: `${progressPct}%`, backgroundColor: meta.color }}
            />
          </div>
          <span className="font-display text-sm font-bold text-slate-500 tabular-nums shrink-0">
            {Math.min(roundIndex + 1, totalRounds)} / {totalRounds}
          </span>
        </div>
      )}

      {/* Main Play Stage */}
      <div className="rounded-[2rem] bg-white p-4 sm:p-8 toy-card">{children}</div>
    </div>
  );
}
