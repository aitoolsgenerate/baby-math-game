import { GAMES_META } from '../data/assets';
import type { GameId, Language } from '../types/game';
import { soundEngine } from '../utils/audio';
import { GameIcon } from './MathObject';

interface GameQuickNavProps {
  activeGameId: GameId;
  lang: Language;
  onSelect: (gameId: GameId) => void;
}

export function GameQuickNav({ activeGameId, lang, onSelect }: GameQuickNavProps) {
  const isUr = lang === 'ur';
  return (
    <div className="mx-auto w-full max-w-5xl px-3 sm:px-6 pt-3">
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {GAMES_META.map((game) => {
          const active = game.id === activeGameId;
          return (
            <button
              key={game.id}
              type="button"
              onClick={() => {
                soundEngine.playTap();
                onSelect(game.id);
              }}
              className={`inline-flex items-center gap-1.5 rounded-2xl px-3 py-2 text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                active ? 'text-white scale-[1.03]' : 'bg-white text-slate-600 hover:bg-amber-50'
              }`}
              style={
                active
                  ? { backgroundColor: game.color, boxShadow: `0 3px 0 ${game.shadowColor}` }
                  : { boxShadow: '0 2px 0 rgba(0,0,0,0.06)' }
              }
            >
              <GameIcon iconKey={game.iconKey} className="h-4 w-4" />
              <span>{isUr ? game.titleUr : game.titleEn}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
