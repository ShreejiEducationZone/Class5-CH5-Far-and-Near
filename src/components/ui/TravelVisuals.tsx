import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Eye, Lightbulb, Sparkles, Star } from 'lucide-react';
import { StepDots } from './Stage';
import { useI18n } from '../../i18n/useI18n';

export const Heading: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => (
  <h1
    className={`text-2xl sm:text-3xl lg:text-[2.2rem] font-semibold tracking-tight text-slate-800 leading-snug text-balance ${className}`}
  >
    {children}
  </h1>
);

export const StageTopBar: React.FC<{
  totalSteps: number;
  stage: number;
  onBack: () => void;
  onNext: () => void;
  showClue: boolean;
  setShowClue: React.Dispatch<React.SetStateAction<boolean>>;
  showAnswer: boolean;
  setShowAnswer: React.Dispatch<React.SetStateAction<boolean>>;
  clueText: string;
  answerText: string;
  starsLabel?: string;
  hideHelpers?: boolean;
}> = ({
  totalSteps,
  stage,
  onBack,
  onNext,
  showClue,
  setShowClue,
  showAnswer,
  setShowAnswer,
  clueText,
  answerText,
  starsLabel,
  hideHelpers = false,
}) => {
  const { tr } = useI18n();
  return (
    <>
      <div className="w-full flex items-center justify-end gap-2 flex-wrap min-h-[36px]">
        {!hideHelpers && (
          <div className="flex items-center gap-2 ml-auto" data-no-tap="true">
            {starsLabel && (
              <span className="inline-flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs sm:text-sm font-bold text-amber-800">
                <Star size={14} fill="currentColor" /> {starsLabel}
              </span>
            )}
            <button
              type="button"
              onClick={() => setShowClue((c) => !c)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs sm:text-sm font-semibold shadow-xs transition-colors cursor-pointer ${
                showClue
                  ? 'bg-amber-50 border-amber-300 text-amber-800'
                  : 'bg-white/95 border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Lightbulb size={15} />
              <span>{tr('Clue', 'संकेत', 'સંકેત')}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAnswer((a) => !a)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs sm:text-sm font-semibold shadow-xs transition-colors cursor-pointer ${
                showAnswer
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                  : 'bg-white/95 border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Eye size={15} />
              <span>
                {showAnswer
                  ? tr('Hide Answer', 'उत्तर छिपाएँ', 'જવાબ છુપાવો')
                  : tr('Answer', 'उत्तर', 'જવાબ')}
              </span>
            </button>
          </div>
        )}
      </div>

      {(showClue || showAnswer) && !hideHelpers && (
        <div className="flex flex-wrap items-center justify-center gap-2" data-no-tap="true">
          {showClue && (
            <div className="rounded-full border border-amber-200 bg-amber-50/90 px-4 py-1 text-xs sm:text-sm font-medium text-amber-900">
              {clueText}
            </div>
          )}
          {showAnswer && (
            <div className="rounded-full border border-emerald-200 bg-emerald-50/95 px-4 py-1 text-xs sm:text-sm font-semibold text-emerald-800">
              {tr('Answer:', 'उत्तर:', 'જવાબ:')} {answerText}
            </div>
          )}
        </div>
      )}

      {/* Bottom-Center Navigation Pill rendered on document.body so stage animations never shift/resize it */}
      {typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3.5 px-4 py-2 rounded-full bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-lg"
            data-no-tap="true"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onBack}
              aria-label={tr('Previous step', 'पिछला चरण', 'પાછળનું પગલું')}
              className="w-8 h-8 rounded-full border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 flex items-center justify-center cursor-pointer transition"
            >
              <ChevronLeft size={16} />
            </button>
            <StepDots total={totalSteps} current={stage} />
            <button
              type="button"
              onClick={onNext}
              aria-label={tr('Next step', 'अगला चरण', 'આગળનું પગલું')}
              className="w-8 h-8 rounded-full border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 flex items-center justify-center cursor-pointer transition"
            >
              <ChevronRight size={16} />
            </button>
          </div>,
          document.body
        )}
    </>
  );
};

export const setupRetinaCanvas = (
  canvas: HTMLCanvasElement,
  cssWidth: number,
  cssHeight: number
): CanvasRenderingContext2D | null => {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(cssWidth * dpr);
  canvas.height = Math.round(cssHeight * dpr);
  canvas.style.width = `${cssWidth}px`;
  canvas.style.height = `${cssHeight}px`;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
};

/** Step-by-step interactive Place-Value Column Lab (Addition Carry OR Subtraction Borrow across 2-5 digits). */
export const PlaceValueStepLab: React.FC<{
  mode: 'add' | 'sub';
  top: number;
  bottom: number;
  cols: number; // 2..5
  showHeaders?: boolean;
  revealedSteps: number; // 0 .. cols
  onAdvanceStep?: () => void;
  prefix?: string;
  unit?: string;
}> = ({ mode, top, bottom, cols, showHeaders = true, revealedSteps, onAdvanceStep, prefix = '', unit = '' }) => {
  const { tr } = useI18n();
  const headersAll = ['TTh', 'Th', 'H', 'T', 'O'];
  const headers = headersAll.slice(headersAll.length - cols);

  const toDigits = (num: number) =>
    String(num)
      .padStart(cols, '0')
      .split('')
      .map((d, i, arr) => {
        const firstNonZero = arr.findIndex((c) => c !== '0');
        const idxZero = firstNonZero === -1 ? arr.length - 1 : firstNonZero;
        return i < idxZero ? null : Number(d);
      });

  const topArr = toDigits(top);
  const botArr = toDigits(bottom);
  const resultNum = mode === 'add' ? top + bottom : top - bottom;
  const resArr = String(resultNum)
    .padStart(cols, '0')
    .split('')
    .map(Number);

  // Compute exact step-by-step carries (add) or borrows (sub) from right to left (col idx cols-1 down to 0)
  const carries: number[] = Array(cols).fill(0);
  const adjTop: (number | null)[] = [...topArr];
  if (mode === 'add') {
    let carry = 0;
    for (let c = cols - 1; c >= 0; c--) {
      carries[c] = carry;
      const sum = (topArr[c] ?? 0) + (botArr[c] ?? 0) + carry;
      carry = Math.floor(sum / 10);
    }
  } else {
    const work = topArr.map((v) => v ?? 0);
    for (let c = cols - 1; c >= 0; c--) {
      const b = botArr[c] ?? 0;
      if (work[c] < b && c > 0) {
        // cascade borrow from nearest non-zero column on the left
        let k = c - 1;
        while (k > 0 && work[k] === 0) k--;
        for (let p = k; p < c; p++) {
          work[p] -= 1;
          work[p + 1] += 10;
        }
      }
    }
    for (let c = 0; c < cols; c++) adjTop[c] = work[c];
  }

  return (
    <div
      data-no-tap="true"
      onClick={onAdvanceStep}
      className={`inline-flex flex-col items-center rounded-3xl bg-white/95 border border-slate-200/90 shadow-sm p-4 sm:p-6 ${
        onAdvanceStep ? 'cursor-pointer' : ''
      }`}
    >
      <div
        className="grid gap-1.5 sm:gap-2.5 items-center text-center"
        style={{ gridTemplateColumns: `28px repeat(${cols}, minmax(44px, 58px))` }}
      >
        {/* Place-Value Header Row */}
        {showHeaders && (
          <>
            <div />
            {headers.map((h) => (
              <div
                key={h}
                className="py-1.5 rounded-xl bg-slate-800 text-white text-xs sm:text-sm font-extrabold tracking-wide"
              >
                {h}
              </div>
            ))}
          </>
        )}

        {/* Carry / Regroup Bubble Row */}
        <div className="text-[10px] font-bold text-slate-400">
          {mode === 'add' ? tr('Carry', 'हासिल', 'વદ્દી') : tr('Regp', 'उधार', 'દસકો')}
        </div>
        {Array.from({ length: cols }, (_, c) => {
          const stepRightIdx = cols - 1 - c;
          const isVisible =
            mode === 'add'
              ? stepRightIdx > 0 && revealedSteps >= stepRightIdx && carries[c] > 0
              : revealedSteps > stepRightIdx && adjTop[c] !== (topArr[c] ?? 0);
          const nextIsVisible =
            mode === 'sub' &&
            revealedSteps >= stepRightIdx + 1 &&
            adjTop[c] !== (topArr[c] ?? 0);
          const showBubble = mode === 'add' ? isVisible : isVisible || nextIsVisible;

          return (
            <div key={`cb-${c}`} className="h-8 flex items-center justify-center">
              {showBubble && (
                <span className="inline-flex items-center justify-center min-w-[30px] h-7 px-1.5 rounded-full bg-indigo-100 border border-indigo-400 text-indigo-800 text-xs sm:text-sm font-extrabold tabular-nums">
                  {mode === 'add' ? carries[c] : adjTop[c]}
                </span>
              )}
            </div>
          );
        })}

        {/* Top Number Row */}
        <div className="text-xs font-bold text-slate-400">{prefix}</div>
        {topArr.map((d, c) => {
          const stepRightIdx = cols - 1 - c;
          const crossed =
            mode === 'sub' &&
            (revealedSteps > stepRightIdx || (c > 0 && revealedSteps >= stepRightIdx + 1)) &&
            adjTop[c] !== (d ?? 0);
          return (
            <div
              key={`t-${c}`}
              className={`h-11 flex items-center justify-center rounded-xl text-xl sm:text-2xl font-extrabold tabular-nums ${
                crossed ? 'text-slate-400 line-through decoration-rose-500 decoration-2' : 'text-slate-800 bg-slate-50'
              }`}
            >
              {d ?? ''}
            </div>
          );
        })}

        {/* Operator + Bottom Number Row */}
        <div className="text-xl sm:text-2xl font-black text-indigo-600">
          {mode === 'add' ? '+' : '−'}
        </div>
        {botArr.map((d, c) => (
          <div
            key={`b-${c}`}
            className="h-11 flex items-center justify-center rounded-xl bg-slate-50 text-xl sm:text-2xl font-extrabold text-slate-800 tabular-nums"
          >
            {d ?? ''}
          </div>
        ))}

        {/* Horizontal Divider */}
        <div className="col-span-full h-1 bg-slate-800 rounded-full my-1" />

        {/* Result Row */}
        <div className="text-xs font-bold text-emerald-700">{unit}</div>
        {resArr.map((d, c) => {
          const stepRightIdx = cols - 1 - c;
          const isShown = revealedSteps > stepRightIdx;
          const isLeadingZero =
            c === 0 && d === 0 && resultNum > 0 && String(resultNum).length < cols;
          return (
            <div
              key={`r-${c}`}
              className={`h-12 flex items-center justify-center rounded-xl text-xl sm:text-2xl font-black tabular-nums transition ${
                isShown
                  ? 'bg-emerald-50 border border-emerald-400 text-emerald-800'
                  : 'bg-slate-100/70 border border-dashed border-slate-300 text-transparent'
              }`}
            >
              {isShown ? (isLeadingZero ? '' : d) : '?'}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** Physical Base-10 Ten-Rods & One-Cubes Canvas showing WHY regrouping works visually! */
export const Base10RegroupCanvas: React.FC<{
  mode: 'add' | 'sub';
  top: number;
  bottom: number;
  step: number; // 0: start, 1: regrouped/bundled, 2+: combined/subtracted
}> = ({ mode, top, bottom, step }) => {
  const { tr } = useI18n();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = 420;
    const h = 156;
    const ctx = setupRetinaCanvas(canvas, w, h);
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);

    const drawRod = (x: number, y: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(x, y, 10, 44, 3);
      ctx.fill();
      ctx.strokeStyle = 'rgba(15,23,42,0.22)';
      ctx.lineWidth = 1;
      ctx.stroke();
    };
    const drawCube = (x: number, y: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(x, y, 10, 10, 2);
      ctx.fill();
    };

    const topT = Math.floor(top / 10);
    const topO = top % 10;
    const botT = Math.floor(bottom / 10);
    const botO = bottom % 10;

    ctx.fillStyle = '#475569';
    ctx.font = '800 11.5px Inter, sans-serif';
    ctx.textAlign = 'left';

    if (mode === 'add') {
      ctx.fillText(
        step === 0
          ? tr(`${top} + ${bottom}: Count Ones & Tens blocks`, `${top} + ${bottom}: दहाई और इकाई के ब्लॉक देखें`, `${top} + ${bottom}: દશક અને એકમના બ્લોક જુઓ`)
          : step === 1
            ? tr(`10 Ones fused into 1 new Ten-rod!`, `10 इकाइयाँ जुड़कर 1 नई दहाई बन गईं!`, `10 એકમ જોડાઈને 1 નવો દશક બની ગયો!`)
            : tr(`Total: ${top + bottom} (${Math.floor((top + bottom) / 100)} Hundred, ${Math.floor(((top + bottom) % 100) / 10)} Tens, ${(top + bottom) % 10} Ones)`, `कुल: ${top + bottom}`, `કુલ: ${top + bottom}`),
        12,
        18
      );

      // Draw Tens rods on left
      const totalRods = step >= 1 ? topT + botT + Math.floor((topO + botO) / 10) : topT + botT;
      for (let i = 0; i < totalRods; i++) {
        const isCarried = step >= 1 && i >= topT + botT;
        drawRod(14 + i * 14, 36, isCarried ? '#10B981' : i < topT ? '#4F46E5' : '#F59E0B');
      }
      // Draw Ones cubes on right
      const cubesCount = step >= 1 ? (topO + botO) % 10 : topO + botO;
      for (let i = 0; i < cubesCount; i++) {
        const col = i % 5;
        const row = Math.floor(i / 5);
        drawCube(295 + col * 14, 38 + row * 14, '#0EA5E9');
      }
    } else {
      const remT = topT - (step >= 1 ? 1 : 0);
      const remO = topO + (step >= 1 ? 10 : 0);
      ctx.fillText(
        step === 0
          ? tr(`${top}: ${topT} Tens, ${topO} Ones (Too few Ones to take ${botO}!)`, `${top}: ${topT} दहाई, ${topO} इकाई (${botO} घटाने के लिए कम!)`, `${top}: ${topT} દશક, ${topO} એકમ (${botO} બાદ કરવા ઓછા!)`)
          : step === 1
            ? tr(`Unpacked 1 Ten-rod → ${remT} Tens + ${remO} Ones!`, `1 दहाई खोली → ${remT} दहाई + ${remO} इकाई!`, `1 દશક છૂટો પાડ્યો → ${remT} દશક + ${remO} એકમ!`)
            : tr(`After taking ${bottom} away → ${top - bottom} left!`, `${bottom} घटाने के बाद → ${top - bottom} बचे!`, `${bottom} બાદ કર્યા પછી → ${top - bottom} બચ્યા!`),
        12,
        18
      );

      const shownRods = step >= 2 ? remT - botT : remT;
      for (let i = 0; i < shownRods; i++) {
        drawRod(14 + i * 16, 38, '#4F46E5');
      }
      if (step === 0) {
        drawRod(14 + remT * 16, 38, '#94A3B8');
      }
      const shownCubes = step >= 2 ? remO - botO : remO;
      for (let i = 0; i < shownCubes; i++) {
        const col = i % 8;
        const row = Math.floor(i / 8);
        drawCube(210 + col * 14, 38 + row * 14, step >= 1 && i >= topO ? '#10B981' : '#0EA5E9');
      }
    }

    ctx.fillStyle = '#64748B';
    ctx.font = '700 11px Inter, sans-serif';
    ctx.fillText(tr('Ten-Rods (10)', 'दहाई छड़ें (10)', 'દશકના સળિયા (10)'), 14, 114);
    ctx.fillText(tr('One-Cubes (1)', 'इकाई घन (1)', 'એકમના ટુકડા (1)'), 210, 114);
  }, [mode, top, bottom, step, tr]);

  return <canvas ref={canvasRef} data-no-tap="true" className="max-w-full" />;
};

/** Visual Friendly-Number Block Transfer Canvas (e.g. moving 1 cube from 15 to 79 -> 14 + 80!) */
export const FriendlySnapCanvas: React.FC<{
  a: number;
  b: number;
  shifted: boolean;
}> = ({ a, b, shifted }) => {
  const { tr } = useI18n();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = 420;
    const h = 160;
    const ctx = setupRetinaCanvas(canvas, w, h);
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);

    // Move delta units from A to B (or adjust) so B rounds cleanly to nearest 10
    const nextTen = Math.ceil(b / 10) * 10;
    const needed = nextTen - b;
    const dispA = shifted && a >= needed ? a - needed : a;
    const dispB = shifted && a >= needed ? nextTen : b;

    const drawNumberPile = (x0: number, val: number, accent: string, title: string) => {
      const rods = Math.floor(val / 10);
      const cubes = val % 10;
      ctx.fillStyle = '#0F172A';
      ctx.font = '800 14px Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`${title}: ${val}`, x0, 24);

      for (let r = 0; r < rods; r++) {
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.roundRect(x0 + r * 12, 42, 9, 44, 3);
        ctx.fill();
      }
      const cX = x0 + rods * 12 + 4;
      for (let c = 0; c < cubes; c++) {
        ctx.fillStyle = '#F59E0B';
        ctx.beginPath();
        ctx.roundRect(cX + (c % 2) * 12, 42 + Math.floor(c / 2) * 10, 9, 8, 2);
        ctx.fill();
      }
    };

    drawNumberPile(16, dispA, '#4F46E5', tr('First', 'पहली', 'પહેલી'));
    drawNumberPile(216, dispB, shifted ? '#10B981' : '#0284C7', tr('Second', 'दूसरी', 'બીજી'));

    ctx.fillStyle = shifted ? '#059669' : '#64748B';
    ctx.font = '800 13px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      shifted
        ? tr(`Clean! ${dispA} + ${dispB} = ${a + b}`, `आसान! ${dispA} + ${dispB} = ${a + b}`, `સરળ! ${dispA} + ${dispB} = ${a + b}`)
        : tr(`Only ${needed} cube needed to fill a clean 10-rod!`, `दहाई पूरी करने के लिए बस ${needed} इकाई चाहिए!`, `પૂરો દશક બનવા ફક્ત ${needed} એકમ જોઈએ!`),
      w / 2,
      132
    );
  }, [a, b, shifted, tr]);

  return <canvas ref={canvasRef} data-no-tap="true" className="max-w-full" />;
};

/**
 * Interactive Classroom Chalkboard Game (`BlackboardStepMath`):
 * Teaches real right-to-left arithmetic step-by-step:
 * - Active column glows warm gold (Ones -> Tens -> Hundreds -> ...).
 * - In subtraction, if top < bottom, student taps "Borrow 1 (→ +10)" first and watches cascade borrowing!
 * - Student taps 0–9 digit keys to compute each column rather than guessing 3 MCQ buttons.
 */
export const BlackboardStepMath: React.FC<{
  mode: 'add' | 'sub';
  top: number;
  bottom: number;
  cols: number;
  showHeaders?: boolean;
  onComplete: () => void;
  unit?: string;
}> = ({ mode, top, bottom, cols, showHeaders = true, onComplete, unit = '' }) => {
  const { tr } = useI18n();
  const [stepRight, setStepRight] = useState(0); // 0 = Ones .. cols-1
  const [borrowedForStep, setBorrowedForStep] = useState<Record<number, boolean>>({});
  const [shakeKey, setShakeKey] = useState<number | null>(null);
  const [coachTip, setCoachTip] = useState<string>('');

  useEffect(() => {
    setStepRight(0);
    setBorrowedForStep({});
    setShakeKey(null);
    setCoachTip('');
  }, [mode, top, bottom, cols]);

  const headersAll = ['L', 'TTh', 'Th', 'H', 'T', 'O'];
  const headers = headersAll.slice(headersAll.length - cols);

  const toDigits = (num: number) =>
    String(num)
      .padStart(cols, '0')
      .split('')
      .map((d, i, arr) => {
        const firstNonZero = arr.findIndex((c) => c !== '0');
        const idxZero = firstNonZero === -1 ? arr.length - 1 : firstNonZero;
        return i < idxZero ? null : Number(d);
      });

  const topArr = toDigits(top);
  const botArr = toDigits(bottom);
  const resNum = mode === 'add' ? top + bottom : top - bottom;
  const resArr = String(resNum).padStart(cols, '0').split('').map(Number);

  // Precompute carries & progressive borrow states up to current stepRight + borrowedForStep
  const carries: number[] = Array(cols).fill(0);
  const workTop: number[] = topArr.map((v) => v ?? 0);

  if (mode === 'add') {
    let carry = 0;
    for (let c = cols - 1; c >= 0; c--) {
      carries[c] = carry;
      const sum = (topArr[c] ?? 0) + (botArr[c] ?? 0) + carry;
      carry = Math.floor(sum / 10);
    }
  } else {
    for (let sr = 0; sr < cols; sr++) {
      const c = cols - 1 - sr;
      const needed = workTop[c] < (botArr[c] ?? 0);
      if (needed && (sr < stepRight || (sr === stepRight && borrowedForStep[sr]))) {
        let k = c - 1;
        while (k > 0 && workTop[k] === 0) k--;
        for (let p = k; p < c; p++) {
          workTop[p] -= 1;
          workTop[p + 1] += 10;
        }
      }
    }
  }

  const activeCol = cols - 1 - stepRight;
  const isFinished = stepRight >= cols;
  const needsBorrowNow =
    !isFinished && mode === 'sub' && workTop[activeCol] < (botArr[activeCol] ?? 0) && !borrowedForStep[stepRight];

  const handleBorrowClick = () => {
    setBorrowedForStep((p) => ({ ...p, [stepRight]: true }));
    setCoachTip(
      tr(
        'Great! 1 Ten unpacked into +10 Ones!',
        'बहुत अच्छे! 1 से 10 लेकर जोड़ दिया!',
        'સરસ! બાજુમાંથી 1 દસકો લઈ +10 ઉમેર્યા!'
      )
    );
  };

  const handleDigitPress = (d: number) => {
    if (isFinished || needsBorrowNow) {
      if (needsBorrowNow) {
        setCoachTip(
          tr(
            'Top digit is smaller! Tap "Borrow +10" first!',
            'ऊपर का अंक छोटा है! पहले "उधार (+10)" दबाएँ!',
            'ઉપરનો અંક નાનો છે! પહેલાં "દસકો (+10)" દબાવો!'
          )
        );
      }
      return;
    }

    const expected = resArr[activeCol];
    if (d === expected) {
      setShakeKey(null);
      const nextSr = stepRight + 1;
      setStepRight(nextSr);
      if (nextSr >= cols) {
        setCoachTip(tr('Solved cleanly!', 'बिल्कुल सही हल!', 'બિલકુલ સાચું ઉકેલ્યું!'));
        onComplete();
      } else {
        setCoachTip('');
      }
    } else {
      setShakeKey(d);
      const tVal = mode === 'add' ? (topArr[activeCol] ?? 0) + carries[activeCol] : workTop[activeCol];
      const bVal = botArr[activeCol] ?? 0;
      setCoachTip(
        mode === 'add'
          ? tr(
              `Try adding this column: ${(topArr[activeCol] ?? 0)} + ${bVal}${carries[activeCol] ? ` + ${carries[activeCol]} carry` : ''} = ?`,
              `इस स्तंभ को जोड़ें: ${(topArr[activeCol] ?? 0)} + ${bVal}${carries[activeCol] ? ` + ${carries[activeCol]} हासिल` : ''}`,
              `આ ખાનું ઉમેરો: ${(topArr[activeCol] ?? 0)} + ${bVal}${carries[activeCol] ? ` + ${carries[activeCol]} વદ્દી` : ''}`
            )
          : tr(`Check: ${tVal} − ${bVal} = ?`, `जाँचें: ${tVal} − ${bVal} = ?`, `તપાસો: ${tVal} − ${bVal} = ?`)
      );
    }
  };

  return (
    <div data-no-tap="true" className="flex flex-col items-center gap-3 w-full max-w-md">
      {/* Dark Classroom Chalkboard */}
      <div className="w-full rounded-3xl bg-slate-900 border-4 border-amber-700/70 shadow-lg p-4 sm:p-5 text-white">
        <div
          className="grid gap-1.5 items-center text-center mx-auto w-fit"
          style={{ gridTemplateColumns: `28px repeat(${cols}, minmax(42px, 52px))` }}
        >
          {showHeaders && (
            <>
              <div />
              {headers.map((h, c) => (
                <div
                  key={h}
                  className={`py-1 rounded-lg text-xs font-extrabold ${
                    !isFinished && c === activeCol ? 'bg-amber-400 text-slate-950' : 'text-slate-400'
                  }`}
                >
                  {h}
                </div>
              ))}
            </>
          )}

          {/* Carry / Regroup Top Row */}
          <div className="text-[10px] text-amber-300/80 font-bold">
            {mode === 'add' ? tr('Cry', 'हा.', 'વ.') : tr('Brw', 'उ.', 'દ.')}
          </div>
          {Array.from({ length: cols }, (_, c) => {
            const sr = cols - 1 - c;
            const showAddCarry = mode === 'add' && sr > 0 && stepRight >= sr && carries[c] > 0;
            const showSubAdj = mode === 'sub' && workTop[c] !== (topArr[c] ?? 0);
            return (
              <div key={`ch-${c}`} className="h-7 flex items-center justify-center">
                {(showAddCarry || showSubAdj) && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-xs font-black tabular-nums">
                    {mode === 'add' ? carries[c] : workTop[c]}
                  </span>
                )}
              </div>
            );
          })}

          {/* Top Operand */}
          <div />
          {topArr.map((d, c) => {
            const crossed = mode === 'sub' && workTop[c] !== (d ?? 0);
            return (
              <div
                key={`top-${c}`}
                className={`h-10 flex items-center justify-center text-2xl font-black tabular-nums rounded-lg ${
                  !isFinished && c === activeCol ? 'bg-white/10 ring-1 ring-amber-400/70' : ''
                } ${crossed ? 'line-through text-slate-500 decoration-rose-400 decoration-2' : 'text-white'}`}
              >
                {d ?? ''}
              </div>
            );
          })}

          {/* Bottom Operand */}
          <div className="text-2xl font-black text-amber-300">{mode === 'add' ? '+' : '−'}</div>
          {botArr.map((d, c) => (
            <div
              key={`bot-${c}`}
              className={`h-10 flex items-center justify-center text-2xl font-black tabular-nums rounded-lg ${
                !isFinished && c === activeCol ? 'bg-white/10 ring-1 ring-amber-400/70' : ''
              }`}
            >
              {d ?? ''}
            </div>
          ))}

          <div className="col-span-full h-0.5 bg-amber-300/60 my-1" />

          {/* Student Answer Slots */}
          <div className="text-xs font-bold text-emerald-300">{unit}</div>
          {resArr.map((d, c) => {
            const sr = cols - 1 - c;
            const doneCol = sr < stepRight;
            const active = !isFinished && c === activeCol;
            const hideZero = isFinished && c === 0 && d === 0 && String(resNum).length < cols;
            return (
              <div
                key={`ans-${c}`}
                className={`h-11 flex items-center justify-center rounded-xl text-2xl font-black tabular-nums transition ${
                  doneCol
                    ? 'bg-emerald-500/25 border border-emerald-400 text-emerald-300'
                    : active
                      ? 'bg-amber-400/25 border-2 border-amber-400 text-amber-200 animate-pulse'
                      : 'border border-dashed border-slate-700 text-slate-600'
                }`}
              >
                {doneCol ? (hideZero ? '' : d) : active ? '?' : ''}
              </div>
            );
          })}
        </div>

        {coachTip && (
          <div className="mt-3 text-center text-xs sm:text-sm font-bold text-amber-200">
            {coachTip}
          </div>
        )}
      </div>

      {/* Interactive Borrow Button + 0-9 Chalk Pad */}
      {!isFinished && (
        <div className="flex flex-col items-center gap-2 w-full">
          {needsBorrowNow && (
            <button
              type="button"
              onClick={handleBorrowClick}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-sm font-extrabold shadow-md cursor-pointer animate-bounce"
            >
              <Sparkles size={15} />
              {tr('Borrow 1 Ten (→ +10)', 'उधार लें (+10 जोड़ें)', 'દસકો લો (+10 ઉમેરો)')}
            </button>
          )}
          <div className="grid grid-cols-5 gap-1.5 w-full max-w-xs">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => handleDigitPress(d)}
                className={`py-2 rounded-xl border-2 text-lg font-black cursor-pointer transition ${
                  shakeKey === d
                    ? 'bg-rose-100 border-rose-500 text-rose-800'
                    : 'bg-white border-slate-300 text-slate-800 hover:border-indigo-500 hover:bg-indigo-50'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

/** Visual "Why Alignment Matters!" Proof Canvas: compares Misaligned vs Right-Aligned 267 + 54 */
export const MisalignLessonCanvas: React.FC<{ fixed: boolean }> = ({ fixed }) => {
  const { tr } = useI18n();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = 380;
    const h = 190;
    const ctx = setupRetinaCanvas(canvas, w, h);
    if (!ctx) return;

    ctx.clearRect(0, 0, w, h);
    const colX = [140, 195, 250]; // H, T, O
    const labels = ['H', 'T', 'O'];

    ctx.font = '800 13px Inter, sans-serif';
    ctx.textAlign = 'center';
    labels.forEach((lbl, i) => {
      ctx.fillStyle = '#64748B';
      ctx.fillText(lbl, colX[i], 28);
    });

    // 2 6 7
    ctx.font = '800 28px Inter, sans-serif';
    ctx.fillStyle = '#0F172A';
    ['2', '6', '7'].forEach((d, i) => ctx.fillText(d, colX[i], 68));

    // + 5 4 (if NOT fixed -> shifts left under H & T = 540!! if fixed -> sits cleanly under T & O)
    ctx.fillStyle = fixed ? '#059669' : '#DC2626';
    if (fixed) {
      ctx.fillText('5', colX[1], 106);
      ctx.fillText('4', colX[2], 106);
    } else {
      ctx.fillText('5', colX[0], 106);
      ctx.fillText('4', colX[1], 106);
    }

    ctx.beginPath();
    ctx.moveTo(96, 124);
    ctx.lineTo(286, 124);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.font = '800 26px Inter, sans-serif';
    ctx.fillStyle = fixed ? '#059669' : '#DC2626';
    ctx.fillText(
      fixed ? '3   2   1  ✓' : '8   0   7  ✗',
      195,
      155
    );
    ctx.font = '700 12px Inter, sans-serif';
    ctx.fillText(
      fixed
        ? tr('Aligned Ones under Ones = Correct (321)!', 'इकाई के नीचे इकाई = बिल्कुल सही (321)!', 'એકમ નીચે એકમ = સાચું (321)!')
        : tr('Oops! Putting 54 on the left turned 54 into 540!', 'अरे! बाईं ओर लिखने से 54 बन गया 540!', 'અરે! ડાબે લખવાથી 54 નો 540 થઈ ગયો!'),
      w / 2,
      180
    );
  }, [fixed, tr]);

  return <canvas ref={canvasRef} data-no-tap="true" className="max-w-full" />;
};
