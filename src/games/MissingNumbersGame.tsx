import { useEffect, useState, useCallback } from 'react';
import { Lightbulb } from 'lucide-react';
import { GAMES_META, PRAISE_PHRASES_EN, PRAISE_PHRASES_UR } from '../data/assets';
import { NUMBER_WORDS_EN, NUMBER_WORDS_UR, t } from '../data/i18n';
import { soundEngine } from '../utils/audio';
import { makeOptions, randInt, type GameCommonProps } from '../utils/gameHelpers';
import { GameShell } from '../components/GameShell';
import { CompletionScreen } from '../components/Celebration';
import { NumberBlock } from '../components/MathObject';

interface SeqRound {
  sequence: number[];
  missingIdx: number;
  answer: number;
  options: number[];
}

function buildRounds(maxEnd: number): SeqRound[] {
  return Array.from({ length: 5 }, (_, i) => {
    const start = i === 0 ? 1 : randInt(1, Math.max(1, maxEnd - 4));
    const seq = [start, start + 1, start + 2, start + 3, start + 4];
    const missingIdx = i === 0 ? 2 : randInt(0, 4);
    const answer = seq[missingIdx];
    return {
      sequence: seq,
      missingIdx,
      answer,
      options: makeOptions(answer, Math.max(1, start - 1), Math.max(6, start + 6), 4),
    };
  });
}

export function MissingNumbersGame({ lang, level, onBack, onComplete }: GameCommonProps) {
  const meta = GAMES_META.find((g) => g.id === 'missing-numbers')!;
  const isUr = lang === 'ur';

  const [difficulty, setDifficulty] = useState<'easy' | 'medium'>(
    level === 'beginner' ? 'easy' : 'medium',
  );
  const maxEnd = difficulty === 'easy' ? 10 : 20;

  const [rounds, setRounds] = useState<SeqRound[]>(() => buildRounds(maxEnd));
  const [idx, setIdx] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [wrongOpt, setWrongOpt] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [hadWrong, setHadWrong] = useState(false);
  const [doneData, setDoneData] = useState<{ coinsEarned: number; newBadges: string[]; stars: number } | null>(null);

  const cur = rounds[idx];

  const speakPrompt = useCallback(() => {
    if (!cur) return;
    const spokenSeq = cur.sequence
      .map((n, i) => (i === cur.missingIdx ? 'blank' : NUMBER_WORDS_EN[n]))
      .join(', ');
    soundEngine.speak(
      `Which number is missing? ${spokenSeq}.`,
      'ترتیب میں کون سا نمبر غائب ہے؟',
    );
  }, [cur]);

  useEffect(() => {
    if (!doneData) speakPrompt();
  }, [idx, doneData, speakPrompt]);

  const restart = (nextDiff: 'easy' | 'medium' = difficulty) => {
    setDifficulty(nextDiff);
    setRounds(buildRounds(nextDiff === 'easy' ? 10 : 20));
    setIdx(0);
    setShowHint(false);
    setFeedback('idle');
    setWrongOpt(null);
    setScore(0);
    setHadWrong(false);
    setDoneData(null);
  };

  const handleAnswer = (val: number) => {
    if (feedback === 'correct') return;
    if (val === cur.answer) {
      soundEngine.playCorrect();
      soundEngine.speak(
        `${PRAISE_PHRASES_EN[randInt(0, 3)]} The missing number is ${NUMBER_WORDS_EN[cur.answer]}!`,
        `${PRAISE_PHRASES_UR[randInt(0, 2)]} غائب نمبر ${NUMBER_WORDS_UR[cur.answer]} ہے!`,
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
          setShowHint(false);
          setFeedback('idle');
          setHadWrong(false);
        }
      }, 1250);
    } else {
      soundEngine.playTryAgain();
      soundEngine.speak('Count the train cars carefully!', 'نمبروں کو دھیان سے گنیں!');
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
      roundIndex={idx}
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
              {t(lang, d)} {d === 'easy' ? '1–10' : '1–20'}
            </button>
          ))}
        </div>
      }
    >
      <div className="text-center">
        <h2 className={`font-display text-2xl sm:text-3xl font-bold text-slate-800 ${isUr ? 'urdu-text' : ''}`}>
          {isUr ? 'غائب نمبر کون سا ہے؟' : 'Which number is missing?'}
        </h2>

        {/* Number Train Sequence */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4 rounded-[2rem] bg-amber-50 p-6 max-w-3xl mx-auto">
          {cur.sequence.map((num, i) => {
            const isMissing = i === cur.missingIdx;
            if (isMissing && feedback !== 'correct') {
              return (
                <div
                  key={i}
                  className="flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-3xl border-4 border-dashed border-amber-400 bg-white font-display text-5xl font-bold text-amber-500"
                >
                  ?
                </div>
              );
            }
            return (
              <div key={i} className={isMissing && feedback === 'correct' ? 'animate-bounce-happy' : ''}>
                <NumberBlock
                  value={num}
                  size="lg"
                  active={isMissing && feedback === 'correct'}
                />
              </div>
            );
          })}
        </div>

        {/* Visual Hint Button */}
        <div className="mt-5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              setShowHint(true);
            }}
            className="toy-btn inline-flex items-center gap-1.5 rounded-2xl bg-yellow-100 px-4 py-2 text-sm font-bold text-amber-800 cursor-pointer"
            style={{ boxShadow: '0 3px 0 #FDE047' }}
          >
            <Lightbulb className="h-4 w-4" />
            {t(lang, 'hint')}
          </button>

          {showHint && (
            <div className="mx-auto mt-3 max-w-sm rounded-2xl bg-sky-50 p-3 text-sm font-bold text-sky-800 animate-pop-in">
              {cur.missingIdx > 0
                ? isUr
                  ? `${cur.sequence[cur.missingIdx - 1]} کے بعد کیا آتا ہے؟`
                  : `What comes right after ${cur.sequence[cur.missingIdx - 1]}?`
                : isUr
                  ? `${cur.sequence[1]} سے پہلے کیا آتا ہے؟`
                  : `What comes right before ${cur.sequence[1]}?`}
              <div className="mt-2 flex flex-wrap justify-center gap-1">
                {Array.from({ length: Math.min(cur.answer, 10) }, (_, d) => (
                  <span key={d} className="h-3.5 w-3.5 rounded-full bg-sky-400 inline-block" />
                ))}
                {cur.answer > 10 && <span className="text-xs ml-1">+{cur.answer - 10}</span>}
              </div>
            </div>
          )}
        </div>

        {/* Options */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-4 sm:gap-5">
          {cur.options.map((opt) => (
            <div key={opt} className={wrongOpt === opt ? 'animate-wiggle-gentle opacity-65' : ''}>
              <NumberBlock
                value={opt}
                size="lg"
                onClick={() => handleAnswer(opt)}
                active={feedback === 'correct' && opt === cur.answer}
              />
            </div>
          ))}
        </div>
      </div>
    </GameShell>
  );
}
