import { useEffect, useState, useCallback } from 'react';
import { GAMES_META, MATH_ITEMS, PRAISE_PHRASES_EN, PRAISE_PHRASES_UR } from '../data/assets';
import { NUMBER_WORDS_EN, NUMBER_WORDS_UR } from '../data/i18n';
import { soundEngine } from '../utils/audio';
import { makeOptions, randInt, shuffle, type GameCommonProps } from '../utils/gameHelpers';
import { GameShell } from '../components/GameShell';
import { CompletionScreen } from '../components/Celebration';
import { NumberBlock } from '../components/MathObject';

interface SubRound {
  total: number;
  take: number;
  left: number;
  item: (typeof MATH_ITEMS)[number];
  options: number[];
}

function buildRounds(maxTotal: number): SubRound[] {
  const pool = MATH_ITEMS.filter((it) => ['balloon', 'apple', 'cupcake', 'duck', 'star', 'ball', 'car'].includes(it.id));
  const items = shuffle(pool);
  return Array.from({ length: 5 }, (_, i) => {
    const total = i === 0 ? 3 : randInt(2, maxTotal);
    const take = i === 0 ? 1 : randInt(1, total - 1);
    const left = total - take;
    return {
      total,
      take,
      left,
      item: items[i % items.length],
      options: makeOptions(left, 0, maxTotal, 4),
    };
  });
}

export function SubtractionGame({ lang, level, onBack, onComplete }: GameCommonProps) {
  const meta = GAMES_META.find((g) => g.id === 'subtraction')!;
  const isUr = lang === 'ur';
  const maxTotal = level === 'beginner' ? 5 : level === 'intermediate' ? 8 : 10;

  const [rounds, setRounds] = useState<SubRound[]>(() => buildRounds(maxTotal));
  const [idx, setIdx] = useState(0);
  const [takenAway, setTakenAway] = useState(false);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [wrongOpt, setWrongOpt] = useState<number | null>(null);
  const [hadWrong, setHadWrong] = useState(false);
  const [doneData, setDoneData] = useState<{ coinsEarned: number; newBadges: string[]; stars: number } | null>(null);

  const cur = rounds[idx];

  const speakPrompt = useCallback(() => {
    if (!cur) return;
    soundEngine.speak(
      `${NUMBER_WORDS_EN[cur.total]} ${cur.item.pluralEn} minus ${NUMBER_WORDS_EN[cur.take]}. How many are left?`,
      `${NUMBER_WORDS_UR[cur.total]} میں سے ${NUMBER_WORDS_UR[cur.take]} چلے گئے۔ کتنے بچے؟`,
    );
  }, [cur]);

  useEffect(() => {
    if (doneData) return;
    setTakenAway(false);
    speakPrompt();
    const timer = window.setTimeout(() => {
      setTakenAway(true);
      soundEngine.playPop();
    }, 850);
    return () => window.clearTimeout(timer);
  }, [idx, doneData, speakPrompt]);

  const restart = () => {
    setRounds(buildRounds(maxTotal));
    setIdx(0);
    setScore(0);
    setTakenAway(false);
    setFeedback('idle');
    setWrongOpt(null);
    setHadWrong(false);
    setDoneData(null);
  };

  const handleAnswer = (val: number) => {
    if (feedback === 'correct') return;
    if (val === cur.left) {
      soundEngine.playCorrect();
      soundEngine.speak(
        `${PRAISE_PHRASES_EN[randInt(0, PRAISE_PHRASES_EN.length - 1)]} ${NUMBER_WORDS_EN[cur.left]} left!`,
        `${PRAISE_PHRASES_UR[randInt(0, PRAISE_PHRASES_UR.length - 1)]} ${NUMBER_WORDS_UR[cur.left]} باقی بچے!`,
      );
      setFeedback('correct');
      setWrongOpt(null);
      const nextScore = hadWrong ? score : score + 1;
      setScore(nextScore);

      window.setTimeout(() => {
        if (idx + 1 >= rounds.length) {
          const stars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : 1;
          const res = onComplete({ score: nextScore, total: rounds.length, starsEarned: stars });
          soundEngine.playCelebration();
          setDoneData({ ...res, stars });
        } else {
          setIdx((r) => r + 1);
          setFeedback('idle');
          setHadWrong(false);
        }
      }, 1350);
    } else {
      soundEngine.playTryAgain();
      soundEngine.speak('Count the ones still sitting here!', 'جو یہاں باقی ہیں ان کو گنیں!');
      setFeedback('wrong');
      setWrongOpt(val);
      setHadWrong(true);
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
      roundIndex={idx}
      totalRounds={rounds.length}
      starsThisRound={score}
      onBack={onBack}
      onRepeatVoice={speakPrompt}
    >
      <div className="text-center">
        <h2 className={`font-display text-2xl sm:text-3xl font-bold text-slate-800 ${isUr ? 'urdu-text' : ''}`}>
          {isUr ? `${cur.total} میں سے ${cur.take} چلے گئے — کتنے بچے؟` : `${cur.total} − ${cur.take} = How many are left?`}
        </h2>
        <button
          type="button"
          onClick={() => {
            setTakenAway(false);
            window.setTimeout(() => {
              setTakenAway(true);
              soundEngine.playPop();
            }, 180);
          }}
          className="mt-2 text-sm font-bold text-orange-600 hover:underline cursor-pointer"
        >
          {isUr ? 'دوبارہ اڑتے دیکھیں' : 'Replay animation'}
        </button>

        {/* Visual Stage */}
        <div className="mx-auto mt-6 flex min-h-[190px] max-w-2xl flex-wrap items-center justify-center gap-4 rounded-[2rem] bg-orange-50 p-6">
          {Array.from({ length: cur.total }, (_, i) => {
            const willLeave = i >= cur.left;
            return (
              <div
                key={`${idx}-${i}`}
                className={`relative flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-3xl bg-white text-5xl sm:text-6xl select-none transition-all ${
                  willLeave && takenAway ? 'animate-fly-away' : feedback === 'correct' && !willLeave ? 'animate-bounce-happy ring-4 ring-emerald-400' : ''
                }`}
                style={{ boxShadow: '0 5px 0 rgba(0,0,0,0.08)' }}
              >
                <span aria-hidden="true">{cur.item.emoji}</span>
                {willLeave && takenAway && (
                  <span className="absolute inset-0 flex items-center justify-center text-4xl font-bold text-rose-500">
                    ✕
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Equation Strip */}
        <div className="mt-4 font-display text-2xl sm:text-3xl font-bold text-slate-700 tabular-nums">
          {cur.total} − {cur.take} ={' '}
          <span className={feedback === 'correct' ? 'text-emerald-600' : 'text-orange-500'}>
            {feedback === 'correct' ? cur.left : '?'}
          </span>
        </div>

        {/* Answer Options */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-4 sm:gap-5">
          {cur.options.map((opt) => (
            <div key={opt} className={wrongOpt === opt ? 'animate-wiggle-gentle opacity-65' : ''}>
              <NumberBlock
                value={opt}
                size="lg"
                onClick={() => handleAnswer(opt)}
                active={feedback === 'correct' && opt === cur.left}
              />
            </div>
          ))}
        </div>
      </div>
    </GameShell>
  );
}
