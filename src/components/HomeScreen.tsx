import { useRef } from 'react';
import { Play, Star, Coins, Gift, CheckCircle2, Globe2, Sparkles } from 'lucide-react';
import { APP_IMAGES, GAMES_META, LEVEL_INFO } from '../data/assets';
import { NUMBER_WORDS_EN, NUMBER_WORDS_UR, t } from '../data/i18n';
import type { ActiveRoute, GameId, Language, LearningLevel, PlayerProgress, SoundSettings } from '../types/game';
import { soundEngine } from '../utils/audio';
import { GameIcon, NumberBlock } from './MathObject';

interface HomeScreenProps {
  settings: SoundSettings;
  progress: PlayerProgress;
  onSelectGame: (gameId: GameId) => void;
  onNavigate: (route: ActiveRoute) => void;
  onChangeLevel: (level: LearningLevel) => void;
  onChangeLanguage: (lang: Language) => void;
  onClaimDaily: () => void;
}

export function HomeScreen({
  settings,
  progress,
  onSelectGame,
  onNavigate,
  onChangeLevel,
  onChangeLanguage,
  onClaimDaily,
}: HomeScreenProps) {
  const gamesRef = useRef<HTMLElement>(null);
  const lang = settings.language;
  const isUr = lang === 'ur';

  const scrollToGames = () => {
    soundEngine.playPop();
    soundEngine.speak(
      'Let us play Baby Math Adventure! Pick a fun game below!',
      'آئیے بے بی میتھ ایڈونچر کھیلیں! نیچے سے کوئی مزے دار کھیل چنیں!',
    );
    gamesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleNumberTap = (num: number) => {
    soundEngine.playCountBeep(num);
    soundEngine.speak(NUMBER_WORDS_EN[num], NUMBER_WORDS_UR[num]);
  };

  const dailyDone = progress.dailyChallenge.completedGames.length;
  const dailyTarget = progress.dailyChallenge.targetGames;
  const dailyReady = dailyDone >= dailyTarget && !progress.dailyChallenge.claimed;

  return (
    <div className="mx-auto w-full max-w-6xl px-3 sm:px-6 pb-14 pt-4">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden rounded-[2rem] bg-sky-100 toy-card mb-8">
        <img
          src={APP_IMAGES.meadow}
          alt="Sunny meadow landscape"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-bottom"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(105deg, rgba(255,251,242,0.92) 0%, rgba(255,251,242,0.82) 52%, rgba(255,251,242,0.45) 100%)',
          }}
        />

        {/* Animated subtle floating fruits, balloons & stars */}
        <span className="pointer-events-none absolute right-6 top-6 text-3xl sm:text-4xl animate-float-slow select-none" aria-hidden="true">
          🎈
        </span>
        <span className="pointer-events-none absolute left-[46%] top-5 text-2xl sm:text-3xl animate-float-alt select-none hidden sm:block" aria-hidden="true">
          ⭐
        </span>
        <span className="pointer-events-none absolute right-10 bottom-8 text-3xl animate-float-alt select-none hidden md:block" aria-hidden="true">
          🍎
        </span>

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-center p-6 sm:p-10">
          <div className="md:col-span-7 text-center md:text-left">
            <h1 className={`font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-800 leading-[1.08] ${isUr ? 'urdu-text md:text-right' : ''}`} style={{ textWrap: 'balance' }}>
              {t(lang, 'appTitle')}
            </h1>
            <p className={`mt-2.5 text-lg sm:text-2xl font-bold text-sky-800 ${isUr ? 'urdu-text md:text-right' : ''}`}>
              {t(lang, 'subtitle')}
            </p>

            {/* Primary CTA + Quick Language Switcher */}
            <div className="mt-6 flex flex-wrap items-center justify-center md:justify-start gap-3">
              <button
                type="button"
                onClick={scrollToGames}
                className="toy-btn animate-pulse-soft inline-flex items-center gap-3 rounded-[1.5rem] bg-rose-500 px-8 py-4 font-display text-xl sm:text-2xl font-bold text-white cursor-pointer whitespace-nowrap"
                style={{ boxShadow: '0 6px 0 #BE123C' }}
              >
                <Play className="h-6 w-6 fill-white" />
                {t(lang, 'startPlaying')}
              </button>

              <button
                type="button"
                onClick={() => {
                  const nextLang: Language = lang === 'en' ? 'ur' : 'en';
                  soundEngine.playTap();
                  onChangeLanguage(nextLang);
                }}
                className="toy-btn inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-3.5 font-display text-base font-bold text-slate-700 cursor-pointer whitespace-nowrap"
                style={{ boxShadow: '0 4px 0 #CBD5E1' }}
              >
                <Globe2 className="h-5 w-5 text-sky-500" />
                <span>{lang === 'en' ? 'اردو / English' : 'English / اردو'}</span>
              </button>
            </div>

            {/* Compact Player Progress Line */}
            <div className="mt-6 inline-flex flex-wrap items-center justify-center md:justify-start gap-x-4 gap-y-2 rounded-2xl bg-white/90 px-4 py-2.5 text-sm sm:text-base font-bold text-slate-700">
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Star className="h-5 w-5 fill-amber-400 text-amber-500" />
                {progress.stars} {t(lang, 'stars')}
              </span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Coins className="h-5 w-5 text-emerald-500" />
                {progress.coins} {t(lang, 'coins')}
              </span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span className="tabular-nums">
                {progress.totalGamesPlayed} {t(lang, 'played')}
              </span>
            </div>
          </div>

          {/* Cute Baby Mascot */}
          <div className="md:col-span-5 flex justify-center">
            <button
              type="button"
              onClick={() => {
                soundEngine.playCorrect();
                soundEngine.speak(
                  'Hello little friend! Tap any number block or start playing!',
                  'ہیلو ننھے دوست! کسی بھی نمبر کو دبائیں یا کھیلنا شروع کریں!',
                );
              }}
              className="group relative h-56 w-56 sm:h-68 sm:w-68 overflow-hidden rounded-[2.5rem] bg-[#FFFBF2] p-2 cursor-pointer transition-transform hover:scale-[1.03] active:scale-[0.98]"
              style={{ boxShadow: '0 10px 0 rgba(14,165,233,0.18), 0 18px 36px rgba(36,48,68,0.14)' }}
              aria-label="Tap mascot to say hello"
            >
              <img
                src={APP_IMAGES.mascot}
                alt="Cheerful baby mascot waving hello"
                referrerPolicy="no-referrer"
                className="h-full w-full rounded-[2rem] object-cover"
              />
            </button>
          </div>
        </div>
      </section>

      {/* INTERACTIVE 3D NUMBERS 1 TO 10 STRIP */}
      <section className="mb-8 rounded-[2rem] bg-white p-5 sm:p-6 toy-card">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className={`font-display text-xl sm:text-2xl font-bold text-slate-800 ${isUr ? 'urdu-text' : ''}`}>
            {isUr ? '1 سے 10 تک نمبر سنیں' : 'Tap to Hear Numbers 1 to 10'}
          </h2>
          <span className="text-xs sm:text-sm font-bold text-slate-500 whitespace-nowrap">
            {isUr ? 'سننے کے لیے دبائیں' : 'Interactive blocks'}
          </span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-3.5">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
            <NumberBlock
              key={num}
              value={num}
              size="md"
              onClick={() => handleNumberTap(num)}
            />
          ))}
        </div>
      </section>

      {/* AGE-BASED LEARNING LEVEL + DAILY CHALLENGE */}
      <section className="mb-8 grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-[2rem] bg-white p-5 sm:p-6 toy-card">
          <h2 className={`font-display text-xl font-bold text-slate-800 mb-3 ${isUr ? 'urdu-text' : ''}`}>
            {t(lang, 'pickLevel')}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(['beginner', 'intermediate', 'advanced'] as LearningLevel[]).map((lvl) => {
              const info = LEVEL_INFO[lvl];
              const active = settings.level === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    onChangeLevel(lvl);
                  }}
                  className={`toy-btn rounded-2xl p-4 text-left cursor-pointer border-2 transition-colors ${
                    active ? 'border-transparent text-white' : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                  style={
                    active
                      ? { backgroundColor: info.color, boxShadow: '0 4px 0 rgba(0,0,0,0.18)' }
                      : { boxShadow: '0 4px 0 #E2E8F0' }
                  }
                >
                  <div className="font-display text-lg font-bold leading-snug">
                    {isUr ? info.labelUr : info.labelEn}
                  </div>
                  <div className={`text-xs font-bold mt-0.5 ${active ? 'text-white/90' : 'text-slate-500'}`}>
                    {isUr ? info.ageUr : info.ageEn} · {info.rangeEn}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Daily Learning Challenge */}
        <div className="lg:col-span-5 rounded-[2rem] bg-amber-50 p-5 sm:p-6 toy-card flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-amber-800 mb-1">
              <Gift className="h-5 w-5 text-amber-500" />
              <h2 className={`font-display text-xl font-bold ${isUr ? 'urdu-text' : ''}`}>
                {t(lang, 'dailyChallenge')}
              </h2>
            </div>
            <p className={`text-sm font-semibold text-amber-900/75 ${isUr ? 'urdu-text' : ''}`}>
              {t(lang, 'dailyDesc')}
            </p>
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between text-xs font-bold text-amber-800 mb-1.5 tabular-nums">
              <span>{Math.min(dailyDone, dailyTarget)} / {dailyTarget} games</span>
              {progress.dailyChallenge.claimed && (
                <span className="inline-flex items-center gap-1 text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  {t(lang, 'dailyDone')}
                </span>
              )}
            </div>
            <div className="h-3.5 w-full overflow-hidden rounded-full bg-white">
              <div
                className="h-full rounded-full bg-amber-500 transition-all duration-300"
                style={{ width: `${Math.min(100, (dailyDone / dailyTarget) * 100)}%` }}
              />
            </div>

            {dailyReady && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playCelebration();
                  onClaimDaily();
                }}
                className="toy-btn mt-3 w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 py-2.5 font-display text-base font-bold text-white cursor-pointer"
                style={{ boxShadow: '0 4px 0 #047857' }}
              >
                <Sparkles className="h-5 w-5" />
                {t(lang, 'dailyClaim')}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ALL 12 MINI-GAMES HUB */}
      <section ref={gamesRef} id="games-hub" className="scroll-mt-24">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className={`font-display text-3xl sm:text-4xl font-bold text-slate-800 ${isUr ? 'urdu-text' : ''}`}>
              {t(lang, 'allGames')}
            </h2>
            <p className="text-sm sm:text-base font-semibold text-slate-500 mt-1">
              {isUr
                ? 'تمام 12 کھیل بچوں کے لیے تیار ہیں — کسی پر بھی کلک کریں!'
                : '12 playful math activities designed for little hands and big smiles.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('rewards')}
            className="text-sm font-bold text-sky-700 hover:underline cursor-pointer whitespace-nowrap"
          >
            {t(lang, 'rewards')} →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
          {GAMES_META.map((game) => {
            const best = progress.bestStarsByGame[game.id] ?? 0;
            const plays = progress.completedCountByGame[game.id] ?? 0;
            return (
              <button
                key={game.id}
                type="button"
                onClick={() => {
                  soundEngine.playPop();
                  onSelectGame(game.id);
                }}
                className="toy-btn group flex flex-col justify-between rounded-[1.75rem] bg-white p-5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
                style={{
                  boxShadow: `0 6px 0 ${game.shadowColor}26, 0 10px 22px rgba(36,48,68,0.06)`,
                  backgroundColor: '#FFFFFF',
                }}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div
                      className="flex h-14 w-14 items-center justify-center rounded-2xl text-white transition-transform group-hover:scale-105"
                      style={{
                        backgroundColor: game.color,
                        boxShadow: `0 4px 0 ${game.shadowColor}`,
                      }}
                    >
                      <GameIcon iconKey={game.iconKey} className="h-7 w-7" />
                    </div>

                    {/* Stars indicator */}
                    <div className="flex items-center gap-0.5 pt-1" aria-label={`Best stars: ${best}`}>
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`h-4 w-4 ${s <= best ? 'fill-amber-400 text-amber-500' : 'text-slate-200'}`}
                        />
                      ))}
                    </div>
                  </div>

                  <h3 className={`font-display text-xl font-bold text-slate-800 leading-snug ${isUr ? 'urdu-text text-right' : ''}`}>
                    {isUr ? game.titleUr : game.titleEn}
                  </h3>
                  <p className={`mt-1 text-sm font-semibold text-slate-500 ${isUr ? 'urdu-text text-right' : ''}`}>
                    {isUr ? game.subtitleUr : game.subtitleEn}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-100 text-xs font-bold">
                  <span style={{ color: game.textColor }}>
                    {isUr ? LEVEL_INFO[game.recommendedLevel].ageUr : LEVEL_INFO[game.recommendedLevel].ageEn}
                  </span>
                  <span className="text-slate-400 tabular-nums">
                    {plays > 0 ? `${plays} ${t(lang, 'played')}` : isUr ? 'شروع کریں' : 'Play'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Cute Animal Friends Footer Banner */}
      <section className="mt-10 overflow-hidden rounded-[2rem] bg-white toy-card grid grid-cols-1 md:grid-cols-12 items-stretch">
        <div className="md:col-span-6 relative min-h-[210px] bg-emerald-50">
          <img
            src={APP_IMAGES.friends}
            alt="Cute cartoon bear, bunny, duckling, and kitten playing with colorful blocks"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="md:col-span-6 flex flex-col justify-center p-6 sm:p-8">
          <h2 className={`font-display text-2xl sm:text-3xl font-bold text-slate-800 ${isUr ? 'urdu-text' : ''}`}>
            {isUr ? 'بچوں کے لیے محفوظ سیکھنے کی دنیا' : 'Safe, Gentle & Joyful Learning'}
          </h2>
          <p className={`mt-2 text-sm sm:text-base font-semibold text-slate-500 leading-relaxed ${isUr ? 'urdu-text' : ''}`}>
            {isUr
              ? 'کوئی اشتہارات نہیں، کوئی دباؤ نہیں۔ آپ کے بچے کی پیشرفت آپ کے اپنے آلے پر محفوظ رہتی ہے۔'
              : 'Zero ads, no stressful timers, friendly voice encouragement, and automatic local progress saving right on your device.'}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="toy-btn inline-flex items-center rounded-2xl bg-violet-500 px-5 py-2.5 font-display text-sm font-bold text-white cursor-pointer"
              style={{ boxShadow: '0 4px 0 #6D28D9' }}
            >
              {t(lang, 'parentSettings')}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('rewards')}
              className="toy-btn inline-flex items-center rounded-2xl bg-amber-400 px-5 py-2.5 font-display text-sm font-bold text-amber-950 cursor-pointer"
              style={{ boxShadow: '0 4px 0 #D97706' }}
            >
              {t(lang, 'badges')}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
