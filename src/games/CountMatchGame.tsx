import { useEffect, useState, useCallback } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { GAMES_META, MATH_ITEMS, PRAISE_PHRASES_EN, PRAISE_PHRASES_UR } from '../data/assets';
import { NUMBER_WORDS_EN, NUMBER_WORDS_UR } from '../data/i18n';
import { soundEngine } from '../utils/audio';
import { randInt, shuffle, type GameCommonProps } from '../utils/gameHelpers';
import { GameShell } from '../components/GameShell';
import { CompletionScreen } from '../components/Celebration';
import { NumberBlock } from '../components/MathObject';

interface MatchGroup {
  count: number;
  item: (typeof MATH_ITEMS)[number];
}

function buildRound(maxCount: number): { groups: MatchGroup[]; numbers: number[] } {
  const pool = shuffle(Array.from({ length: maxCount }, (_, i) => i + 1)).slice(0, 3);
  const items = shuffle(MATH_ITEMS);
  const groups = pool.map((count, i) => ({ count, item: items[i % items.length] }));
  return { groups, numbers: shuffle(pool) };
}

export function CountMatchGame({ lang, level, onBack, onComplete }: GameCommonProps) {
  const meta = GAMES_META.find((g) => g.id === 'count-match')!;
  const isUr = lang === 'ur';
  const maxCount = level === 'beginner' ? 5 : 9;
  const totalRounds = 3;

  const [roundIdx, setRoundIdx] = useState(0);
  const [round, setRound] = useState(() => buildRound(maxCount));
  const [selectedGroupCount, setSelectedGroupCount] = useState<number | null>(null);
  const [matchedCounts, setMatchedCounts] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [wrongNum, setWrongNum] = useState<number | null>(null);
  const [doneData, setDoneData] = useState<{ coinsEarned: number; newBadges: string[]; stars: number } | null>(null);

  const speakPrompt = useCallback(() => {
    soundEngine.speak(
      'Tap a picture group, then tap its matching number card!',
      'تصویر والے گروپ کو دبائیں اور پھر اس کے صحیح نمبر کو دبائیں!',
    );
  }, []);

  useEffect(() => {
    if (!doneData) speakPrompt();
  }, [roundIdx, doneData, speakPrompt]);

  const restart = () => {
    setRoundIdx(0);
    setRound(buildRound(maxCount));
    setSelectedGroupCount(null);
    setMatchedCounts([]);
    setScore(0);
    setWrongNum(null);
    setDoneData(null);
  };

  const handleSelectNumber = (num: number) => {
    if (matchedCounts.includes(num)) return;
    if (selectedGroupCount === null) {
      soundEngine.playTap();
      soundEngine.speak(
        `That is ${NUMBER_WORDS_EN[num]}. First tap a picture group!`,
        `یہ ${NUMBER_WORDS_UR[num]} ہے۔ پہلے تصویر والا گروپ دبائیں!`,
      );
      return;
    }

    if (num === selectedGroupCount) {
      soundEngine.playCorrect();
      soundEngine.speak(
        `${PRAISE_PHRASES_EN[randInt(0, 3)]} ${NUMBER_WORDS_EN[num]}!`,
        `${PRAISE_PHRASES_UR[randInt(0, 2)]} ${NUMBER_WORDS_UR[num]}!`,
      );
      const nextMatched = [...matchedCounts, num];
      setMatchedCounts(nextMatched);
      setSelectedGroupCount(null);
      const nextScore = score + 1;
      setScore(nextScore);

      if (nextMatched.length === round.groups.length) {
        window.setTimeout(() => {
          if (roundIdx + 1 >= totalRounds) {
            const res = onComplete({ score: nextScore, total: totalRounds * 3, starsEarned: 3 });
            soundEngine.playCelebration();
            setDoneData({ ...res, stars: 3 });
          } else {
            setRoundIdx((r) => r + 1);
            setRound(buildRound(maxCount));
            setMatchedCounts([]);
            setSelectedGroupCount(null);
          }
        }, 900);
      }
    } else {
      soundEngine.playTryAgain();
      soundEngine.speak('Count the pictures again and try another number!', 'تصویروں کو دوبارہ گنیں!');
      setWrongNum(num);
      window.setTimeout(() => setWrongNum(null), 450);
    }
  };

  if (doneData) {
    return (
      <div className="px-3 py-6">
        <CompletionScreen
          lang={lang}
          starsEarned={doneData.stars}
          coinsEarned={doneData.coinsEarned}
          score={score}
          total={totalRounds * 3}
          newBadges={doneData.newBadges}
          onPlayAgain={restart}
          onGoHome={onBack}
        />
      </div>
    );
  }

  return (
    <GameShell
      meta={meta}
      lang={lang}
      roundIndex={roundIdx}
      totalRounds={totalRounds}
      starsThisRound={score}
      onBack={onBack}
      onRepeatVoice={speakPrompt}
    >
      <div className="text-center">
        <h2 className={`font-display text-2xl sm:text-3xl font-bold text-slate-800 ${isUr ? 'urdu-text' : ''}`}>
          {isUr ? 'گروپ کو صحیح نمبر سے ملائیں!' : 'Match each group to its number!'}
        </h2>
        <p className="mt-1 text-sm font-semibold text-slate-500">
          {selectedGroupCount === null
            ? isUr
              ? 'پہلے ایک تصویر والا ڈبہ منتخب کریں'
              : 'Step 1: Tap a picture box on the left'
            : isUr
              ? 'اب اس کا صحیح نمبر منتخب کریں!'
              : 'Step 2: Now tap its matching number card!'}
        </p>

        <div className="mt-7 grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto items-center">
          {/* Picture Groups Column */}
          <div className="flex flex-col gap-4">
            {round.groups.map((grp) => {
              const isMatched = matchedCounts.includes(grp.count);
              const isSelected = selectedGroupCount === grp.count;
              return (
                <button
                  key={grp.count}
                  type="button"
                  disabled={isMatched}
                  onClick={() => {
                    soundEngine.playPop();
                    setSelectedGroupCount(grp.count);
                    soundEngine.speak(
                      `How many ${grp.item.pluralEn}?`,
                      `کتنے ${grp.item.pluralUr} ہیں؟`,
                    );
                  }}
                  className={`relative flex min-h-[96px] flex-wrap items-center justify-center gap-2 rounded-3xl p-4 cursor-pointer border-3 transition-all ${
                    isMatched
                      ? 'bg-emerald-50 border-emerald-300 opacity-80'
                      : isSelected
                        ? 'bg-indigo-50 border-indigo-500 ring-4 ring-indigo-200 scale-[1.02]'
                        : 'bg-slate-50 border-slate-200 hover:bg-indigo-50/60'
                  }`}
                  style={{ boxShadow: '0 4px 0 rgba(0,0,0,0.06)' }}
                >
                  {Array.from({ length: grp.count }, (_, i) => (
                    <span key={i} className="text-3xl sm:text-4xl" aria-hidden="true">
                      {grp.item.emoji}
                    </span>
                  ))}
                  {isMatched && (
                    <span className="ml-2 inline-flex items-center gap-1 rounded-xl bg-emerald-500 px-2.5 py-1 font-display text-sm font-bold text-white">
                      <CheckCircle2 className="h-4 w-4" />
                      {grp.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Number Cards Column */}
          <div className="flex flex-row md:flex-col items-center justify-center gap-5">
            {round.numbers.map((num) => {
              const isMatched = matchedCounts.includes(num);
              return (
                <div
                  key={num}
                  className={`transition-all ${isMatched ? 'opacity-35 scale-90' : ''} ${
                    wrongNum === num ? 'animate-wiggle-gentle' : ''
                  }`}
                >
                  <NumberBlock
                    value={num}
                    size="lg"
                    onClick={isMatched ? undefined : () => handleSelectNumber(num)}
                    active={isMatched}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </GameShell>
  );
}
