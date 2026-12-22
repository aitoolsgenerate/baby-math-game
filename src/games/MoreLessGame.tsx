import { useEffect, useState, useCallback } from 'react';
import { Eye } from 'lucide-react';
import { GAMES_META, MATH_ITEMS, PRAISE_PHRASES_EN, PRAISE_PHRASES_UR } from '../data/assets';
import { soundEngine } from '../utils/audio';
import { randInt, shuffle, type GameCommonProps } from '../utils/gameHelpers';
import { GameShell } from '../components/GameShell';
import { CompletionScreen } from '../components/Celebration';

interface CompareRound {
  leftCount: number;
  rightCount: number;
  item: (typeof MATH_ITEMS)[number];
  question: 'more' | 'less' | 'equal';
}

function buildRounds(maxNum: number): CompareRound[] {
  const items = shuffle(MATH_ITEMS);
  return Array.from({ length: 5 }, (_, i) => {
    const question: 'more' | 'less' | 'equal' =
      i === 4 ? 'equal' : i % 2 === 0 ? 'more' : 'less';

    let leftCount = randInt(1, maxNum);
    let rightCount = question === 'equal' ? leftCount : randInt(1, maxNum);
    if (question !== 'equal' && leftCount === rightCount) {
      rightCount = rightCount < maxNum ? rightCount + 1 : Math.max(1, rightCount - 1);
    }
    return {
      leftCount,
      rightCount,
      item: items[i % items.length],
      question,
    };
  });
}

export function MoreLessGame({ lang, level, onBack, onComplete }: GameCommonProps) {
  const meta = GAMES_META.find((g) => g.id === 'more-less')!;
  const isUr = lang === 'ur';
  const maxNum = level === 'beginner' ? 5 : 8;

  const [rounds, setRounds] = useState<CompareRound[]>(() => buildRounds(maxNum));
  const [idx, setIdx] = useState(0);
  const [showCounts, setShowCounts] = useState(false);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [score, setScore] = useState(0);
  const [hadWrong, setHadWrong] = useState(false);
  const [doneData, setDoneData] = useState<{ coinsEarned: number; newBadges: string[]; stars: number } | null>(null);

  const cur = rounds[idx];

  const speakPrompt = useCallback(() => {
    if (!cur) return;
    if (cur.question === 'more') {
      soundEngine.speak(
        `Which group has MORE ${cur.item.pluralEn}?`,
        `کس طرف زیادہ ${cur.item.pluralUr} ہیں؟`,
      );
    } else if (cur.question === 'less') {
      soundEngine.speak(
        `Which group has FEWER ${cur.item.pluralEn}?`,
        `کس طرف کم ${cur.item.pluralUr} ہیں؟`,
      );
    } else {
      soundEngine.speak(
        'Are these two groups EQUAL, or different?',
        'کیا دونوں طرف برابر ہیں؟',
      );
    }
  }, [cur]);

  useEffect(() => {
    if (!doneData) speakPrompt();
  }, [idx, doneData, speakPrompt]);

  const restart = () => {
    setRounds(buildRounds(maxNum));
    setIdx(0);
    setShowCounts(false);
    setFeedback('idle');
    setScore(0);
    setHadWrong(false);
    setDoneData(null);
  };

  const handleCorrect = () => {
    soundEngine.playCorrect();
    soundEngine.speak(
      `${PRAISE_PHRASES_EN[randInt(0, 3)]}`,
      `${PRAISE_PHRASES_UR[randInt(0, 2)]}`,
    );
    setFeedback('correct');
    setShowCounts(true);
    const nextScore = hadWrong ? score : score + 1;
    setScore(nextScore);

    window.setTimeout(() => {
      if (idx + 1 >= rounds.length) {
        const stars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : 1;
        const res = onComplete({ score: nextScore, total: rounds.length, starsEarned: stars });
        soundEngine.playCelebration();
        setDoneData({ ...res, stars });
      } else {
        setIdx((i) => i + 1);
        setShowCounts(false);
        setFeedback('idle');
        setHadWrong(false);
      }
    }, 1250);
  };

  const handlePickSide = (side: 'left' | 'right' | 'equal') => {
    if (feedback === 'correct') return;
    let isRight = false;
    if (cur.question === 'more') {
      isRight = (side === 'left' && cur.leftCount > cur.rightCount) || (side === 'right' && cur.rightCount > cur.leftCount);
    } else if (cur.question === 'less') {
      isRight = (side === 'left' && cur.leftCount < cur.rightCount) || (side === 'right' && cur.rightCount < cur.leftCount);
    } else {
      isRight = side === 'equal' && cur.leftCount === cur.rightCount;
    }

    if (isRight) {
      handleCorrect();
    } else {
      soundEngine.playTryAgain();
      soundEngine.speak('Let us count both sides and try again!', 'دونوں طرف گن کر دوبارہ کوشش کریں!');
      setShowCounts(true);
      setFeedback('wrong');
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
          {cur.question === 'more'
            ? isUr
              ? `کس طرف زیادہ ${cur.item.pluralUr} ہیں؟`
              : `Which side has MORE ${cur.item.pluralEn}?`
            : cur.question === 'less'
              ? isUr
                ? `کس طرف کم ${cur.item.pluralUr} ہیں؟`
                : `Which side has FEWER ${cur.item.pluralEn}?`
              : isUr
                ? 'کیا دونوں گروپ برابر ہیں؟'
                : 'Are these two groups EQUAL?'}
        </h2>

        <button
          type="button"
          onClick={() => setShowCounts((s) => !s)}
          className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-cyan-700 hover:underline cursor-pointer"
        >
          <Eye className="h-4 w-4" />
          {showCounts ? (isUr ? 'نمبر چھپائیں' : 'Hide counts') : isUr ? 'نمبر دکھائیں' : 'Show counting helper'}
        </button>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-3xl mx-auto">
          {(
            [
              { side: 'left' as const, count: cur.leftCount, bg: 'bg-cyan-50', border: 'border-cyan-200' },
              { side: 'right' as const, count: cur.rightCount, bg: 'bg-amber-50', border: 'border-amber-200' },
            ]
          ).map((box) => (
            <button
              key={box.side}
              type="button"
              onClick={() => handlePickSide(box.side)}
              className={`toy-btn relative flex min-h-[210px] flex-col items-center justify-center rounded-[2rem] border-3 p-6 cursor-pointer transition-all ${box.bg} ${
                feedback === 'correct' &&
                ((cur.question === 'more' && box.count === Math.max(cur.leftCount, cur.rightCount)) ||
                  (cur.question === 'less' && box.count === Math.min(cur.leftCount, cur.rightCount)) ||
                  cur.question === 'equal')
                  ? 'border-emerald-400 animate-bounce-happy'
                  : box.border
              }`}
              style={{ boxShadow: '0 6px 0 rgba(0,0,0,0.06)' }}
            >
              <div className="flex flex-wrap items-center justify-center gap-2 max-w-[240px]">
                {Array.from({ length: box.count }, (_, i) => (
                  <span key={i} className="text-4xl sm:text-5xl" aria-hidden="true">
                    {cur.item.emoji}
                  </span>
                ))}
              </div>
              {showCounts && (
                <div className="mt-3 rounded-xl bg-white px-4 py-1 font-display text-2xl font-bold text-slate-800 shadow-sm animate-pop-in">
                  {box.count}
                </div>
              )}
            </button>
          ))}
        </div>

        {/* Equal button */}
        <div className="mt-6">
          <button
            type="button"
            onClick={() => handlePickSide('equal')}
            className={`toy-btn rounded-2xl px-8 py-3.5 font-display text-xl font-bold cursor-pointer ${
              cur.question === 'equal' && feedback === 'correct'
                ? 'bg-emerald-500 text-white'
                : 'bg-cyan-500 text-white'
            }`}
            style={{ boxShadow: '0 5px 0 #0E7490' }}
          >
            {isUr ? 'دونوں برابر ہیں (=)' : 'They Are EQUAL (=)'}
          </button>
        </div>
      </div>
    </GameShell>
  );
}
