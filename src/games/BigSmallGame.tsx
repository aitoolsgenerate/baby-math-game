import { useEffect, useState, useCallback } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { GAMES_META, MATH_ITEMS, PRAISE_PHRASES_EN, PRAISE_PHRASES_UR } from '../data/assets';
import { soundEngine } from '../utils/audio';
import { randInt, shuffle, type GameCommonProps } from '../utils/gameHelpers';
import { GameShell } from '../components/GameShell';
import { CompletionScreen } from '../components/Celebration';

interface SizeRound {
  item: (typeof MATH_ITEMS)[number];
  target: 'big' | 'small';
  order: ('big' | 'small')[];
  isDragRound: boolean;
}

function buildRounds(): SizeRound[] {
  const pool = MATH_ITEMS.filter((it) => ['teddy', 'apple', 'ball', 'duck', 'bunny', 'car', 'kitten', 'orange'].includes(it.id));
  const items = shuffle(pool);
  return Array.from({ length: 5 }, (_, i) => ({
    item: items[i % items.length],
    target: i % 2 === 0 ? 'big' : 'small',
    order: shuffle(['big', 'small']),
    isDragRound: i === 2 || i === 4,
  }));
}

export function BigSmallGame({ lang, onBack, onComplete }: GameCommonProps) {
  const meta = GAMES_META.find((g) => g.id === 'big-small')!;
  const isUr = lang === 'ur';

  const [rounds, setRounds] = useState<SizeRound[]>(() => buildRounds());
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [sorted, setSorted] = useState<Record<'big' | 'small', boolean>>({ big: false, small: false });
  const [selectedDrag, setSelectedDrag] = useState<'big' | 'small' | null>(null);
  const [doneData, setDoneData] = useState<{ coinsEarned: number; newBadges: string[]; stars: number } | null>(null);

  const cur = rounds[idx];

  const speakPrompt = useCallback(() => {
    if (!cur) return;
    if (cur.isDragRound) {
      soundEngine.speak(
        `Put the big ${cur.item.nameEn} in the Big basket, and the small ${cur.item.nameEn} in the Small basket!`,
        `بڑے ${cur.item.nameUr} کو بڑی ٹوکری میں اور چھوٹے کو چھوٹی ٹوکری میں رکھیں!`,
      );
    } else if (cur.target === 'big') {
      soundEngine.speak(`Which ${cur.item.nameEn} is BIG?`, `کون سا ${cur.item.nameUr} بڑا ہے؟`);
    } else {
      soundEngine.speak(`Which ${cur.item.nameEn} is SMALL?`, `کون سا ${cur.item.nameUr} چھوٹا ہے؟`);
    }
  }, [cur]);

  useEffect(() => {
    if (!doneData) speakPrompt();
  }, [idx, doneData, speakPrompt]);

  const advance = (nextScore: number) => {
    window.setTimeout(() => {
      if (idx + 1 >= rounds.length) {
        const stars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : 1;
        const res = onComplete({ score: nextScore, total: rounds.length, starsEarned: stars });
        soundEngine.playCelebration();
        setDoneData({ ...res, stars });
      } else {
        setIdx((i) => i + 1);
        setFeedback('idle');
        setSorted({ big: false, small: false });
        setSelectedDrag(null);
      }
    }, 1050);
  };

  const restart = () => {
    setRounds(buildRounds());
    setIdx(0);
    setScore(0);
    setFeedback('idle');
    setSorted({ big: false, small: false });
    setSelectedDrag(null);
    setDoneData(null);
  };

  const handleTapChoice = (choice: 'big' | 'small') => {
    if (feedback === 'correct') return;
    if (choice === cur.target) {
      soundEngine.playCorrect();
      soundEngine.speak(
        `${PRAISE_PHRASES_EN[randInt(0, PRAISE_PHRASES_EN.length - 1)]} That is the ${cur.target} ${cur.item.nameEn}!`,
        `${PRAISE_PHRASES_UR[randInt(0, 2)]} یہ ${cur.target === 'big' ? 'بڑا' : 'چھوٹا'} ہے!`,
      );
      setFeedback('correct');
      const nextScore = score + 1;
      setScore(nextScore);
      advance(nextScore);
    } else {
      soundEngine.playTryAgain();
      soundEngine.speak(
        `Look closely! Which one is ${cur.target}?`,
        `غور سے دیکھیں! کون سا ${cur.target === 'big' ? 'بڑا' : 'چھوٹا'} ہے؟`,
      );
      setFeedback('wrong');
    }
  };

  const attemptSort = (itemSize: 'big' | 'small', basket: 'big' | 'small') => {
    if (sorted[basket]) return;
    if (itemSize === basket) {
      soundEngine.playCorrect();
      const nextSorted = { ...sorted, [basket]: true };
      setSorted(nextSorted);
      setSelectedDrag(null);
      if (nextSorted.big && nextSorted.small) {
        soundEngine.speak('Yay! Both sorted perfectly!', 'شاباش! دونوں درست جگہ رکھ دیے!');
        setFeedback('correct');
        const nextScore = score + 1;
        setScore(nextScore);
        advance(nextScore);
      } else {
        soundEngine.speak(`Great! That is the ${basket} one!`, `بہت خوب!`);
      }
    } else {
      soundEngine.playTryAgain();
      soundEngine.speak(`Oops! That goes in the ${itemSize} basket.`, 'دوبارہ دیکھیں!');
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
        {!cur.isDragRound ? (
          <>
            <h2 className={`font-display text-2xl sm:text-3xl font-bold text-slate-800 ${isUr ? 'urdu-text' : ''}`}>
              {isUr
                ? cur.target === 'big'
                  ? `بڑا ${cur.item.nameUr} دبائیں!`
                  : `چھوٹا ${cur.item.nameUr} دبائیں!`
                : `Tap the ${cur.target.toUpperCase()} ${cur.item.nameEn}!`}
            </h2>

            <div className="mt-8 grid grid-cols-2 gap-5 max-w-xl mx-auto">
              {cur.order.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => handleTapChoice(sz)}
                  className={`toy-btn flex h-52 sm:h-60 items-center justify-center rounded-[2rem] cursor-pointer border-2 transition-colors ${
                    feedback === 'correct' && sz === cur.target
                      ? 'bg-emerald-50 border-emerald-400 animate-bounce-happy'
                      : 'bg-pink-50 border-pink-200 hover:bg-pink-100/70'
                  }`}
                  style={{ boxShadow: '0 6px 0 rgba(190,24,93,0.14)' }}
                >
                  <span
                    className={sz === 'big' ? 'text-[7.5rem] sm:text-[9rem] leading-none' : 'text-[3.4rem] sm:text-[4rem] leading-none'}
                    aria-hidden="true"
                  >
                    {cur.item.emoji}
                  </span>
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <h2 className={`font-display text-2xl sm:text-3xl font-bold text-slate-800 ${isUr ? 'urdu-text' : ''}`}>
              {isUr
                ? 'بڑی اور چھوٹی چیز کو صحیح ٹوکری میں رکھیں!'
                : 'Sort into the BIG and SMALL baskets!'}
            </h2>

            {/* Source Tray */}
            <div className="mt-6 flex items-center justify-center gap-6 min-h-[140px]">
              {cur.order.map((sz) => {
                if (sorted[sz]) return null;
                return (
                  <button
                    key={sz}
                    type="button"
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', sz);
                      setSelectedDrag(sz);
                    }}
                    onClick={() => {
                      soundEngine.playPop();
                      setSelectedDrag(selectedDrag === sz ? null : sz);
                    }}
                    className={`toy-btn flex h-36 w-36 items-center justify-center rounded-3xl bg-white cursor-grab border-2 ${
                      selectedDrag === sz ? 'border-amber-400 ring-4 ring-amber-200' : 'border-slate-200'
                    }`}
                    style={{ boxShadow: '0 5px 0 rgba(0,0,0,0.08)' }}
                  >
                    <span className={sz === 'big' ? 'text-8xl leading-none' : 'text-4xl leading-none'}>
                      {cur.item.emoji}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Baskets */}
            <div className="mt-6 grid grid-cols-2 gap-5 max-w-xl mx-auto">
              {(['big', 'small'] as const).map((basket) => (
                <button
                  key={basket}
                  type="button"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const sz = (e.dataTransfer.getData('text/plain') || selectedDrag) as 'big' | 'small';
                    if (sz) attemptSort(sz, basket);
                  }}
                  onClick={() => {
                    if (selectedDrag) attemptSort(selectedDrag, basket);
                  }}
                  className={`relative flex flex-col items-center justify-center min-h-[150px] rounded-[2rem] border-4 border-dashed p-4 cursor-pointer transition-colors ${
                    sorted[basket]
                      ? 'bg-emerald-50 border-emerald-400'
                      : basket === 'big'
                        ? 'bg-sky-50 border-sky-300'
                        : 'bg-amber-50 border-amber-300'
                  }`}
                >
                  <span className="font-display text-2xl font-bold uppercase text-slate-700">
                    {basket === 'big' ? (isUr ? 'بڑا' : 'BIG') : isUr ? 'چھوٹا' : 'SMALL'}
                  </span>
                  {sorted[basket] && (
                    <div className="mt-2 flex items-center gap-2 animate-pop-in">
                      <span className={basket === 'big' ? 'text-6xl' : 'text-3xl'}>{cur.item.emoji}</span>
                      <CheckCircle2 className="h-7 w-7 text-emerald-500" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </GameShell>
  );
}
