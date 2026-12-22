import { useEffect, useState, useCallback } from 'react';
import {
  GAMES_META,
  MATH_ITEMS,
  SHAPE_LIST,
  PRAISE_PHRASES_EN,
  PRAISE_PHRASES_UR,
} from '../data/assets';
import { NUMBER_WORDS_EN, NUMBER_WORDS_UR } from '../data/i18n';
import type { ShapeId } from '../types/game';
import { soundEngine } from '../utils/audio';
import { makeOptions, randInt, shuffle, type GameCommonProps } from '../utils/gameHelpers';
import { GameShell } from '../components/GameShell';
import { CompletionScreen } from '../components/Celebration';
import { NumberBlock, ShapeGraphic } from '../components/MathObject';

type QuizQ =
  | { kind: 'count'; count: number; item: (typeof MATH_ITEMS)[number]; options: number[] }
  | { kind: 'number'; target: number; options: number[] }
  | { kind: 'add'; a: number; b: number; sum: number; item: (typeof MATH_ITEMS)[number]; options: number[] }
  | { kind: 'sub'; total: number; take: number; left: number; item: (typeof MATH_ITEMS)[number]; options: number[] }
  | { kind: 'shape'; shape: ShapeId; options: ShapeId[] }
  | { kind: 'size'; item: (typeof MATH_ITEMS)[number]; target: 'big' | 'small'; order: ('big' | 'small')[] };

function generateQuiz(length: 5 | 10, maxNum: number): QuizQ[] {
  const qs: QuizQ[] = [];
  const kinds: QuizQ['kind'][] = ['count', 'number', 'add', 'sub', 'shape', 'size'];

  for (let i = 0; i < length; i++) {
    const kind = kinds[i % kinds.length];
    const item = MATH_ITEMS[randInt(0, MATH_ITEMS.length - 1)];

    if (kind === 'count') {
      const count = randInt(1, Math.min(9, maxNum));
      qs.push({ kind: 'count', count, item, options: makeOptions(count, 1, Math.max(6, maxNum), 4) });
    } else if (kind === 'number') {
      const target = randInt(1, maxNum);
      qs.push({ kind: 'number', target, options: makeOptions(target, 1, Math.max(6, maxNum), 4) });
    } else if (kind === 'add') {
      const a = randInt(1, Math.max(2, Math.floor(Math.min(10, maxNum) / 2)));
      const b = randInt(1, Math.max(1, Math.min(10, maxNum) - a));
      qs.push({ kind: 'add', a, b, sum: a + b, item, options: makeOptions(a + b, 2, 12, 4) });
    } else if (kind === 'sub') {
      const total = randInt(3, Math.min(9, Math.max(4, maxNum)));
      const take = randInt(1, total - 1);
      qs.push({ kind: 'sub', total, take, left: total - take, item, options: makeOptions(total - take, 0, total, 4) });
    } else if (kind === 'shape') {
      const shapeObj = SHAPE_LIST[randInt(0, SHAPE_LIST.length - 1)];
      const others = shuffle(SHAPE_LIST.map((s) => s.id).filter((id) => id !== shapeObj.id)).slice(0, 3);
      qs.push({ kind: 'shape', shape: shapeObj.id, options: shuffle([shapeObj.id, ...others]) });
    } else {
      qs.push({
        kind: 'size',
        item,
        target: Math.random() > 0.5 ? 'big' : 'small',
        order: shuffle(['big', 'small']),
      });
    }
  }
  return qs;
}

export function MathQuizGame({ lang, level, onBack, onComplete }: GameCommonProps) {
  const meta = GAMES_META.find((g) => g.id === 'math-quiz')!;
  const isUr = lang === 'ur';
  const maxNum = level === 'beginner' ? 5 : level === 'intermediate' ? 10 : 15;

  const [quizLen, setQuizLen] = useState<5 | 10 | null>(null);
  const [questions, setQuestions] = useState<QuizQ[]>([]);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [hadWrong, setHadWrong] = useState(false);
  const [doneData, setDoneData] = useState<{ coinsEarned: number; newBadges: string[]; stars: number } | null>(null);

  const cur = questions[idx];

  const speakCurrent = useCallback(() => {
    if (!cur) return;
    if (cur.kind === 'count') {
      soundEngine.speak(`How many ${cur.item.pluralEn}?`, `کتنے ${cur.item.pluralUr} ہیں؟`);
    } else if (cur.kind === 'number') {
      soundEngine.speak(`Find number ${NUMBER_WORDS_EN[cur.target]}!`, `نمبر ${NUMBER_WORDS_UR[cur.target]} ڈھونڈیں!`);
    } else if (cur.kind === 'add') {
      soundEngine.speak(`What is ${NUMBER_WORDS_EN[cur.a]} plus ${NUMBER_WORDS_EN[cur.b]}?`, `${NUMBER_WORDS_UR[cur.a]} جمع ${NUMBER_WORDS_UR[cur.b]} کیا ہوتا ہے؟`);
    } else if (cur.kind === 'sub') {
      soundEngine.speak(`What is ${NUMBER_WORDS_EN[cur.total]} minus ${NUMBER_WORDS_EN[cur.take]}?`, `${NUMBER_WORDS_UR[cur.total]} میں سے ${NUMBER_WORDS_UR[cur.take]} نکالیں؟`);
    } else if (cur.kind === 'shape') {
      const s = SHAPE_LIST.find((x) => x.id === cur.shape)!;
      soundEngine.speak(`Tap the ${s.nameEn}!`, `${s.nameUr} دبائیں!`);
    } else {
      soundEngine.speak(`Tap the ${cur.target} ${cur.item.nameEn}!`, `${cur.target === 'big' ? 'بڑا' : 'چھوٹا'} ${cur.item.nameUr} دبائیں!`);
    }
  }, [cur]);

  useEffect(() => {
    if (quizLen !== null && !doneData && cur) {
      speakCurrent();
    }
  }, [idx, quizLen, doneData, cur, speakCurrent]);

  const startQuiz = (len: 5 | 10) => {
    soundEngine.playPop();
    setQuizLen(len);
    setQuestions(generateQuiz(len, maxNum));
    setIdx(0);
    setScore(0);
    setFeedback('idle');
    setHadWrong(false);
    setDoneData(null);
  };

  const handleAnswer = (isCorrect: boolean) => {
    if (feedback === 'correct') return;
    if (isCorrect) {
      soundEngine.playCorrect();
      soundEngine.speak(
        PRAISE_PHRASES_EN[randInt(0, PRAISE_PHRASES_EN.length - 1)],
        PRAISE_PHRASES_UR[randInt(0, PRAISE_PHRASES_UR.length - 1)],
      );
      setFeedback('correct');
      const nextScore = hadWrong ? score : score + 1;
      setScore(nextScore);

      window.setTimeout(() => {
        if (idx + 1 >= questions.length) {
          const ratio = nextScore / questions.length;
          const stars = ratio >= 0.8 ? 3 : ratio >= 0.5 ? 2 : 1;
          const res = onComplete({ score: nextScore, total: questions.length, starsEarned: stars });
          soundEngine.playCelebration();
          setDoneData({ ...res, stars });
        } else {
          setIdx((i) => i + 1);
          setFeedback('idle');
          setHadWrong(false);
        }
      }, 1000);
    } else {
      soundEngine.playTryAgain();
      soundEngine.speak('Good try! Give it another shot!', 'ایک بار پھر کوشش کریں!');
      setFeedback('wrong');
      setHadWrong(true);
    }
  };

  if (doneData && quizLen) {
    return (
      <div className="px-3 py-6">
        <CompletionScreen
          lang={lang}
          starsEarned={doneData.stars}
          coinsEarned={doneData.coinsEarned}
          score={score}
          total={quizLen}
          newBadges={doneData.newBadges}
          onPlayAgain={() => startQuiz(quizLen)}
          onGoHome={onBack}
        />
      </div>
    );
  }

  // Round length chooser
  if (quizLen === null) {
    return (
      <GameShell meta={meta} lang={lang} roundIndex={0} totalRounds={0} starsThisRound={0} onBack={onBack}>
        <div className="py-8 text-center">
          <h2 className={`font-display text-3xl sm:text-4xl font-bold text-slate-800 ${isUr ? 'urdu-text' : ''}`}>
            {isUr ? 'کتنے سوالات کھیلیں گے؟' : 'Ready for the Baby Math Quiz?'}
          </h2>
          <p className="mt-2 text-base font-semibold text-slate-500">
            {isUr
              ? 'گننے، نمبر، جمع، تفریق، اشکال اور بڑا چھوٹا!'
              : 'A joyful mix of counting, numbers, addition, subtraction, shapes & sizes!'}
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-5">
            <button
              type="button"
              onClick={() => startQuiz(5)}
              className="toy-btn rounded-[2rem] bg-emerald-500 px-10 py-6 font-display text-2xl font-bold text-white cursor-pointer"
              style={{ boxShadow: '0 6px 0 #047857' }}
            >
              {isUr ? '5 سوالات' : '5 Questions'}
            </button>
            <button
              type="button"
              onClick={() => startQuiz(10)}
              className="toy-btn rounded-[2rem] bg-amber-500 px-10 py-6 font-display text-2xl font-bold text-white cursor-pointer"
              style={{ boxShadow: '0 6px 0 #B45309' }}
            >
              {isUr ? '10 سوالات' : '10 Questions'}
            </button>
          </div>
        </div>
      </GameShell>
    );
  }

  return (
    <GameShell
      meta={meta}
      lang={lang}
      roundIndex={idx}
      totalRounds={quizLen}
      starsThisRound={score}
      onBack={onBack}
      onRepeatVoice={speakCurrent}
    >
      <div className="text-center">
        {cur.kind === 'count' && (
          <>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-800">
              {isUr ? `کتنے ${cur.item.pluralUr} ہیں؟` : `How many ${cur.item.pluralEn}?`}
            </h2>
            <div className="mx-auto my-6 flex max-w-xl flex-wrap justify-center gap-3 rounded-3xl bg-amber-50 p-6">
              {Array.from({ length: cur.count }, (_, i) => (
                <span key={i} className="text-5xl">{cur.item.emoji}</span>
              ))}
            </div>
            <div className="flex flex-wrap justify-center gap-4">
              {cur.options.map((opt) => (
                <NumberBlock key={opt} value={opt} size="lg" onClick={() => handleAnswer(opt === cur.count)} />
              ))}
            </div>
          </>
        )}

        {cur.kind === 'number' && (
          <>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-800">
              {isUr ? `نمبر ${NUMBER_WORDS_UR[cur.target]} دبائیں!` : `Tap number "${NUMBER_WORDS_EN[cur.target].toUpperCase()}"!`}
            </h2>
            <div className="mt-8 flex flex-wrap justify-center gap-5">
              {cur.options.map((opt) => (
                <NumberBlock key={opt} value={opt} size="xl" onClick={() => handleAnswer(opt === cur.target)} />
              ))}
            </div>
          </>
        )}

        {cur.kind === 'add' && (
          <>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-800">
              {cur.a} + {cur.b} = ?
            </h2>
            <div className="mx-auto my-6 flex flex-wrap items-center justify-center gap-4 rounded-3xl bg-emerald-50 p-6 max-w-2xl">
              <div className="flex flex-wrap gap-1.5">{Array.from({ length: cur.a }, (_, i) => <span key={i} className="text-4xl">{cur.item.emoji}</span>)}</div>
              <span className="font-display text-4xl font-bold text-emerald-700">+</span>
              <div className="flex flex-wrap gap-1.5">{Array.from({ length: cur.b }, (_, i) => <span key={i} className="text-4xl">{cur.item.emoji}</span>)}</div>
            </div>
            <div className="flex flex-wrap justify-center gap-4">
              {cur.options.map((opt) => (
                <NumberBlock key={opt} value={opt} size="lg" onClick={() => handleAnswer(opt === cur.sum)} />
              ))}
            </div>
          </>
        )}

        {cur.kind === 'sub' && (
          <>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-800">
              {cur.total} − {cur.take} = ?
            </h2>
            <div className="mx-auto my-6 flex flex-wrap justify-center gap-3 rounded-3xl bg-orange-50 p-6 max-w-xl">
              {Array.from({ length: cur.total }, (_, i) => (
                <span key={i} className={`text-4xl ${i >= cur.left ? 'opacity-25 line-through' : ''}`}>
                  {cur.item.emoji}
                </span>
              ))}
            </div>
            <div className="flex flex-wrap justify-center gap-4">
              {cur.options.map((opt) => (
                <NumberBlock key={opt} value={opt} size="lg" onClick={() => handleAnswer(opt === cur.left)} />
              ))}
            </div>
          </>
        )}

        {cur.kind === 'shape' && (
          <>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-800">
              {isUr
                ? `${SHAPE_LIST.find((s) => s.id === cur.shape)?.nameUr} تلاش کریں!`
                : `Find the ${SHAPE_LIST.find((s) => s.id === cur.shape)?.nameEn}!`}
            </h2>
            <div className="mx-auto mt-6 grid max-w-lg grid-cols-2 gap-4">
              {cur.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleAnswer(opt === cur.shape)}
                  className="toy-btn flex flex-col items-center justify-center rounded-3xl bg-slate-50 p-5 cursor-pointer border-2 border-slate-200"
                >
                  <ShapeGraphic shape={opt} size={86} />
                </button>
              ))}
            </div>
          </>
        )}

        {cur.kind === 'size' && (
          <>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-800">
              {isUr
                ? `${cur.target === 'big' ? 'بڑا' : 'چھوٹا'} ${cur.item.nameUr} دبائیں!`
                : `Tap the ${cur.target.toUpperCase()} ${cur.item.nameEn}!`}
            </h2>
            <div className="mx-auto mt-7 grid max-w-lg grid-cols-2 gap-5">
              {cur.order.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => handleAnswer(sz === cur.target)}
                  className="toy-btn flex h-48 items-center justify-center rounded-3xl bg-pink-50 border-2 border-pink-200 cursor-pointer"
                >
                  <span className={sz === 'big' ? 'text-8xl' : 'text-4xl'}>{cur.item.emoji}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {feedback === 'wrong' && (
          <p className="mt-5 font-display text-lg font-bold text-amber-600 animate-pop-in">
            {isUr ? 'کوئی بات نہیں، دوبارہ کوشش کریں!' : 'Almost! Try again!'}
          </p>
        )}
      </div>
    </GameShell>
  );
}
