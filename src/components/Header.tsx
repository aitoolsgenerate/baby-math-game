import { Volume2, VolumeX, Star, Coins, Settings, Award, Home } from 'lucide-react';
import type { ActiveRoute, Language, PlayerProgress, SoundSettings } from '../types/game';
import { t } from '../data/i18n';

interface HeaderProps {
  route: ActiveRoute;
  lang: Language;
  settings: SoundSettings;
  progress: PlayerProgress;
  onNavigate: (route: ActiveRoute) => void;
  onToggleSound: () => void;
}

export function Header({
  route,
  lang,
  settings,
  progress,
  onNavigate,
  onToggleSound,
}: HeaderProps) {
  const isHome = route === 'home';
  const isRewards = route === 'rewards';
  const isSettings = route === 'settings';

  return (
    <header className="sticky top-0 z-40 w-full bg-[#FFFBF2]/92 backdrop-blur-md border-b border-amber-200/60">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-3 py-2.5 sm:px-6 sm:py-3">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="font-display text-lg sm:text-2xl font-bold tracking-tight text-slate-800 whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 rounded-xl px-1"
        >
          <span
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400 text-white text-lg font-bold"
            style={{ boxShadow: '0 3px 0 #D97706' }}
            aria-hidden="true"
          >
            123
          </span>
          <span className="hidden xs:inline sm:inline">Baby Math Adventure</span>
        </button>

        {/* Zone 2: Clean concise navigation */}
        <nav className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 sm:px-3.5 text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isHome ? 'bg-sky-100 text-sky-800' : 'text-slate-600 hover:bg-amber-100/70 hover:text-slate-800'
            }`}
          >
            <Home className="h-4 w-4" />
            <span className="hidden md:inline">{t(lang, 'home')}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('rewards')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 sm:px-3.5 text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isRewards ? 'bg-amber-100 text-amber-800' : 'text-slate-600 hover:bg-amber-100/70 hover:text-slate-800'
            }`}
          >
            <Award className="h-4 w-4" />
            <span className="hidden md:inline">{t(lang, 'rewards')}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 sm:px-3.5 text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isSettings ? 'bg-violet-100 text-violet-800' : 'text-slate-600 hover:bg-amber-100/70 hover:text-slate-800'
            }`}
          >
            <Settings className="h-4 w-4" />
            <span className="hidden md:inline">{t(lang, 'settings')}</span>
          </button>
        </nav>

        {/* Zone 3: Progress counters + Sound toggle */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('rewards')}
            className="hidden sm:inline-flex items-center gap-3 text-sm font-display font-bold text-slate-700 cursor-pointer whitespace-nowrap px-2 py-1 rounded-xl hover:bg-amber-100/60"
            title={`${t(lang, 'stars')} & ${t(lang, 'coins')}`}
          >
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
              {progress.stars}
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Coins className="h-4 w-4 text-emerald-500" />
              {progress.coins}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            className={`toy-btn inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap shrink-0 ${
              settings.masterEnabled
                ? 'bg-emerald-500 text-white'
                : 'bg-slate-200 text-slate-600'
            }`}
            style={{
              boxShadow: settings.masterEnabled ? '0 3px 0 #047857' : '0 3px 0 #94A3B8',
            }}
            aria-label={settings.masterEnabled ? t(lang, 'soundOn') : t(lang, 'soundOff')}
          >
            {settings.masterEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            <span className="hidden sm:inline">
              {settings.masterEnabled ? t(lang, 'soundOn') : t(lang, 'soundOff')}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
