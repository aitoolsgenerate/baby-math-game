import { useEffect, useRef, useState, useCallback } from 'react';
import { Pencil, Eraser, Trash2, RotateCcw, CheckCircle2, Sparkles } from 'lucide-react';
import { GAMES_META } from '../data/assets';
import { NUMBER_WORDS_EN, NUMBER_WORDS_UR, t } from '../data/i18n';
import { soundEngine } from '../utils/audio';
import type { GameCommonProps } from '../utils/gameHelpers';
import { GameShell } from '../components/GameShell';

const BRUSH_COLORS = ['#F43F5E', '#0EA5E9', '#10B981', '#8B5CF6', '#F59E0B'];
const CANVAS_SIZE = 340;

interface NumberTracingGameProps extends GameCommonProps {
  initialTracedNumbers?: number[];
}

export function NumberTracingGame({ lang, onBack, onComplete, initialTracedNumbers = [] }: NumberTracingGameProps) {
  const meta = GAMES_META.find((g) => g.id === 'number-tracing')!;
  const isUr = lang === 'ur';

  const drawCanvasRef = useRef<HTMLCanvasElement>(null);
  const maskCanvasRef = useRef<HTMLCanvasElement>(null);

  const [digit, setDigit] = useState(0);
  const [tool, setTool] = useState<'pencil' | 'eraser'>('pencil');
  const [color, setColor] = useState(BRUSH_COLORS[0]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasInk, setHasInk] = useState(false);
  const [tracedSet, setTracedSet] = useState<number[]>(() => initialTracedNumbers);
  const [resultMsg, setResultMsg] = useState<{ ok: boolean; text: string; pct: number } | null>(null);

  const lastPosRef = useRef<{ x: number; y: number } | null>(null);

  const speakDigit = useCallback(() => {
    soundEngine.speak(
      `Trace the number ${NUMBER_WORDS_EN[digit]} with your finger!`,
      `اپنی انگلی سے نمبر ${NUMBER_WORDS_UR[digit]} لکھیں!`,
    );
  }, [digit]);

  useEffect(() => {
    speakDigit();
  }, [speakDigit]);

  // Build invisible glyph mask for accuracy checking
  useEffect(() => {
    const mask = maskCanvasRef.current;
    if (!mask) return;
    const ctx = mask.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    ctx.fillStyle = '#000000';
    ctx.font = 'bold 260px "Fredoka", "Nunito", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(digit), CANVAS_SIZE / 2, CANVAS_SIZE / 2 + 12);
  }, [digit]);

  const clearCanvas = useCallback(() => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    setHasInk(false);
    setResultMsg(null);
  }, []);

  useEffect(() => {
    clearCanvas();
  }, [digit, clearCanvas]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = drawCanvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_SIZE / rect.width;
    const scaleY = CANVAS_SIZE / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getPoint(e);
    lastPosRef.current = pt;
    setIsDrawing(true);
    setResultMsg(null);

    const ctx = drawCanvasRef.current?.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, tool === 'eraser' ? 18 : 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (tool === 'pencil') setHasInk(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !lastPosRef.current) return;
    const pt = getPoint(e);
    const ctx = drawCanvasRef.current?.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';
    ctx.strokeStyle = color;
    ctx.lineWidth = tool === 'eraser' ? 36 : 26;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(lastPosRef.current.x, lastPosRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    ctx.restore();

    lastPosRef.current = pt;
    if (tool === 'pencil') setHasInk(true);
  };

  const handlePointerUp = () => {
    setIsDrawing(false);
    lastPosRef.current = null;
  };

  const checkTracing = () => {
    const draw = drawCanvasRef.current;
    const mask = maskCanvasRef.current;
    if (!draw || !mask) return;
    const dCtx = draw.getContext('2d');
    const mCtx = mask.getContext('2d');
    if (!dCtx || !mCtx) return;

    const dData = dCtx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE).data;
    const mData = mCtx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE).data;

    let targetPixels = 0;
    let coveredPixels = 0;
    let drawnPixels = 0;

    // Sample every 4th pixel for instant snappy checking
    for (let i = 3; i < mData.length; i += 16) {
      const inMask = mData[i] > 80;
      const inDraw = dData[i] > 40;
      if (inMask) {
        targetPixels++;
        if (inDraw) coveredPixels++;
      }
      if (inDraw) drawnPixels++;
    }

    const coverage = targetPixels > 0 ? coveredPixels / targetPixels : 0;
    const pct = Math.min(100, Math.round(coverage * 100));

    if (drawnPixels < 40 || coverage < 0.28) {
      soundEngine.playTryAgain();
      soundEngine.speak(
        `Keep tracing along the dotted number ${NUMBER_WORDS_EN[digit]}!`,
        `نقطوں کے اوپر نمبر ${NUMBER_WORDS_UR[digit]} لکھنا جاری رکھیں!`,
      );
      setResultMsg({
        ok: false,
        pct,
        text: isUr
          ? 'بہت قریب! نقطوں کے اوپر تھوڑا اور لکھیں۔'
          : 'Great start! Trace more of the dotted line.',
      });
    } else {
      soundEngine.playCelebration();
      soundEngine.speak(
        `Super star! You traced number ${NUMBER_WORDS_EN[digit]} beautifully!`,
        `شاباش! آپ نے نمبر ${NUMBER_WORDS_UR[digit]} بہت خوبصورت لکھا!`,
      );
      setResultMsg({
        ok: true,
        pct,
        text: isUr
          ? `شاباش! آپ نے نمبر ${digit} بہت اچھا لکھا!`
          : `Awesome! You traced number ${digit}!`,
      });
      if (!tracedSet.includes(digit)) {
        setTracedSet((prev) => [...prev, digit]);
      }
      onComplete({ score: 1, total: 1, starsEarned: 1, tracedNumber: digit });
    }
  };

  return (
    <GameShell
      meta={meta}
      lang={lang}
      roundIndex={tracedSet.length}
      totalRounds={10}
      starsThisRound={tracedSet.length}
      onBack={onBack}
      onRepeatVoice={speakDigit}
    >
      <div className="text-center">
        {/* Digit Selector 0 to 9 */}
        <div className="mb-5 flex flex-wrap items-center justify-center gap-2">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => {
            const done = tracedSet.includes(d);
            const active = d === digit;
            return (
              <button
                key={d}
                type="button"
                onClick={() => {
                  soundEngine.playPop();
                  setDigit(d);
                }}
                className={`toy-btn relative h-12 w-12 rounded-2xl font-display text-2xl font-bold cursor-pointer ${
                  active
                    ? 'bg-fuchsia-500 text-white'
                    : done
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-slate-100 text-slate-700'
                }`}
                style={active ? { boxShadow: '0 4px 0 #A21CAF' } : { boxShadow: '0 3px 0 #CBD5E1' }}
              >
                {d}
                {done && (
                  <CheckCircle2 className="absolute -top-1.5 -right-1.5 h-4 w-4 rounded-full bg-white text-emerald-500" />
                )}
              </button>
            );
          })}
        </div>

        <h2 className={`font-display text-2xl font-bold text-slate-800 ${isUr ? 'urdu-text' : ''}`}>
          {isUr ? `نمبر ${digit} نقطوں پر لکھیں!` : `Trace the number ${digit} (${NUMBER_WORDS_EN[digit]})`}
        </h2>

        {/* Drawing Area */}
        <div className="mx-auto mt-4 flex flex-col lg:flex-row items-center justify-center gap-6">
          <div
            className="relative overflow-hidden rounded-[2rem] bg-[#FFFDF7] border-4 border-fuchsia-200 select-none"
            style={{
              width: 'min(340px, 86vw)',
              height: 'min(340px, 86vw)',
              boxShadow: 'inset 0 4px 12px rgba(0,0,0,0.04)',
              touchAction: 'none',
            }}
          >
            {/* Subtle notebook guide lines */}
            <div className="pointer-events-none absolute inset-x-4 top-1/4 border-t-2 border-dashed border-sky-200/70" />
            <div className="pointer-events-none absolute inset-x-4 top-1/2 border-t-2 border-dashed border-rose-200/80" />
            <div className="pointer-events-none absolute inset-x-4 top-3/4 border-t-2 border-dashed border-sky-200/70" />

            {/* Dotted Template Number SVG */}
            <svg
              viewBox={`0 0 ${CANVAS_SIZE} ${CANVAS_SIZE}`}
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <text
                x="50%"
                y="54%"
                textAnchor="middle"
                dominantBaseline="middle"
                fill="none"
                stroke="#CBD5E1"
                strokeWidth="7"
                strokeDasharray="12 10"
                strokeLinecap="round"
                style={{ fontFamily: '"Fredoka", "Nunito", sans-serif', fontWeight: 700, fontSize: '260px' }}
              >
                {digit}
              </text>
            </svg>

            {/* Hidden hit-test mask */}
            <canvas
              ref={maskCanvasRef}
              width={CANVAS_SIZE}
              height={CANVAS_SIZE}
              className="hidden"
            />

            {/* Interactive Drawing Canvas */}
            <canvas
              ref={drawCanvasRef}
              width={CANVAS_SIZE}
              height={CANVAS_SIZE}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="relative z-10 h-full w-full cursor-crosshair touch-none"
            />
          </div>

          {/* Controls Deck */}
          <div className="flex flex-col gap-3 w-full max-w-[260px]">
            {/* Pencil / Eraser */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setTool('pencil')}
                className={`toy-btn inline-flex items-center justify-center gap-1.5 rounded-2xl py-3 font-display font-bold cursor-pointer ${
                  tool === 'pencil' ? 'bg-fuchsia-500 text-white' : 'bg-slate-100 text-slate-600'
                }`}
                style={tool === 'pencil' ? { boxShadow: '0 4px 0 #A21CAF' } : { boxShadow: '0 3px 0 #CBD5E1' }}
              >
                <Pencil className="h-5 w-5" />
                {t(lang, 'pencil')}
              </button>
              <button
                type="button"
                onClick={() => setTool('eraser')}
                className={`toy-btn inline-flex items-center justify-center gap-1.5 rounded-2xl py-3 font-display font-bold cursor-pointer ${
                  tool === 'eraser' ? 'bg-amber-400 text-amber-950' : 'bg-slate-100 text-slate-600'
                }`}
                style={tool === 'eraser' ? { boxShadow: '0 4px 0 #D97706' } : { boxShadow: '0 3px 0 #CBD5E1' }}
              >
                <Eraser className="h-5 w-5" />
                {t(lang, 'eraser')}
              </button>
            </div>

            {/* Crayon Colors */}
            <div className="flex items-center justify-center gap-2.5 rounded-2xl bg-slate-50 p-3">
              {BRUSH_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setColor(c);
                    setTool('pencil');
                  }}
                  className={`h-9 w-9 rounded-full cursor-pointer transition-transform ${
                    color === c && tool === 'pencil' ? 'scale-115 ring-4 ring-amber-300' : ''
                  }`}
                  style={{ backgroundColor: c }}
                  aria-label={`Color ${c}`}
                />
              ))}
            </div>

            {/* Clear / Restart */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={clearCanvas}
                className="toy-btn inline-flex items-center justify-center gap-1.5 rounded-2xl bg-slate-100 py-2.5 font-display text-sm font-bold text-slate-700 cursor-pointer"
                style={{ boxShadow: '0 3px 0 #CBD5E1' }}
              >
                <Trash2 className="h-4 w-4" />
                {t(lang, 'clear')}
              </button>
              <button
                type="button"
                onClick={() => {
                  clearCanvas();
                  setDigit(0);
                }}
                className="toy-btn inline-flex items-center justify-center gap-1.5 rounded-2xl bg-slate-100 py-2.5 font-display text-sm font-bold text-slate-700 cursor-pointer"
                style={{ boxShadow: '0 3px 0 #CBD5E1' }}
              >
                <RotateCcw className="h-4 w-4" />
                {t(lang, 'restart')}
              </button>
            </div>

            {/* Check Tracing CTA */}
            <button
              type="button"
              disabled={!hasInk}
              onClick={checkTracing}
              className="toy-btn inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 py-3.5 font-display text-lg font-bold text-white cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ boxShadow: '0 5px 0 #047857' }}
            >
              <Sparkles className="h-5 w-5" />
              {t(lang, 'checkTracing')}
            </button>

            {resultMsg && (
              <div
                className={`rounded-2xl p-3 text-sm font-bold animate-pop-in ${
                  resultMsg.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'
                }`}
              >
                {resultMsg.text}
                {resultMsg.ok && (
                  <button
                    type="button"
                    onClick={() => setDigit((d) => (d + 1) % 10)}
                    className="mt-2 block w-full rounded-xl bg-emerald-500 py-2 text-white font-display cursor-pointer"
                  >
                    {t(lang, 'next')} ({(digit + 1) % 10}) →
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </GameShell>
  );
}
