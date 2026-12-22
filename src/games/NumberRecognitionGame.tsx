import { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Volume2 } from 'lucide-react';
import { GAMES_META, MATH_ITEMS, PRAISE_PHRASES_EN, PRAISE_PHRASES_UR } from '../data/assets';
import { NUMBER_WORDS_EN, NUMBER_WORDS_UR, t } from '../data/i18n';
import { soundEngine } from '../utils/audio';
import { makeOptions, randInt, shuffle, type GameCommonProps } from '../utils/gameHelpers';
import { GameShell } from '../components/GameShell';
import { CompletionScreen } from '../components/Celebration';
import { NumberBlock } from '../components/MathObject';

type RecognitionMode = 'quiz' | 'flashcards' | 'match';

export function NumberRecognitionGame({ lang, level, onBack, onComplete }: GameCommonProps) {
  const meta = GAMES_META.find((g) => g.id === 'numbers')!;
  const isUr = lang === 'ur';
  const maxNum = level === 'beginner' ? 10 : 20;

  const [mode, setMode] = useState<RecognitionMode>('quiz');
  const [flashNum, setFlashNum] = useState(1);

  const [targets, setTargets] = useState<number[]>(() =>
    shuffle(Array.from({ length: maxNum }, (_, i) => i + 1)).slice(0, 5),
  );
  const [roundIdx, setRoundIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [wrongVal, setWrongVal] = useState<number | null>(null);
  const [hadWrong, setHadWrong] = useState(false);
  const [doneData, setDoneData] = useState<{ coinsEarned: number; newBadges: string[]; stars: number } | null>(null);

  const target = targets[roundIdx] ?? 1;
  const [options, setOptions] = useState<number[]>(() => makeOptions(target, 1, maxNum, 4));
  const [matchItem, setMatchItem] = useState(() => MATH_ITEMS[0]);

  useEffect(() => {
    setOptions(makeOptions(target, 1, Math.max(5, maxNum), 4));
    setMatchItem(MATH_ITEMS[randInt(0, MATH_ITEMS.length - 1)]);
  }, [target, maxNum, roundIdx]);

  const speakCurrent = useCallback(() => {
    if (mode === 'flashcards') {
      soundEngine.speak(
        `This is number ${NUMBER_WORDS_EN[flashNum]}!`,
        `یہ نمبر ${NUMBER_WORDS_UR[flashNum]} ہے!`,
      );
    } else if (mode === 'quiz') {
      soundEngine.speak(
        `Can you find number ${NUMBER_WORDS_EN[target]}?`,
        `نمبر ${NUMBER_WORDS_UR[target]} کہاں ہے؟`,
      );
    } else {
      soundEngine.speak(
        `Match the picture with number ${NUMBER_WORDS_EN[target]}!`,
        `تصویر کو نمبر ${NUMBER_WORDS_UR[target]} سے ملائیں!`,
      );
    }
  }, [mode, flashNum, target]);

  useEffect(() => {
    if (!doneData) speakCurrent();
  }, [mode, roundIdx, flashNum, doneData, speakCurrent]);

  const restart = () => {
    const nextTargets = shuffle(Array.from({ length: maxNum }, (_, i) => i + 1)).slice(0, 5);
    setTargets(nextTargets);
    setRoundIdx(0);
    setScore(0);
    setFeedback('idle');
    setWrongVal(null);
    setHadWrong(false);
    setDoneData(null);
  };

  const handlePick = (val: number) => {
    if (feedback === 'correct') return;
    if (val === target) {
      soundEngine.playCorrect();
      soundEngine.speak(
        `${PRAISE_PHRASES_EN[randInt(0, PRAISE_PHRASES_EN.length - 1)]} That is ${NUMBER_WORDS_EN[target]}!`,
        `${PRAISE_PHRASES_UR[randInt(0, PRAISE_PHRASES_UR.length - 1)]} یہ ${NUMBER_WORDS_UR[target]} ہے!`,
      );
      setFeedback('correct');
      setWrongVal(null);
      const nextScore = hadWrong ? score : score + 1;
      setScore(nextScore);

      window.setTimeout(() => {
        if (roundIdx + 1 >= targets.length) {
          const stars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : 1;
          const res = onComplete({ score: nextScore, total: targets.length, starsEarned: stars });
          soundEngine.playCelebration();
          setDoneData({ ...res, stars });
        } else {
          setRoundIdx((r) => r + 1);
          setFeedback('idle');
          setHadWrong(false);
        }
      }, 1150);
    } else {
      soundEngine.playTryAgain();
      soundEngine.speak(
        `That is ${NUMBER_WORDS_EN[val]}. Find ${NUMBER_WORDS_EN[target]}!`,
        `یہ ${NUMBER_WORDS_UR[val]} ہے۔ نمبر ${NUMBER_WORDS_UR[target]} ڈھونڈیں!`,
      );
      setFeedback('wrong');
      setWrongVal(val);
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
          total={targets.length}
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
      roundIndex={mode === 'flashcards' ? flashNum - 1 : roundIdx}
      totalRounds={mode === 'flashcards' ? 20 : targets.length}
      starsThisRound={score}
      onBack={onBack}
      onRepeatVoice={speakCurrent}
    >
      {/* Mode Switcher Tabs */}
      <div className="mb-6 flex flex-wrap justify-center gap-2">
        {(
          [
            { id: 'quiz', labelEn: 'Find Number', labelUr: 'نمبر ڈھونڈیں' },
            { id: 'match', labelEn: 'Picture Match', labelUr: 'تصویر ملائیں' },
            { id: 'flashcards', labelEn: 'Flashcards 1–20', labelUr: 'فلیش کارڈز 1–20' },
          ] as { id: RecognitionMode; labelEn: string; labelUr: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              soundEngine.playTap();
              setMode(tab.id);
              setFeedback('idle');
            }}
            className={`toy-btn rounded-2xl px-4 py-2 font-display text-sm sm:text-base font-bold cursor-pointer ${
              mode === tab.id ? 'bg-sky-500 text-white' : 'bg-slate-100 text-slate-600'
            }`}
            style={mode === tab.id ? { boxShadow: '0 4px 0 #0369A1' } : { boxShadow: '0 3px 0 #CBD5E1' }}
          >
            {isUr ? tab.labelUr : tab.labelEn}
          </button>
        ))}
      </div>

      {/* FLASHCARDS MODE (1-20) */}
      {mode === 'flashcards' && (
        <div className="text-center">
          <div className="mx-auto max-w-md rounded-[2.5rem] bg-sky-50 p-8 sm:p-10">
            <div className="flex justify-center">
              <NumberBlock
                value={flashNum}
                size="xl"
                onClick={speakCurrent}
              />
            </div>
            <div className="mt-4 font-display text-3xl font-bold capitalize text-slate-800">
              {NUMBER_WORDS_EN[flashNum]}
            </div>
            <div className="mt-1 urdu-text text-2xl font-bold text-sky-700">
              {NUMBER_WORDS_UR[flashNum]}
            </div>

            {/* Visual dots representation */}
            <div className="mt-5 flex flex-wrap justify-center gap-2 max-w-[260px] mx-auto">
              {Array.from({ length: flashNum }, (_, i) => (
                <span
                  key={i}
                  className="h-5 w-5 rounded-full bg-amber-400 shadow-sm inline-block"
                  style={{ boxShadow: '0 2px 0 #D97706' }}
                />
              ))}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => {
                soundEngine.playPop();
                setFlashNum((n) => (n <= 1 ? 20 : n - 1));
              }}
              className="toy-btn inline-flex items-center gap-1 rounded-2xl bg-slate-200 px-5 py-3 font-display text-base font-bold text-slate-700 cursor-pointer"
              style={{ boxShadow: '0 4px 0 #94A3B8' }}
            >
              <ChevronLeft className="h-5 w-5" />
              {t(lang, 'previous')}
            </button>

            <button
              type="button"
              onClick={speakCurrent}
              className="toy-btn inline-flex items-center justify-center h-13 w-13 rounded-2xl bg-amber-400 text-amber-950 cursor-pointer"
              style={{ boxShadow: '0 4px 0 #D97706' }}
              aria-label={t(lang, 'repeatVoice')}
            >
              <Volume2 className="h-6 w-6" />
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playPop();
                setFlashNum((n) => (n >= 20 ? 1 : n + 1));
              }}
              className="toy-btn inline-flex items-center gap-1 rounded-2xl bg-sky-500 px-5 py-3 font-display text-base font-bold text-white cursor-pointer"
              style={{ boxShadow: '0 4px 0 #0369A1' }}
            >
              {t(lang, 'next')}
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      {/* QUIZ MODE */}
      {mode === 'quiz' && (
        <div className="text-center">
          <h2 className={`font-display text-2xl sm:text-3xl font-bold text-slate-800 ${isUr ? 'urdu-text' : ''}`}>
            {isUr
              ? `نمبر "${NUMBER_WORDS_UR[target]}" پر کلک کریں!`
              : `Tap the number "${NUMBER_WORDS_EN[target].toUpperCase()}"!`}
          </h2>
          <button
            type="button"
            onClick={speakCurrent}
            className="toy-btn mt-4 inline-flex items-center gap-2 rounded-2xl bg-sky-50 px-5 py-2.5 text-sky-700 font-display text-base font-bold cursor-pointer"
            style={{ boxShadow: '0 3px 0 #BAE6FD' }}
          >
            <Volume2 className="h-5 w-5" />
            {t(lang, 'repeatVoice')}
          </button>

          <div className="mt-8 grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center gap-5 max-w-xl mx-auto">
            {options.map((opt) => (
              <div
                key={opt}
                className={`flex justify-center ${wrongVal === opt ? 'animate-wiggle-gentle opacity-65' : ''} ${
                  feedback === 'correct' && opt === target ? 'animate-bounce-happy' : ''
                }`}
              >
                <NumberBlock
                  value={opt}
                  size="xl"
                  onClick={() => handlePick(opt)}
                  active={feedback === 'correct' && opt === target}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PICTURE MATCH MODE */}
      {mode === 'match' && (
        <div className="text-center">
          <h2 className={`font-display text-2xl sm:text-3xl font-bold text-slate-800 ${isUr ? 'urdu-text' : ''}`}>
            {isUr ? 'صحیح تصویر منتخب کریں!' : `Pick the group with ${target} ${target === 1 ? matchItem.nameEn : matchItem.pluralEn}!`}
          </h2>
          <div className="my-5 flex justify-center">
            <NumberBlock value={target} size="lg" onClick={speakCurrent} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
            {options.map((opt) => {
              const displayCount = Math.min(opt, 12);
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handlePick(opt)}
                  className={`toy-btn min-h-[120px] rounded-3xl p-4 flex flex-wrap items-center justify-center gap-1.5 cursor-pointer border-2 transition-colors ${
                    feedback === 'correct' && opt === target
                      ? 'bg-emerald-50 border-emerald-400 animate-bounce-happy'
                      : wrongVal === opt
                        ? 'bg-amber-50 border-amber-300 animate-wiggle-gentle'
                        : 'bg-slate-50 border-slate-200 hover:bg-sky-50'
                  }`}
                  style={{ boxShadow: '0 4px 0 rgba(0,0,0,0.06)' }}
                >
                  {opt <= 12 ? (
                    Array.from({ length: displayCount }, (_, i) => (
                      <span key={i} className="text-3xl sm:text-4xl" aria-hidden="true">
                        {matchItem.emoji}
                      </span>
                    ))
                  ) : (
                    <span className="font-display text-xl font-bold text-slate-700">
                      {matchItem.emoji} × {opt}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </GameShell>
  );
}
