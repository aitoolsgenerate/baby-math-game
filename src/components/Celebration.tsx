import { useMemo } from 'react';
import { Star, Coins, RotateCcw, Home } from 'lucide-react';
import { APP_IMAGES, BADGE_DEFS } from '../data/assets';
import { t } from '../data/i18n';
import type { Language } from '../types/game';

interface ConfettiBurstProps {
  active: boolean;
}

const CONFETTI_COLORS = ['#F43F5E', '#F59E0B', '#10B981', '#0EA5E9', '#8B5CF6', '#EC4899', '#EAB308'];

export function ConfettiBurst({ active }: ConfettiBurstProps) {
  const pieces = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        left: `${(i * 3.7 + (i % 5) * 1.4) % 98}%`,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        delay: `${(i % 7) * 0.12}s`,
        duration: `${2.2 + (i % 4) * 0.45}s`,
        size: i % 3 === 0 ? 12 : 9,
        round: i % 2 === 0,
      })),
    [],
  );

  if (!active) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={p.id}
          className="animate-confetti fixed top-0 block"
          style={{
            left: p.left,
            width: `${p.size}px`,
            height: `${p.round ? p.size : p.size * 1.5}px`,
            borderRadius: p.round ? '999px' : '4px',
            backgroundColor: p.color,
            animationDelay: p.delay,
            animationDuration: p.duration,
          }}
        />
      ))}
    </div>
  );
}

interface CompletionModalProps {
  lang: Language;
  starsEarned: number;
  coinsEarned: number;
  score: number;
  total: number;
  newBadges: string[];
  onPlayAgain: () => void;
  onGoHome: () => void;
}

export function CompletionScreen({
  lang,
  starsEarned,
  coinsEarned,
  score,
  total,
  newBadges,
  onPlayAgain,
  onGoHome,
}: CompletionModalProps) {
  const isUr = lang === 'ur';

  return (
    <div className="relative mx-auto max-w-xl rounded-[2rem] bg-white p-6 sm:p-8 text-center toy-card animate-pop-in">
      <ConfettiBurst active />
      <div className="mx-auto mb-4 h-36 w-36 overflow-hidden rounded-3xl bg-[#FFFBF2] p-2">
        <img
          src={APP_IMAGES.trophy}
          alt="Star Trophy"
          referrerPolicy="no-referrer"
          className="h-full w-full rounded-2xl object-contain"
        />
      </div>

      <h2 className={`font-display text-3xl sm:text-4xl font-bold text-slate-800 ${isUr ? 'urdu-text' : ''}`}>
        {t(lang, 'greatJob')}
      </h2>
      <p className={`mt-1 text-base sm:text-lg font-semibold text-slate-500 ${isUr ? 'urdu-text' : ''}`}>
        {t(lang, 'roundComplete')} · {score}/{total}
      </p>

      {/* Stars row */}
      <div className="mt-5 flex items-center justify-center gap-3">
        {[1, 2, 3].map((idx) => (
          <div
            key={idx}
            className={`flex h-14 w-14 items-center justify-center rounded-2xl transition-transform ${
              idx <= Math.min(3, starsEarned)
                ? 'bg-amber-100 text-amber-500 scale-105'
                : 'bg-slate-100 text-slate-300'
            }`}
          >
            <Star
              className="h-9 w-9"
              fill={idx <= Math.min(3, starsEarned) ? '#F59E0B' : 'none'}
            />
          </div>
        ))}
      </div>

      {/* Rewards summary */}
      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-amber-50 px-4 py-3">
          <div className="flex items-center justify-center gap-1.5 text-amber-700 font-display text-2xl font-bold tabular-nums">
            <Star className="h-6 w-6 fill-amber-400 text-amber-500" />
            +{starsEarned}
          </div>
          <div className="text-xs font-bold text-amber-700/80">{t(lang, 'starsEarned')}</div>
        </div>
        <div className="rounded-2xl bg-emerald-50 px-4 py-3">
          <div className="flex items-center justify-center gap-1.5 text-emerald-700 font-display text-2xl font-bold tabular-nums">
            <Coins className="h-6 w-6 text-emerald-500" />
            +{coinsEarned}
          </div>
          <div className="text-xs font-bold text-emerald-700/80">{t(lang, 'coinsEarned')}</div>
        </div>
      </div>

      {newBadges.length > 0 && (
        <div className="mt-5 rounded-2xl bg-violet-50 p-4">
          <p className="text-sm font-bold text-violet-700 mb-2">
            {isUr ? 'نیا بیج ملا!' : 'New Badge Unlocked!'}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {newBadges.map((bid) => {
              const badge = BADGE_DEFS.find((b) => b.id === bid);
              if (!badge) return null;
              return (
                <div
                  key={bid}
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-bold text-slate-700 shadow-sm"
                >
                  <span className="text-xl" aria-hidden="true">{badge.emoji}</span>
                  <span>{isUr ? badge.titleUr : badge.titleEn}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
        <button
          type="button"
          onClick={onPlayAgain}
          className="toy-btn w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-7 py-3.5 font-display text-lg font-bold text-white cursor-pointer whitespace-nowrap"
          style={{ boxShadow: '0 5px 0 #047857' }}
        >
          <RotateCcw className="h-5 w-5" />
          {t(lang, 'playAgain')}
        </button>
        <button
          type="button"
          onClick={onGoHome}
          className="toy-btn w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-sky-500 px-7 py-3.5 font-display text-lg font-bold text-white cursor-pointer whitespace-nowrap"
          style={{ boxShadow: '0 5px 0 #0369A1' }}
        >
          <Home className="h-5 w-5" />
          {t(lang, 'chooseAnother')}
        </button>
      </div>
    </div>
  );
}
