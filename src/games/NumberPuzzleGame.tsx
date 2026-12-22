import { useEffect, useState, useCallback } from 'react';
import { CheckCircle2, Shuffle } from 'lucide-react';
import { GAMES_META } from '../data/assets';
import { NUMBER_WORDS_EN, NUMBER_WORDS_UR } from '../data/i18n';
import { soundEngine } from '../utils/audio';
import { shuffle, type GameCommonProps } from '../utils/gameHelpers';
import { GameShell } from '../components/GameShell';
import { CompletionScreen } from '../components/Celebration';
import { NumberBlock } from '../components/MathObject';

function makeScrambled(count: number): number[] {
  const ordered = Array.from({ length: count }, (_, i) => i + 1);
  let mixed = shuffle(ordered);
  // Ensure it's actually scrambled
  if (mixed.every((v, i) => v === i + 1)) {
    mixed = [...mixed.slice(1), mixed[0]];
  }
  return mixed;
}

export function NumberPuzzleGame({ lang, level, onBack, onComplete }: GameCommonProps) {
  const meta = GAMES_META.find((g) => g.id === 'number-puzzle')!;
  const isUr = lang === 'ur';

  const [size, setSize] = useState<number>(level === 'beginner' ? 5 : 10);
  const [pool, setPool] = useState<number[]>(() => makeScrambled(size));
  const [placed, setPlaced] = useState<(number | null)[]>(() => Array(size).fill(null));
  const [selectedNum, setSelectedNum] = useState<number | null>(null);
  const [dragNum, setDragNum] = useState<number | null>(null);
  const [wrongSlot, setWrongSlot] = useState<number | null>(null);
  const [doneData, setDoneData] = useState<{ coinsEarned: number; newBadges: string[]; stars: number } | null>(null);

  const filledCount = placed.filter((x) => x !== null).length;

  const speakPrompt = useCallback(() => {
    soundEngine.speak(
      `Put the numbers from one to ${NUMBER_WORDS_EN[size]} in order!`,
      `1 سے ${NUMBER_WORDS_UR[size]} تک نمبروں کو صحیح ترتیب میں رکھیں!`,
    );
  }, [size]);

  useEffect(() => {
    if (!doneData) speakPrompt();
  }, [size, doneData, speakPrompt]);

  const restart = (nextSize: number = size) => {
    setSize(nextSize);
    setPool(makeScrambled(nextSize));
    setPlaced(Array(nextSize).fill(null));
    setSelectedNum(null);
    setDragNum(null);
    setWrongSlot(null);
    setDoneData(null);
  };

  const tryPlace = (num: number, slotIdx: number) => {
    if (placed[slotIdx] !== null) return;
    const expected = slotIdx + 1;
    if (num === expected) {
      soundEngine.playCountBeep(num);
      soundEngine.speak(NUMBER_WORDS_EN[num], NUMBER_WORDS_UR[num]);
      const nextPlaced = [...placed];
      nextPlaced[slotIdx] = num;
      const nextPool = pool.filter((n) => n !== num);
      setPlaced(nextPlaced);
      setPool(nextPool);
      setSelectedNum(null);
      setDragNum(null);

      if (nextPool.length === 0) {
        window.setTimeout(() => {
          const res = onComplete({ score: size, total: size, starsEarned: 3 });
          soundEngine.playCelebration();
          setDoneData({ ...res, stars: 3 });
        }, 650);
      }
    } else {
      soundEngine.playTryAgain();
      soundEngine.speak(
        `Try putting ${NUMBER_WORDS_EN[expected]} in spot ${NUMBER_WORDS_EN[expected]}!`,
        `اس جگہ پر نمبر ${NUMBER_WORDS_UR[expected]} آتا ہے!`,
      );
      setWrongSlot(slotIdx);
      window.setTimeout(() => setWrongSlot(null), 420);
    }
  };

  // Convenience: auto-place into its rightful slot when double-clicked or tapped sequentially
  const handlePoolClick = (num: number) => {
    soundEngine.playPop();
    soundEngine.speak(NUMBER_WORDS_EN[num], NUMBER_WORDS_UR[num]);
    const nextEmptyIdx = placed.findIndex((p) => p === null);
    if (nextEmptyIdx !== -1 && num === nextEmptyIdx + 1) {
      tryPlace(num, nextEmptyIdx);
    } else {
      setSelectedNum(selectedNum === num ? null : num);
    }
  };

  if (doneData) {
    return (
      <div className="px-3 py-6">
        <CompletionScreen
          lang={lang}
          starsEarned={doneData.stars}
          coinsEarned={doneData.coinsEarned}
          score={size}
          total={size}
          newBadges={doneData.newBadges}
          onPlayAgain={() => restart(size)}
          onGoHome={onBack}
        />
      </div>
    );
  }

  return (
    <GameShell
      meta={meta}
      lang={lang}
      roundIndex={filledCount}
      totalRounds={size}
      starsThisRound={filledCount}
      onBack={onBack}
      onRepeatVoice={speakPrompt}
      rightSlot={
        <div className="flex rounded-xl bg-slate-100 p-1">
          {[5, 10].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => restart(s)}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                size === s ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
              }`}
            >
              1–{s}
            </button>
          ))}
        </div>
      }
    >
      <div className="text-center">
        <h2 className={`font-display text-2xl sm:text-3xl font-bold text-slate-800 ${isUr ? 'urdu-text' : ''}`}>
          {isUr
            ? `1 سے ${size} تک نمبروں کو ترتیب سے رکھیں!`
            : `Arrange numbers 1 to ${size} in order!`}
        </h2>
        <p className="mt-1 text-sm font-semibold text-slate-500">
          {isUr ? 'کھینچ کر رکھیں یا اگلے صحیح نمبر کو دبائیں!' : 'Drag pieces into place or tap the next number!'}
        </p>

        {/* Ordered Puzzle Slots */}
        <div className="mt-6 grid grid-cols-5 gap-2.5 sm:gap-3.5 max-w-xl mx-auto rounded-[2rem] bg-teal-50 p-4 sm:p-6">
          {placed.map((val, idx) => {
            const expected = idx + 1;
            const isNext = placed.findIndex((p) => p === null) === idx;
            return (
              <button
                key={idx}
                type="button"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const num = Number(e.dataTransfer.getData('text/plain') || dragNum);
                  if (num) tryPlace(num, idx);
                }}
                onClick={() => {
                  if (selectedNum !== null) tryPlace(selectedNum, idx);
                }}
                className={`relative flex h-16 sm:h-20 items-center justify-center rounded-2xl border-2 transition-all cursor-pointer ${
                  val !== null
                    ? 'border-transparent bg-transparent'
                    : wrongSlot === idx
                      ? 'border-amber-400 bg-amber-50 animate-wiggle-gentle'
                      : isNext
                        ? 'border-dashed border-teal-500 bg-white'
                        : 'border-dashed border-teal-200 bg-white/60'
                }`}
              >
                {val !== null ? (
                  <div className="animate-pop-in">
                    <NumberBlock value={val} size="md" />
                    <CheckCircle2 className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-white text-emerald-500" />
                  </div>
                ) : (
                  <span className={`font-display text-2xl font-bold ${isNext ? 'text-teal-500' : 'text-slate-300'}`}>
                    {expected}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Scrambled Pieces Tray */}
        <div className="mt-7 rounded-[2rem] bg-slate-50 p-5 max-w-xl mx-auto">
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 min-h-[76px]">
            {pool.map((num) => (
              <div
                key={num}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData('text/plain', String(num));
                  setDragNum(num);
                  setSelectedNum(num);
                }}
                className="cursor-grab active:cursor-grabbing"
              >
                <NumberBlock
                  value={num}
                  size="md"
                  active={selectedNum === num}
                  onClick={() => handlePoolClick(num)}
                />
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => restart(size)}
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-slate-500 hover:text-teal-700 cursor-pointer"
          >
            <Shuffle className="h-4 w-4" />
            {isUr ? 'دوبارہ ملائیں' : 'Reshuffle'}
          </button>
        </div>
      </div>
    </GameShell>
  );
}
