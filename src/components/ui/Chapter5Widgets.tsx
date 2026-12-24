import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import { Check, Delete, X } from 'lucide-react';
import { StageTopBar } from './TravelVisuals';

export interface LText {
  en: string;
  hi: string;
  gu: string;
}

export const FADE_STAGE = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, scale: 0.98 },
  transition: { duration: 0.25, ease: 'easeOut' as const },
};

export function useDigitBoxes(initialActiveBox = 'default', maxDigits = 6) {
  const [boxDigits, setBoxDigits] = useState<Record<string, number[]>>({});
  const [activeBox, setActiveBox] = useState<string>(initialActiveBox);
  const [hoveredBox, setHoveredBox] = useState<string | null>(null);
  const [dragDigit, setDragDigit] = useState<{ val: number; x: number; y: number } | null>(null);

  const boxRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const dragRef = useRef<{
    val: number;
    source: 'tray' | string;
    index?: number;
    startX: number;
    startY: number;
    moved: boolean;
  } | null>(null);
  const suppressTapUntilRef = useRef(0);

  const getNum = (key: string): number => {
    const arr = boxDigits[key];
    if (!arr || arr.length === 0) return Number.NaN;
    return Number(arr.join(''));
  };

  const appendDigit = (boxKey: string, val: number) => {
    setBoxDigits((prev) => {
      const cur = prev[boxKey] ?? [];
      if (cur.length >= maxDigits) return prev;
      return { ...prev, [boxKey]: [...cur, val] };
    });
  };

  const removeDigit = (boxKey: string, idx: number) => {
    suppressTapUntilRef.current = Date.now() + 260;
    setBoxDigits((prev) => {
      const cur = prev[boxKey] ?? [];
      return { ...prev, [boxKey]: cur.filter((_, i) => i !== idx) };
    });
  };

  const clearBoxes = (keys: string[]) => {
    suppressTapUntilRef.current = Date.now() + 260;
    setBoxDigits((prev) => {
      const next = { ...prev };
      keys.forEach((k) => {
        next[k] = [];
      });
      return next;
    });
  };

  const startDigitDrag = (val: number, source: 'tray' | string, e: React.PointerEvent, index?: number) => {
    e.stopPropagation();
    e.preventDefault();
    suppressTapUntilRef.current = Date.now() + 300;
    dragRef.current = {
      val,
      source,
      index,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
    };
  };

  useEffect(() => {
    const findHitKey = (clientX: number, clientY: number): string | null => {
      for (const [k, el] of Object.entries(boxRefs.current)) {
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (clientX >= r.left - 20 && clientX <= r.right + 20 && clientY >= r.top - 20 && clientY <= r.bottom + 20) {
          return k;
        }
      }
      return null;
    };

    const onMove = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d) return;
      if (!d.moved && Math.hypot(e.clientX - d.startX, e.clientY - d.startY) > 5) {
        d.moved = true;
      }
      if (d.moved) {
        setDragDigit({ val: d.val, x: e.clientX, y: e.clientY });
        setHoveredBox(findHitKey(e.clientX, e.clientY));
      }
    };

    const onUp = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d) return;
      dragRef.current = null;
      setDragDigit(null);
      setHoveredBox(null);
      suppressTapUntilRef.current = Date.now() + 260;

      if (!d.moved) {
        if (d.source === 'tray') {
          appendDigit(activeBox, d.val);
        } else if (d.index !== undefined) {
          removeDigit(d.source, d.index);
        }
        return;
      }

      const droppedKey = findHitKey(e.clientX, e.clientY);
      if (droppedKey) {
        setActiveBox(droppedKey);
        appendDigit(droppedKey, d.val);
      }
      if (d.source !== 'tray' && d.index !== undefined && droppedKey !== d.source) {
        removeDigit(d.source, d.index);
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [activeBox, maxDigits]);

  return {
    boxDigits,
    setBoxDigits,
    activeBox,
    setActiveBox,
    hoveredBox,
    dragDigit,
    boxRefs,
    dragRef,
    suppressTapUntilRef,
    getNum,
    appendDigit,
    removeDigit,
    clearBoxes,
    startDigitDrag,
  };
}

export const MultiDigitBox: React.FC<{
  boxKey: string;
  digits: number[];
  isActive: boolean;
  isDropTarget?: boolean;
  onActivate: () => void;
  registerRef: (el: HTMLDivElement | null) => void;
  startDigitDrag: (val: number, source: string, e: React.PointerEvent, idx: number) => void;
  isCorrect: boolean;
  isChecked: boolean;
  placeholder?: string;
  suffix?: string;
}> = ({
  boxKey,
  digits,
  isActive,
  isDropTarget = false,
  onActivate,
  registerRef,
  startDigitDrag,
  isCorrect,
  isChecked,
  placeholder = '?',
  suffix,
}) => (
  <div className="inline-flex items-center gap-2" data-no-tap="true">
    <div
      ref={registerRef}
      onClick={(e) => {
        e.stopPropagation();
        onActivate();
      }}
      className={`min-w-[114px] min-h-[52px] px-3 py-1.5 rounded-2xl border-2 flex items-center justify-center gap-1.5 cursor-pointer transition-colors shadow-xs select-none ${
        isDropTarget
          ? 'bg-blue-100 border-blue-600 ring-4 ring-blue-200/80'
          : isChecked
            ? isCorrect
              ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
              : 'bg-rose-50 border-rose-400 text-rose-800'
            : isActive
              ? 'bg-indigo-50/90 border-indigo-500 ring-3 ring-indigo-100'
              : 'bg-white border-slate-300 hover:border-indigo-400'
      }`}
    >
      {digits.length === 0 ? (
        <span className="text-slate-400 font-bold text-xl tracking-wide tabular-nums">{placeholder}</span>
      ) : (
        digits.map((d, idx) => (
          <motion.span
            key={`${boxKey}-${idx}-${d}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onPointerDown={(e) => startDigitDrag(d, boxKey, e, idx)}
            style={{ touchAction: 'none' }}
            className="w-8 h-9 rounded-xl bg-white border border-slate-200 shadow-xs flex items-center justify-center text-xl font-bold text-slate-900 cursor-grab active:cursor-grabbing select-none tabular-nums"
          >
            {d}
          </motion.span>
        ))
      )}
      {isChecked && digits.length > 0 && (
        isCorrect ? <Check size={18} className="ml-1 text-emerald-600 shrink-0" /> : <X size={18} className="ml-1 text-rose-600 shrink-0" />
      )}
    </div>
    {suffix && <span className="text-lg sm:text-xl font-bold text-slate-700">{suffix}</span>}
  </div>
);

export const DigitTray: React.FC<{
  onStartDrag: (val: number, source: 'tray', e: React.PointerEvent) => void;
}> = ({ onStartDrag }) => (
  <div className="flex flex-wrap justify-center gap-2 select-none" data-no-tap="true">
    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
      <button
        key={d}
        type="button"
        onPointerDown={(e) => onStartDrag(d, 'tray', e)}
        style={{ touchAction: 'none' }}
        className="w-11 h-11 rounded-xl bg-white border-2 border-indigo-200 hover:border-indigo-500 hover:bg-indigo-50 text-lg font-bold text-indigo-950 cursor-grab active:cursor-grabbing shadow-xs transition-colors select-none tabular-nums"
      >
        {d}
      </button>
    ))}
  </div>
);

export const DragGhost: React.FC<{ dragDigit: { val: number; x: number; y: number } | null }> = ({ dragDigit }) => {
  if (!dragDigit || typeof document === 'undefined') return null;
  return createPortal(
    <div
      style={{
        position: 'fixed',
        left: dragDigit.x,
        top: dragDigit.y,
        transform: 'translate(-50%, -50%)',
        pointerEvents: 'none',
        zIndex: 9999,
      }}
      className="w-12 h-12 rounded-2xl bg-blue-600 text-white text-2xl font-bold shadow-xl flex items-center justify-center tabular-nums"
    >
      {dragDigit.val}
    </div>,
    document.body
  );
};

export const CartoonCalculator: React.FC<{ title?: string }> = ({ title = 'Helper Calc' }) => {
  const [display, setDisplay] = useState('0');
  const [firstVal, setFirstVal] = useState<number | null>(null);
  const [pendingOp, setPendingOp] = useState<'+' | '−' | '×' | '÷' | null>(null);
  const [freshInput, setFreshInput] = useState(true);

  const compute = (a: number, b: number, op: '+' | '−' | '×' | '÷'): number => {
    if (op === '+') return a + b;
    if (op === '−') return a - b;
    if (op === '×') return a * b;
    return b === 0 ? 0 : Math.round((a / b) * 100) / 100;
  };

  const pressDigit = (d: string) => {
    if (freshInput || display === '0') {
      setDisplay(d);
      setFreshInput(false);
    } else if (display.length < 8) {
      setDisplay(display + d);
    }
  };

  const pressOp = (op: '+' | '−' | '×' | '÷') => {
    const cur = Number(display) || 0;
    if (firstVal !== null && pendingOp && !freshInput) {
      const res = compute(firstVal, cur, pendingOp);
      setFirstVal(res);
      setDisplay(String(res));
    } else {
      setFirstVal(cur);
    }
    setPendingOp(op);
    setFreshInput(true);
  };

  const pressEquals = () => {
    if (firstVal === null || !pendingOp) return;
    const cur = Number(display) || 0;
    const res = compute(firstVal, cur, pendingOp);
    setDisplay(String(res));
    setFirstVal(null);
    setPendingOp(null);
    setFreshInput(true);
  };

  const clear = () => {
    setDisplay('0');
    setFirstVal(null);
    setPendingOp(null);
    setFreshInput(true);
  };

  return (
    <div data-no-tap="true" className="w-[244px] rounded-[24px] bg-[#FFE885] border-[3px] border-amber-500 shadow-lg p-3 select-none">
      <div className="flex items-center justify-between mb-1.5 px-1">
        <span className="text-xs font-semibold text-amber-900">{title}</span>
        <button
          type="button"
          onClick={clear}
          className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[11px] font-bold cursor-pointer"
        >
          AC
        </button>
      </div>
      <div className="w-full px-3 py-1.5 rounded-xl bg-[#E8F8E5] border-2 border-amber-700/70 text-right font-mono text-2xl font-black text-slate-900 tabular-nums mb-2.5 overflow-hidden">
        {display}
      </div>
      <div className="grid grid-cols-4 gap-1.5 font-black text-base">
        {['7', '8', '9'].map((d) => (
          <button key={d} type="button" onClick={() => pressDigit(d)} className="h-9 rounded-xl bg-white border-2 border-amber-400 border-b-4 text-slate-800 cursor-pointer">
            {d}
          </button>
        ))}
        <button type="button" onClick={() => pressOp('+')} className={`h-9 rounded-xl border-2 border-b-4 text-white cursor-pointer ${pendingOp === '+' ? 'bg-amber-600 border-amber-800' : 'bg-sky-500 border-sky-700'}`}>+</button>

        {['4', '5', '6'].map((d) => (
          <button key={d} type="button" onClick={() => pressDigit(d)} className="h-9 rounded-xl bg-white border-2 border-amber-400 border-b-4 text-slate-800 cursor-pointer">
            {d}
          </button>
        ))}
        <button type="button" onClick={() => pressOp('−')} className={`h-9 rounded-xl border-2 border-b-4 text-white cursor-pointer ${pendingOp === '−' ? 'bg-amber-600 border-amber-800' : 'bg-rose-500 border-rose-700'}`}>−</button>

        {['1', '2', '3'].map((d) => (
          <button key={d} type="button" onClick={() => pressDigit(d)} className="h-9 rounded-xl bg-white border-2 border-amber-400 border-b-4 text-slate-800 cursor-pointer">
            {d}
          </button>
        ))}
        <button type="button" onClick={() => pressOp('×')} className={`h-9 rounded-xl border-2 border-b-4 text-white cursor-pointer ${pendingOp === '×' ? 'bg-amber-600 border-amber-800' : 'bg-violet-500 border-violet-700'}`}>×</button>

        <button type="button" onClick={() => pressDigit('0')} className="h-9 rounded-xl bg-white border-2 border-amber-400 border-b-4 text-slate-800 cursor-pointer">0</button>
        <button type="button" onClick={() => setDisplay((d) => (d.length > 1 ? d.slice(0, -1) : '0'))} aria-label="Backspace" className="h-9 rounded-xl bg-orange-200 border-2 border-orange-400 border-b-4 text-orange-950 flex items-center justify-center cursor-pointer">
          <Delete size={14} />
        </button>
        <button type="button" onClick={() => pressOp('÷')} className={`h-9 rounded-xl border-2 border-b-4 text-white cursor-pointer ${pendingOp === '÷' ? 'bg-amber-600 border-amber-800' : 'bg-teal-500 border-teal-700'}`}>÷</button>
        <button type="button" onClick={pressEquals} className="h-9 rounded-xl bg-emerald-500 border-2 border-emerald-700 border-b-4 text-white cursor-pointer">=</button>
      </div>
    </div>
  );
};

export const HeroStageLayout: React.FC<{
  imageSrc: string;
  imageAlt: string;
  badgeIcon: React.ReactNode;
  badgeText: string;
  badgeClass?: string;
  heroTitle: string;
  heroSubText: string;
  totalSteps: number;
  stage: number;
  onBack: () => void;
  onNext: () => void;
}> = ({
  imageSrc,
  imageAlt,
  badgeIcon,
  badgeText,
  badgeClass = 'bg-sky-100/95 text-sky-950',
  heroTitle,
  heroSubText,
  totalSteps,
  stage,
  onBack,
  onNext,
}) => {
  const [typedChars, setTypedChars] = useState(0);
  const [showSub, setShowSub] = useState(false);

  useEffect(() => {
    setTypedChars(0);
    setShowSub(false);
    const interval = window.setInterval(() => {
      setTypedChars((c) => {
        if (c >= heroTitle.length) {
          window.clearInterval(interval);
          setShowSub(true);
          return c;
        }
        return c + 1;
      });
    }, 32);
    return () => window.clearInterval(interval);
  }, [heroTitle]);

  const resolvedImageSrc = imageSrc.startsWith('/')
    ? `${import.meta.env.BASE_URL}${imageSrc.slice(1)}`
    : imageSrc;

  return (
    <div className="w-full h-full relative flex flex-col justify-between overflow-hidden">
      <div className="relative z-20 px-5 sm:px-10 lg:px-14 pt-4">
        <StageTopBar
          totalSteps={totalSteps}
          stage={stage}
          onBack={onBack}
          onNext={onNext}
          showClue={false}
          setShowClue={() => {}}
          showAnswer={false}
          setShowAnswer={() => {}}
          clueText=""
          answerText=""
          hideHelpers
        />
      </div>
      <div className="absolute inset-0 z-10 flex flex-col justify-between overflow-hidden">
        <img src={resolvedImageSrc} alt={imageAlt} className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/80 to-transparent" />
        <div className="relative z-10 flex-1 flex flex-col justify-center px-7 sm:px-14 lg:px-20 max-w-3xl gap-5 pt-10">
          <span className={`self-start inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-extrabold ${badgeClass}`}>
            {badgeIcon} {badgeText}
          </span>
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold text-slate-900 leading-[1.15] tracking-tight">
            {heroTitle.slice(0, typedChars)}
            <span className="inline-block w-1 h-9 sm:h-12 bg-indigo-600 ml-1 align-middle" />
          </h1>
          {showSub && (
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-lg sm:text-2xl font-bold text-slate-800 leading-snug"
            >
              {heroSubText}
            </motion.p>
          )}
        </div>
      </div>
    </div>
  );
};
