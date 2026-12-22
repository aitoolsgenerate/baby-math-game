import { useEffect, useState, useCallback } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { GAMES_META, SHAPE_LIST, PRAISE_PHRASES_EN, PRAISE_PHRASES_UR } from '../data/assets';
import type { ShapeId } from '../types/game';
import { soundEngine } from '../utils/audio';
import { randInt, shuffle, type GameCommonProps } from '../utils/gameHelpers';
import { GameShell } from '../components/GameShell';
import { CompletionScreen } from '../components/Celebration';
import { ShapeGraphic } from '../components/MathObject';

type ShapeMode = 'drag' | 'find';

export function ShapeMatchingGame({ lang, onBack, onComplete }: GameCommonProps) {
  const meta = GAMES_META.find((g) => g.id === 'shapes')!;
  const isUr = lang === 'ur';

  const [mode, setMode] = useState<ShapeMode>('drag');
  // Drag mode batches (4 shapes per round, 2 rounds to cover all 8 shapes!)
  const [dragBatchIdx, setDragBatchIdx] = useState(0);
  const [batches] = useState<ShapeId[][]>(() => [
    ['circle', 'square', 'triangle', 'rectangle'],
    ['star', 'heart', 'oval', 'diamond'],
  ]);
  const [matched, setMatched] = useState<ShapeId[]>([]);
  const [selectedDrag, setSelectedDrag] = useState<ShapeId | null>(null);
  const [draggingShape, setDraggingShape] = useState<ShapeId | null>(null);
  const [wrongSlot, setWrongSlot] = useState<ShapeId | null>(null);

  // Find mode
  const [findQueue, setFindQueue] = useState<ShapeId[]>(() => shuffle(SHAPE_LIST.map((s) => s.id)).slice(0, 5));
  const [findIdx, setFindIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [doneData, setDoneData] = useState<{ coinsEarned: number; newBadges: string[]; stars: number } | null>(null);

  const currentBatch = batches[dragBatchIdx] ?? batches[0];
  const [trayOrder, setTrayOrder] = useState<ShapeId[]>(() => shuffle(batches[0]));

  useEffect(() => {
    setTrayOrder(shuffle(batches[dragBatchIdx]));
    setMatched([]);
    setSelectedDrag(null);
  }, [dragBatchIdx, batches]);

  const targetFind = findQueue[findIdx] ?? 'circle';
  const targetFindMeta = SHAPE_LIST.find((s) => s.id === targetFind)!;
  const [findOptions, setFindOptions] = useState<ShapeId[]>(() => {
    const others = shuffle(SHAPE_LIST.map((s) => s.id).filter((id) => id !== targetFind)).slice(0, 3);
    return shuffle([targetFind, ...others]);
  });

  useEffect(() => {
    const others = shuffle(SHAPE_LIST.map((s) => s.id).filter((id) => id !== targetFind)).slice(0, 3);
    setFindOptions(shuffle([targetFind, ...others]));
  }, [targetFind, findIdx]);

  const speakCurrent = useCallback(() => {
    if (mode === 'drag') {
      soundEngine.speak(
        'Match each colorful shape to its outline! You can drag or tap.',
        'ہر رنگین شکل کو اس کے خاکے سے ملائیں!',
      );
    } else {
      soundEngine.speak(
        `Can you find the ${targetFindMeta.nameEn}?`,
        `${targetFindMeta.nameUr} کہاں ہے؟`,
      );
    }
  }, [mode, targetFindMeta]);

  useEffect(() => {
    if (!doneData) speakCurrent();
  }, [mode, dragBatchIdx, findIdx, doneData, speakCurrent]);

  const restart = () => {
    setDragBatchIdx(0);
    setMatched([]);
    setSelectedDrag(null);
    setFindQueue(shuffle(SHAPE_LIST.map((s) => s.id)).slice(0, 5));
    setFindIdx(0);
    setScore(0);
    setFeedback('idle');
    setDoneData(null);
  };

  const attemptMatch = (dropped: ShapeId, slot: ShapeId) => {
    if (matched.includes(slot)) return;
    const shapeMeta = SHAPE_LIST.find((s) => s.id === dropped)!;
    if (dropped === slot) {
      soundEngine.playCorrect();
      soundEngine.speak(`${shapeMeta.nameEn}! ${PRAISE_PHRASES_EN[randInt(0, 3)]}`, `${shapeMeta.nameUr}! شاباش!`);
      const nextMatched = [...matched, slot];
      setMatched(nextMatched);
      setSelectedDrag(null);
      setDraggingShape(null);
      const nextScore = score + 1;
      setScore(nextScore);

      if (nextMatched.length === currentBatch.length) {
        window.setTimeout(() => {
          if (dragBatchIdx + 1 < batches.length) {
            setDragBatchIdx((b) => b + 1);
          } else {
            const res = onComplete({ score: nextScore, total: 8, starsEarned: 3 });
            soundEngine.playCelebration();
            setDoneData({ ...res, stars: 3 });
          }
        }, 900);
      }
    } else {
      soundEngine.playTryAgain();
      soundEngine.speak('Try matching the same shape!', 'ایک جیسی شکل سے ملائیں!');
      setWrongSlot(slot);
      window.setTimeout(() => setWrongSlot(null), 450);
    }
  };

  const handleFindPick = (picked: ShapeId) => {
    if (feedback === 'correct') return;
    if (picked === targetFind) {
      soundEngine.playCorrect();
      soundEngine.speak(
        `${targetFindMeta.nameEn}! ${PRAISE_PHRASES_EN[randInt(0, 3)]}`,
        `${targetFindMeta.nameUr}! ${PRAISE_PHRASES_UR[randInt(0, 2)]}`,
      );
      setFeedback('correct');
      const nextScore = score + 1;
      setScore(nextScore);

      window.setTimeout(() => {
        if (findIdx + 1 >= findQueue.length) {
          const stars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : 1;
          const res = onComplete({ score: nextScore, total: findQueue.length, starsEarned: stars });
          soundEngine.playCelebration();
          setDoneData({ ...res, stars });
        } else {
          setFindIdx((i) => i + 1);
          setFeedback('idle');
        }
      }, 1100);
    } else {
      const pickedMeta = SHAPE_LIST.find((s) => s.id === picked)!;
      soundEngine.playTryAgain();
      soundEngine.speak(
        `That is a ${pickedMeta.nameEn}. Find the ${targetFindMeta.nameEn}!`,
        `یہ ${pickedMeta.nameUr} ہے۔ ${targetFindMeta.nameUr} ڈھونڈیں!`,
      );
      setFeedback('wrong');
    }
  };

  if (doneData) {
    return (
      <div className="px-3 py-6">
        <CompletionScreen
          lang={lang}
          starsEarned={doneData.stars}
          coinsEarned={doneData.coinsEarned}
          score={mode === 'drag' ? 8 : score}
          total={mode === 'drag' ? 8 : findQueue.length}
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
      roundIndex={mode === 'drag' ? dragBatchIdx * 4 + matched.length : findIdx}
      totalRounds={mode === 'drag' ? 8 : findQueue.length}
      starsThisRound={score}
      onBack={onBack}
      onRepeatVoice={speakCurrent}
    >
      {/* Mode Switch */}
      <div className="mb-6 flex justify-center gap-2">
        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            setMode('drag');
            setScore(0);
          }}
          className={`toy-btn rounded-2xl px-4 py-2 font-display text-sm sm:text-base font-bold cursor-pointer ${
            mode === 'drag' ? 'bg-violet-500 text-white' : 'bg-slate-100 text-slate-600'
          }`}
          style={mode === 'drag' ? { boxShadow: '0 4px 0 #6D28D9' } : { boxShadow: '0 3px 0 #CBD5E1' }}
        >
          {isUr ? 'ڈریگ اور میچ' : 'Drag & Match'}
        </button>
        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            setMode('find');
            setScore(0);
            setFindIdx(0);
            setFeedback('idle');
          }}
          className={`toy-btn rounded-2xl px-4 py-2 font-display text-sm sm:text-base font-bold cursor-pointer ${
            mode === 'find' ? 'bg-violet-500 text-white' : 'bg-slate-100 text-slate-600'
          }`}
          style={mode === 'find' ? { boxShadow: '0 4px 0 #6D28D9' } : { boxShadow: '0 3px 0 #CBD5E1' }}
        >
          {isUr ? 'شکل تلاش کریں' : 'Find the Shape'}
        </button>
      </div>

      {mode === 'drag' ? (
        <div className="text-center">
          <h2 className={`font-display text-2xl font-bold text-slate-800 ${isUr ? 'urdu-text' : ''}`}>
            {isUr ? 'شکل کو اس کے خاکے پر رکھیں' : 'Drag (or tap) each shape onto its outline!'}
          </h2>

          {/* Outline Slots */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto">
            {currentBatch.map((slot) => {
              const sMeta = SHAPE_LIST.find((s) => s.id === slot)!;
              const isDone = matched.includes(slot);
              return (
                <button
                  key={slot}
                  type="button"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const dropped = (e.dataTransfer.getData('text/plain') || draggingShape) as ShapeId;
                    if (dropped) attemptMatch(dropped, slot);
                  }}
                  onClick={() => {
                    if (selectedDrag) attemptMatch(selectedDrag, slot);
                    else soundEngine.speak(sMeta.nameEn, sMeta.nameUr);
                  }}
                  className={`relative flex flex-col items-center justify-center rounded-3xl p-4 min-h-[140px] border-2 transition-all cursor-pointer ${
                    isDone
                      ? 'bg-emerald-50 border-emerald-300'
                      : wrongSlot === slot
                        ? 'bg-amber-50 border-amber-400 animate-wiggle-gentle'
                        : selectedDrag
                          ? 'bg-violet-50 border-violet-300'
                          : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <ShapeGraphic shape={slot} size={82} outlineOnly={!isDone} highlight={!!selectedDrag && !isDone} />
                  <span className="mt-2 font-display text-sm font-bold text-slate-600">
                    {isUr ? sMeta.nameUr : sMeta.nameEn}
                  </span>
                  {isDone && (
                    <CheckCircle2 className="absolute top-2.5 right-2.5 h-6 w-6 text-emerald-500 animate-pop-in" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Draggable Shapes Tray */}
          <div className="mt-8 rounded-3xl bg-violet-50 p-5 max-w-2xl mx-auto">
            <div className="flex flex-wrap items-center justify-center gap-4">
              {trayOrder.map((shape) => {
                if (matched.includes(shape)) return null;
                const sMeta = SHAPE_LIST.find((s) => s.id === shape)!;
                const isSelected = selectedDrag === shape;
                return (
                  <button
                    key={shape}
                    type="button"
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', shape);
                      setDraggingShape(shape);
                      setSelectedDrag(shape);
                      soundEngine.speak(sMeta.nameEn, sMeta.nameUr);
                    }}
                    onClick={() => {
                      soundEngine.playPop();
                      soundEngine.speak(sMeta.nameEn, sMeta.nameUr);
                      setSelectedDrag(isSelected ? null : shape);
                    }}
                    className={`toy-btn flex flex-col items-center rounded-3xl bg-white p-3 cursor-grab active:cursor-grabbing ${
                      isSelected ? 'ring-4 ring-amber-400 scale-105' : ''
                    }`}
                    style={{ boxShadow: '0 5px 0 rgba(0,0,0,0.08)' }}
                  >
                    <ShapeGraphic shape={shape} size={78} />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center">
          <h2 className={`font-display text-2xl sm:text-3xl font-bold text-slate-800 ${isUr ? 'urdu-text' : ''}`}>
            {isUr
              ? `${targetFindMeta.nameUr} تلاش کریں!`
              : `Find the ${targetFindMeta.nameEn}!`}
          </h2>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 max-w-lg mx-auto">
            {findOptions.map((opt) => {
              const oMeta = SHAPE_LIST.find((s) => s.id === opt)!;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleFindPick(opt)}
                  className={`toy-btn flex flex-col items-center justify-center rounded-3xl bg-slate-50 p-6 cursor-pointer border-2 transition-colors ${
                    feedback === 'correct' && opt === targetFind
                      ? 'bg-emerald-50 border-emerald-400 animate-bounce-happy'
                      : 'border-slate-200 hover:bg-violet-50'
                  }`}
                  style={{ boxShadow: '0 5px 0 rgba(0,0,0,0.06)' }}
                >
                  <ShapeGraphic shape={opt} size={96} />
                  <span className="mt-2 font-display text-lg font-bold text-slate-700">
                    {isUr ? oMeta.nameUr : oMeta.nameEn}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </GameShell>
  );
}
