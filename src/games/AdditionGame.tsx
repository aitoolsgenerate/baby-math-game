import { useEffect, useState, useCallback } from 'react';
import { Plus, Equal } from 'lucide-react';
import { GAMES_META, MATH_ITEMS, PRAISE_PHRASES_EN, PRAISE_PHRASES_UR } from '../data/assets';
import { NUMBER_WORDS_EN, NUMBER_WORDS_UR } from '../data/i18n';
import { soundEngine } from '../utils/audio';
import { makeOptions, randInt, shuffle, type GameCommonProps } from '../utils/gameHelpers';
import { GameShell } from '../components/GameShell';
import { CompletionScreen } from '../components/Celebration';
import { NumberBlock } from '../components/MathObject';

interface AdditionRound {
  a: number;
  b: number;
  sum: number;
  item: (typeof MATH_ITEMS)[number];
  options: number[];
}

function buildRounds(maxSum: number): AdditionRound[] {
  const items = shuffle(MATH_ITEMS);
  const rounds: AdditionRound[] = [];
  for (let i = 0; i < 5; i++) {
    // Start gently with 1 + 1 on first round for beginner feel
    const a = i === 0 ? 1 : randInt(1, Math.max(2, Math.floor(maxSum * 0.6)));
    const b = i === 0 ? 1 : randInt(1, Math.max(1, maxSum - a));
    const sum = a + b;
    rounds.push({
      a,
      b,
      sum,
      item: items[i % items.length],
      options: makeOptions(sum, 2, Math.max(6, maxSum + 1), 4),
    });
  }
  return rounds;
}

export function AdditionGame({ lang, level, onBack, onComplete }: GameCommonProps) {
  const meta = GAMES_META.find((g) => g.id === 'addition')!;
  const isUr = lang === 'ur';
  const maxSum = level === 'beginner' ? 5 : level === 'intermediate' ? 8 : 10;

  const [rounds, setRounds] = useState<AdditionRound[]>(() => buildRounds(maxSum));
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [wrongOpt, setWrongOpt] = useState<number | null>(null);
  const [hadWrong, setHadWrong] = useState(false);
  const [doneData, setDoneData] = useState<{ coinsEarned: number; newBadges: string[]; stars: number } | null>(null);

  const cur = rounds[idx];

  const speakPrompt = useCallback(() => {
    if (!cur) return;
    soundEngine.speak(
      `${NUMBER_WORDS_EN[cur.a]} ${cur.a === 1 ? cur.item.nameEn : cur.item.pluralEn} plus ${NUMBER_WORDS_EN[cur.b]} ${cur.b === 1 ? cur.item.nameEn : cur.item.pluralEn}. How many altogether?`,
      `${NUMBER_WORDS_UR[cur.a]} اور ${NUMBER_WORDS_UR[cur.b]} مل کر کتنے ہوئے؟`,
    );
  }, [cur]);

  useEffect(() => {
    if (!doneData) speakPrompt();
  }, [idx, doneData, speakPrompt]);

  const restart = () => {
    setRounds(buildRounds(maxSum));
    setIdx(0);
    setScore(0);
    setFeedback('idle');
    setWrongOpt(null);
    setHadWrong(false);
    setDoneData(null);
  };

  const handleAnswer = (val: number) => {
    if (feedback === 'correct') return;
    if (val === cur.sum) {
      soundEngine.playCorrect();
      soundEngine.speak(
        `${PRAISE_PHRASES_EN[randInt(0, PRAISE_PHRASES_EN.length - 1)]} ${NUMBER_WORDS_EN[cur.a]} plus ${NUMBER_WORDS_EN[cur.b]} equals ${NUMBER_WORDS_EN[cur.sum]}!`,
        `${PRAISE_PHRASES_UR[randInt(0, PRAISE_PHRASES_UR.length - 1)]} ${NUMBER_WORDS_UR[cur.a]} جمع ${NUMBER_WORDS_UR[cur.b]} برابر ${NUMBER_WORDS_UR[cur.sum]}!`,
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
      }, 1450);
    } else {
      soundEngine.playTryAgain();
      soundEngine.speak('Count both groups together and try again!', 'دونوں گروپوں کو ملا کر دوبارہ گنیں!');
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
          {isUr ? 'سب کو ملا کر گنیں!' : 'Put them together! How many in all?'}
        </h2>

        {/* Visual Addition Equation */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:gap-5">
          {/* Group A */}
          <div className="flex flex-col items-center rounded-3xl bg-emerald-50 p-4 min-w-[130px]">
            <div className="flex flex-wrap justify-center gap-1.5 max-w-[160px]">
              {Array.from({ length: cur.a }, (_, i) => (
                <span key={i} className="text-4xl sm:text-5xl animate-pop-in">{cur.item.emoji}</span>
              ))}
            </div>
            <span className="mt-2 font-display text-2xl font-bold text-emerald-700">{cur.a}</span>
          </div>

          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400 text-white" style={{ boxShadow: '0 4px 0 #D97706' }}>
            <Plus className="h-7 w-7 stroke-[3]" />
          </div>

          {/* Group B */}
          <div className="flex flex-col items-center rounded-3xl bg-sky-50 p-4 min-w-[130px]">
            <div className="flex flex-wrap justify-center gap-1.5 max-w-[160px]">
              {Array.from({ length: cur.b }, (_, i) => (
                <span key={i} className="text-4xl sm:text-5xl animate-pop-in">{cur.item.emoji}</span>
              ))}
            </div>
            <span className="mt-2 font-display text-2xl font-bold text-sky-700">{cur.b}</span>
          </div>

          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-200 text-slate-700">
            <Equal className="h-7 w-7 stroke-[3]" />
          </div>

          {/* Combined Answer Slot */}
          <div
            className={`flex min-h-[108px] min-w-[116px] flex-col items-center justify-center rounded-3xl border-4 border-dashed p-3 transition-all ${
              feedback === 'correct'
                ? 'border-emerald-400 bg-emerald-50 scale-105'
                : 'border-amber-300 bg-amber-50/50'
            }`}
          >
            {feedback === 'correct' ? (
              <div className="flex flex-col items-center animate-pop-in">
                <div className="flex flex-wrap justify-center gap-0.5 max-w-[140px]">
                  {Array.from({ length: cur.sum }, (_, i) => (
                    <span key={i} className="text-2xl">{cur.item.emoji}</span>
                  ))}
                </div>
                <span className="font-display text-4xl font-bold text-emerald-700">{cur.sum}</span>
              </div>
            ) : (
              <span className="font-display text-5xl font-bold text-amber-500">?</span>
            )}
          </div>
        </div>

        {/* Multiple Choice Blocks */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4 sm:gap-5">
          {cur.options.map((opt) => (
            <div key={opt} className={wrongOpt === opt ? 'animate-wiggle-gentle opacity-65' : ''}>
              <NumberBlock
                value={opt}
                size="lg"
                onClick={() => handleAnswer(opt)}
                active={feedback === 'correct' && opt === cur.sum}
              />
            </div>
          ))}
        </div>
      </div>
    </GameShell>
  );
}
