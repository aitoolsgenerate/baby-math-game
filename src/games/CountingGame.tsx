import { useEffect, useState, useCallback } from 'react';
import {
  GAMES_META,
  MATH_ITEMS,
  PRAISE_PHRASES_EN,
  PRAISE_PHRASES_UR,
  GENTLE_TRY_AGAIN_EN,
  GENTLE_TRY_AGAIN_UR,
} from '../data/assets';
import { NUMBER_WORDS_EN, NUMBER_WORDS_UR, t } from '../data/i18n';
import { soundEngine } from '../utils/audio';
import { makeOptions, randInt, shuffle, type GameCommonProps } from '../utils/gameHelpers';
import { GameShell } from '../components/GameShell';
import { CompletionScreen } from '../components/Celebration';
import { NumberBlock } from '../components/MathObject';

interface CountingRound {
  count: number;
  item: (typeof MATH_ITEMS)[number];
  options: number[];
}

function generateRounds(maxNum: number, total = 5): CountingRound[] {
  const items = shuffle(MATH_ITEMS);
  const counts: number[] = [];
  for (let i = 0; i < total; i++) {
    let c = randInt(1, maxNum);
    if (counts.length > 0 && c === counts[counts.length - 1] && maxNum > 2) {
      c = ((c) % maxNum) + 1;
    }
    counts.push(c);
  }
  return counts.map((count, i) => ({
    count,
    item: items[i % items.length],
    options: makeOptions(count, 1, Math.max(5, maxNum), 4),
  }));
}

export function CountingGame({ lang, level, onBack, onComplete }: GameCommonProps) {
  const meta = GAMES_META.find((g) => g.id === 'counting')!;
  const isUr = lang === 'ur';

  const [difficulty, setDifficulty] = useState<'easy' | 'medium'>(
    level === 'beginner' ? 'easy' : 'medium',
  );
  const maxNum = difficulty === 'easy' ? 5 : 10;

  const [rounds, setRounds] = useState<CountingRound[]>(() => generateRounds(maxNum, 5));
  const [roundIdx, setRoundIdx] = useState(0);
  const [tappedIndices, setTappedIndices] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [wrongOpt, setWrongOpt] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [hadWrongThisRound, setHadWrongThisRound] = useState(false);
  const [doneData, setDoneData] = useState<{ coinsEarned: number; newBadges: string[]; stars: number } | null>(null);

  const current = rounds[roundIdx];

  const speakPrompt = useCallback(() => {
    if (!current) return;
    soundEngine.speak(
      `How many ${current.item.pluralEn} do you see? Tap them to count!`,
      `یہاں کتنے ${current.item.pluralUr} ہیں؟ گننے کے لیے ان کو دبائیں!`,
    );
  }, [current]);

  useEffect(() => {
    if (!doneData) {
      speakPrompt();
    }
  }, [roundIdx, doneData, speakPrompt]);

  const restart = (nextDiff: 'easy' | 'medium' = difficulty) => {
    const m = nextDiff === 'easy' ? 5 : 10;
    setDifficulty(nextDiff);
    setRounds(generateRounds(m, 5));
    setRoundIdx(0);
    setTappedIndices([]);
    setFeedback('idle');
    setWrongOpt(null);
    setScore(0);
    setHadWrongThisRound(false);
    setDoneData(null);
  };

  const handleTapItem = (idx: number) => {
    if (feedback === 'correct') return;
    if (tappedIndices.includes(idx)) return;
    const next = [...tappedIndices, idx];
    setTappedIndices(next);
    const num = next.length;
    soundEngine.playCountBeep(num);
    soundEngine.speak(NUMBER_WORDS_EN[num], NUMBER_WORDS_UR[num]);
  };

  const handleAnswer = (val: number) => {
    if (feedback === 'correct') return;
    if (val === current.count) {
      soundEngine.playCorrect();
      const praiseEn = PRAISE_PHRASES_EN[randInt(0, PRAISE_PHRASES_EN.length - 1)];
      const praiseUr = PRAISE_PHRASES_UR[randInt(0, PRAISE_PHRASES_UR.length - 1)];
      soundEngine.speak(
        `${praiseEn} There are ${NUMBER_WORDS_EN[current.count]} ${current.count === 1 ? current.item.nameEn : current.item.pluralEn}!`,
        `${praiseUr} یہ ${NUMBER_WORDS_UR[current.count]} ${current.item.pluralUr} ہیں!`,
      );
      setFeedback('correct');
      setWrongOpt(null);
      const nextScore = hadWrongThisRound ? score : score + 1;
      setScore(nextScore);

      window.setTimeout(() => {
        if (roundIdx + 1 >= rounds.length) {
          const stars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : 1;
          const res = onComplete({ score: nextScore, total: rounds.length, starsEarned: stars });
          soundEngine.playCelebration();
          setDoneData({ ...res, stars });
        } else {
          setRoundIdx((r) => r + 1);
          setTappedIndices([]);
          setFeedback('idle');
          setHadWrongThisRound(false);
        }
      }, 1300);
    } else {
      soundEngine.playTryAgain();
      const msgEn = GENTLE_TRY_AGAIN_EN[randInt(0, GENTLE_TRY_AGAIN_EN.length - 1)];
      const msgUr = GENTLE_TRY_AGAIN_UR[randInt(0, GENTLE_TRY_AGAIN_UR.length - 1)];
      soundEngine.speak(msgEn, msgUr);
      setFeedback('wrong');
      setWrongOpt(val);
      setHadWrongThisRound(true);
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
          total={rounds.length}
          newBadges={doneData.newBadges}
          onPlayAgain={() => restart()}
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
      totalRounds={rounds.length}
      starsThisRound={score}
      onBack={onBack}
      onRepeatVoice={speakPrompt}
      rightSlot={
        <div className="flex rounded-xl bg-slate-100 p-1">
          {(['easy', 'medium'] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => restart(d)}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                difficulty === d ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
              }`}
            >
              {t(lang, d)} {d === 'easy' ? '1–5' : '1–10'}
            </button>
          ))}
        </div>
      }
    >
      <div className="text-center">
        <h2 className={`font-display text-2xl sm:text-3xl font-bold text-slate-800 ${isUr ? 'urdu-text' : ''}`}>
          {isUr
            ? `کتنے ${current.item.pluralUr} ہیں؟`
            : `How many ${current.item.pluralEn}?`}
        </h2>
        <p className="mt-1 text-sm sm:text-base font-semibold text-slate-500">
          {isUr
            ? 'ہر چیز کو دبا کر گنیں!'
            : 'Tap each one to count out loud!'}
        </p>

        {/* Object Collection Stage */}
        <div
          className="mx-auto mt-6 flex min-h-[220px] max-w-2xl flex-wrap items-center justify-center gap-4 rounded-[2rem] p-6 transition-colors"
          style={{ backgroundColor: current.item.bg }}
        >
          {Array.from({ length: current.count }, (_, idx) => {
            const countedPos = tappedIndices.indexOf(idx);
            const isCounted = countedPos !== -1;
            return (
              <button
                key={`${roundIdx}-${idx}`}
                type="button"
                onClick={() => handleTapItem(idx)}
                className={`relative flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-3xl bg-white text-5xl sm:text-6xl cursor-pointer transition-transform select-none ${
                  feedback === 'correct'
                    ? 'animate-bounce-happy'
                    : isCounted
                      ? 'scale-105 ring-4 ring-amber-400'
                      : 'hover:scale-105 active:scale-95'
                }`}
                style={{ boxShadow: '0 5px 0 rgba(0,0,0,0.08)' }}
                aria-label={`${current.item.nameEn} ${idx + 1}`}
              >
                <span role="img" aria-hidden="true">{current.item.emoji}</span>
                {isCounted && (
                  <span className="absolute -top-2.5 -right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-amber-400 font-display text-sm font-bold text-amber-950 shadow-sm animate-pop-in">
                    {countedPos + 1}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Feedback Banner */}
        <div className="mt-4 min-h-[36px] font-display text-xl font-bold">
          {feedback === 'correct' && (
            <span className="text-emerald-600 animate-pop-in inline-block">
              {isUr
                ? `شاباش! ${current.count} ${current.item.pluralUr}!`
                : `Yay! ${current.count} ${current.count === 1 ? current.item.nameEn : current.item.pluralEn}!`}
            </span>
          )}
          {feedback === 'wrong' && (
            <span className="text-amber-600">
              {isUr ? 'ایک بار پھر گنیں!' : 'Almost! Try counting again!'}
            </span>
          )}
        </div>

        {/* Answer Options */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-4 sm:gap-5">
          {current.options.map((opt) => (
            <div
              key={opt}
              className={wrongOpt === opt ? 'animate-wiggle-gentle opacity-70' : ''}
            >
              <NumberBlock
                value={opt}
                size="lg"
                onClick={() => handleAnswer(opt)}
                active={feedback === 'correct' && opt === current.count}
              />
            </div>
          ))}
        </div>
      </div>
    </GameShell>
  );
}
