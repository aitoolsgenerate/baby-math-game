import { Star, Coins, Trophy, CheckCircle2, Lock, ArrowLeft, Gift, Sparkles } from 'lucide-react';
import { APP_IMAGES, BADGE_DEFS, GAMES_META } from '../data/assets';
import { t } from '../data/i18n';
import type { GameId, Language, PlayerProgress } from '../types/game';
import { soundEngine } from '../utils/audio';

interface RewardsViewProps {
  lang: Language;
  progress: PlayerProgress;
  onBack: () => void;
  onSelectGame: (gameId: GameId) => void;
  onClaimDaily: () => void;
}

export function RewardsView({
  lang,
  progress,
  onBack,
  onSelectGame,
  onClaimDaily,
}: RewardsViewProps) {
  const isUr = lang === 'ur';
  const dailyDone = progress.dailyChallenge.completedGames.length;
  const dailyTarget = progress.dailyChallenge.targetGames;
  const dailyReady = dailyDone >= dailyTarget && !progress.dailyChallenge.claimed;

  const accuracy =
    progress.totalQuestionsAnswered > 0
      ? Math.round((progress.totalCorrectAnswers / progress.totalQuestionsAnswered) * 100)
      : 0;

  return (
    <div className="mx-auto w-full max-w-5xl px-3 sm:px-6 pb-14 pt-4">
      <div className="mb-5 flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="toy-btn inline-flex h-11 items-center gap-1.5 rounded-2xl bg-white px-4 font-display text-base font-bold text-slate-700 cursor-pointer"
          style={{ boxShadow: '0 4px 0 #CBD5E1' }}
        >
          <ArrowLeft className="h-5 w-5" />
          {t(lang, 'backHome')}
        </button>
        <h1 className={`font-display text-3xl font-bold text-slate-800 ${isUr ? 'urdu-text' : ''}`}>
          {t(lang, 'rewards')}
        </h1>
      </div>

      {/* Hero Trophy & Key Stats */}
      <div className="mb-6 grid grid-cols-1 md:grid-cols-12 gap-5 rounded-[2rem] bg-white p-6 toy-card items-center">
        <div className="md:col-span-3 flex justify-center">
          <div className="h-32 w-32 overflow-hidden rounded-3xl bg-[#FFFBF2] p-2">
            <img
              src={APP_IMAGES.trophy}
              alt="Star trophy"
              referrerPolicy="no-referrer"
              className="h-full w-full rounded-2xl object-contain"
            />
          </div>
        </div>
        <div className="md:col-span-9 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-2xl bg-amber-50 p-4 text-center">
            <Star className="mx-auto h-6 w-6 fill-amber-400 text-amber-500" />
            <div className="mt-1 font-display text-3xl font-bold text-amber-700 tabular-nums">{progress.stars}</div>
            <div className="text-xs font-bold text-amber-800/80">{t(lang, 'stars')}</div>
          </div>
          <div className="rounded-2xl bg-emerald-50 p-4 text-center">
            <Coins className="mx-auto h-6 w-6 text-emerald-500" />
            <div className="mt-1 font-display text-3xl font-bold text-emerald-700 tabular-nums">{progress.coins}</div>
            <div className="text-xs font-bold text-emerald-800/80">{t(lang, 'coins')}</div>
          </div>
          <div className="rounded-2xl bg-sky-50 p-4 text-center">
            <Trophy className="mx-auto h-6 w-6 text-sky-500" />
            <div className="mt-1 font-display text-3xl font-bold text-sky-700 tabular-nums">{progress.totalGamesPlayed}</div>
            <div className="text-xs font-bold text-sky-800/80">{t(lang, 'played')}</div>
          </div>
          <div className="rounded-2xl bg-violet-50 p-4 text-center">
            <CheckCircle2 className="mx-auto h-6 w-6 text-violet-500" />
            <div className="mt-1 font-display text-3xl font-bold text-violet-700 tabular-nums">{accuracy}%</div>
            <div className="text-xs font-bold text-violet-800/80">{t(lang, 'correct')}</div>
          </div>
        </div>
      </div>

      {/* Daily Challenge Card */}
      <div className="mb-6 rounded-[2rem] bg-amber-50 p-5 sm:p-6 toy-card">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Gift className="h-5 w-5 text-amber-600" />
              <h2 className="font-display text-xl font-bold text-amber-900">{t(lang, 'dailyChallenge')}</h2>
            </div>
            <p className="mt-1 text-sm font-semibold text-amber-900/75">{t(lang, 'dailyDesc')}</p>
          </div>
          {dailyReady && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playCelebration();
                onClaimDaily();
              }}
              className="toy-btn inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-5 py-3 font-display font-bold text-white cursor-pointer"
              style={{ boxShadow: '0 4px 0 #047857' }}
            >
              <Sparkles className="h-5 w-5" />
              {t(lang, 'dailyClaim')}
            </button>
          )}
          {progress.dailyChallenge.claimed && (
            <span className="inline-flex items-center gap-1.5 font-display font-bold text-emerald-700">
              <CheckCircle2 className="h-5 w-5" />
              {t(lang, 'dailyDone')}
            </span>
          )}
        </div>
        <div className="mt-4 h-3.5 w-full overflow-hidden rounded-full bg-white">
          <div
            className="h-full rounded-full bg-amber-500 transition-all duration-300"
            style={{ width: `${Math.min(100, (dailyDone / dailyTarget) * 100)}%` }}
          />
        </div>
      </div>

      {/* Achievement Badges */}
      <section className="mb-6 rounded-[2rem] bg-white p-5 sm:p-6 toy-card">
        <h2 className={`font-display text-2xl font-bold text-slate-800 mb-4 ${isUr ? 'urdu-text' : ''}`}>
          {t(lang, 'badges')} ({progress.unlockedBadges.length}/{BADGE_DEFS.length})
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {BADGE_DEFS.map((b) => {
            const unlocked = progress.unlockedBadges.includes(b.id);
            return (
              <div
                key={b.id}
                className={`rounded-2xl p-4 text-center border-2 transition-colors ${
                  unlocked ? 'bg-amber-50/70 border-amber-200' : 'bg-slate-50 border-slate-100 opacity-65'
                }`}
              >
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm">
                  {unlocked ? b.emoji : <Lock className="h-6 w-6 text-slate-400" />}
                </div>
                <div className="mt-2.5 font-display text-base font-bold text-slate-800 leading-tight">
                  {isUr ? b.titleUr : b.titleEn}
                </div>
                <div className="mt-1 text-xs font-semibold text-slate-500">
                  {isUr ? b.descUr : b.descEn}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Traced Numbers Progress */}
      <section className="mb-6 rounded-[2rem] bg-white p-5 sm:p-6 toy-card">
        <div className="flex items-center justify-between gap-3 mb-3">
          <h2 className="font-display text-2xl font-bold text-slate-800">
            {isUr ? 'لکھے گئے نمبر (0–9)' : 'Traced Numbers (0–9)'}
          </h2>
          <button
            type="button"
            onClick={() => onSelectGame('number-tracing')}
            className="text-sm font-bold text-fuchsia-600 hover:underline cursor-pointer"
          >
            {isUr ? 'مشق کریں →' : 'Practice →'}
          </button>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => {
            const done = progress.tracedNumbers.includes(n);
            return (
              <div
                key={n}
                className={`flex h-12 w-12 items-center justify-center rounded-2xl font-display text-2xl font-bold ${
                  done ? 'bg-fuchsia-500 text-white' : 'bg-slate-100 text-slate-400'
                }`}
              >
                {n}
              </div>
            );
          })}
        </div>
      </section>

      {/* Learning History */}
      <section className="rounded-[2rem] bg-white p-5 sm:p-6 toy-card">
        <h2 className={`font-display text-2xl font-bold text-slate-800 mb-4 ${isUr ? 'urdu-text' : ''}`}>
          {t(lang, 'history')}
        </h2>
        {progress.history.length === 0 ? (
          <p className="rounded-2xl bg-slate-50 p-6 text-center text-sm font-semibold text-slate-500">
            {t(lang, 'noHistory')}
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {progress.history.slice(0, 12).map((h) => {
              const g = GAMES_META.find((m) => m.id === h.gameId);
              return (
                <div key={h.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                  <div className="font-bold text-slate-800">
                    {g ? (isUr ? g.titleUr : g.titleEn) : h.gameId}
                    <span className="ml-2 text-xs font-semibold text-slate-400">
                      {new Date(h.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 font-bold tabular-nums">
                    <span className="text-slate-600">{h.score}/{h.total}</span>
                    <span className="inline-flex items-center gap-1 text-amber-600">
                      <Star className="h-4 w-4 fill-amber-400" />
                      +{h.starsEarned}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
