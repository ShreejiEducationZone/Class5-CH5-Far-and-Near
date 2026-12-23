import React from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, ArrowRight, Eye, Lightbulb, Star } from 'lucide-react';

/* Big, clean, projector-friendly building blocks used by every Chapter 2 page. */

export const PdfBadge: React.FC<{ page: number; note?: string }> = ({ note }) => {
  if (!note) return null;
  return (
    <span className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-indigo-200 bg-white/90 px-3.5 py-1 text-xs sm:text-sm font-semibold text-indigo-600 shadow-xs">
      {note}
    </span>
  );
};

export const StepDots: React.FC<{ total: number; current: number }> = ({ total, current }) => (
  <div className="flex items-center gap-2" aria-label={`Step ${current + 1} of ${total}`}>
    {Array.from({ length: total }).map((_, i) => (
      <span
        key={i}
        className={`w-2.5 h-2.5 rounded-full transition-colors ${
          i === current ? 'bg-indigo-600 scale-125' : i < current ? 'bg-indigo-300' : 'bg-slate-300'
        }`}
      />
    ))}
  </div>
);

export const Title: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => (
  <h1
    className={`text-[1.75rem] leading-[1.08] sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight text-slate-900 text-balance ${className}`}
  >
    {children}
  </h1>
);

export const Sub: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => (
  <p className={`text-lg sm:text-2xl leading-snug text-slate-600 font-medium ${className}`}>
    {children}
  </p>
);

export const StageTopBar: React.FC<{
  page: number;
  note: string;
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
  page,
  note,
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
}) => (
  <>
    <div className="w-full flex items-center justify-between gap-2 flex-wrap min-h-[36px]">
      <div className="flex items-center gap-2 sm:gap-3" data-no-tap="true">
        <PdfBadge page={page} note={note} />
      </div>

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
            <span>Clue</span>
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
            <span>{showAnswer ? 'Hide Answer' : 'Answer'}</span>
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
            Answer: {answerText}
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
            aria-label="Previous step"
            className="w-8 h-8 rounded-full border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 flex items-center justify-center cursor-pointer transition"
          >
            <ChevronLeft size={16} />
          </button>
          <StepDots total={totalSteps} current={stage} />
          <button
            type="button"
            onClick={onNext}
            aria-label="Next step"
            className="w-8 h-8 rounded-full border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 flex items-center justify-center cursor-pointer transition"
          >
            <ChevronRight size={16} />
          </button>
        </div>,
        document.body
      )}
  </>
);

/** Retina HTML5 Canvas helper setup (`devicePixelRatio` scaling). */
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
  if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
};

export const Frame: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => (
  <div className={`w-full rounded-3xl border border-slate-200 bg-white shadow-sm ${className}`}>
    {children}
  </div>
);

export const Narrate: React.FC<{
  art?: React.ReactNode;
  speaker?: string;
  children: React.ReactNode;
  tint?: 'blue' | 'amber' | 'emerald' | 'rose' | 'violet';
  caption?: React.ReactNode;
}> = ({ art, speaker, children, tint = 'blue', caption }) => {
  const tints: Record<string, string> = {
    blue: 'from-blue-50 to-white border-blue-200',
    amber: 'from-amber-50 to-white border-amber-200',
    emerald: 'from-emerald-50 to-white border-emerald-200',
    rose: 'from-rose-50 to-white border-rose-200',
    violet: 'from-violet-50 to-white border-violet-200',
  };
  return (
    <div
      className={`w-full max-w-5xl rounded-[2rem] border bg-gradient-to-br ${tints[tint]} p-5 sm:p-9 flex flex-col sm:flex-row items-center gap-5 sm:gap-9 shadow-sm`}
    >
      {art && (
        <div className="text-[5.5rem] sm:text-[8rem] leading-none shrink-0 select-none" aria-hidden="true">
          {art}
        </div>
      )}
      <div className="flex-1 text-center sm:text-left">
        {speaker && (
          <p className="text-base sm:text-xl font-extrabold uppercase tracking-wide text-slate-500 mb-1">
            {speaker}
          </p>
        )}
        <div className="text-xl sm:text-3xl font-semibold text-slate-900 leading-snug">{children}</div>
        {caption && <div className="mt-3 text-base sm:text-lg text-slate-600">{caption}</div>}
      </div>
    </div>
  );
};

type OptionState = 'idle' | 'correct' | 'wrong' | 'dim';

export const OptionCard: React.FC<{
  children: React.ReactNode;
  state?: OptionState;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
}> = ({ children, state = 'idle', onClick, className = '', disabled }) => {
  const styles: Record<OptionState, string> = {
    idle: 'bg-white/95 border-slate-200 text-slate-800 hover:border-slate-400 hover:bg-white hover:shadow-sm',
    correct: 'bg-white border-emerald-500 ring-2 ring-emerald-500/20 text-slate-900',
    wrong: 'bg-rose-50/70 border-rose-400 text-rose-800',
    dim: 'bg-slate-50/70 border-slate-200/70 text-slate-400',
  };
  return (
    <motion.button
      type="button"
      disabled={disabled}
      onClick={onClick}
      animate={state === 'wrong' ? { x: [0, -7, 7, -4, 4, 0] } : { x: 0 }}
      transition={{ duration: 0.3 }}
      className={`rounded-2xl border px-4 py-3.5 sm:px-5 sm:py-4 text-base sm:text-lg font-semibold shadow-xs transition-all cursor-pointer disabled:cursor-default ${styles[state]} ${className}`}
    >
      {children}
    </motion.button>
  );
};

export const NextArrowButton: React.FC<{
  onClick: () => void;
  ariaLabel?: string;
  className?: string;
}> = ({ onClick, ariaLabel = 'Next step', className = '' }) => (
  <motion.button
    type="button"
    onClick={onClick}
    aria-label={ariaLabel}
    whileHover={{ scale: 1.07 }}
    whileTap={{ scale: 0.94 }}
    className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-900 hover:bg-indigo-600 text-white shadow-md transition-colors cursor-pointer ${className}`}
  >
    <ArrowRight size={20} strokeWidth={2.4} />
  </motion.button>
);

export const AnswerLine: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 6 }}
    animate={{ opacity: 1, y: 0 }}
    className="flex items-start gap-3 border-l-[3px] border-emerald-500 pl-3.5 py-1 text-base sm:text-lg font-medium text-slate-700 leading-relaxed"
  >
    <span className="mt-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white text-[11px] font-bold">
      ✓
    </span>
    <span className="text-left">{children}</span>
  </motion.div>
);

/** Tap-to-colour grid used by the "Playing with a Grid" and equivalent-fraction pages. */
export const TapGrid: React.FC<{
  cols: number;
  cells: number;
  shaded: number[];
  color: string;
  onToggle?: (i: number) => void;
  cell?: number;
  className?: string;
}> = ({ cols, cells, shaded, color, onToggle, cell = 52, className = '' }) => (
  <div
    className={`grid gap-2 ${className}`}
    style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, width: `min(100%, ${cols * cell + (cols - 1) * 8}px)` }}
    role="group"
  >
    {Array.from({ length: cells }).map((_, i) => {
      const on = shaded.includes(i);
      return (
        <button
          key={i}
          type="button"
          disabled={!onToggle}
          onClick={onToggle ? () => onToggle(i) : undefined}
          aria-label={`Square ${i + 1}${on ? ', coloured' : ''}`}
          className={`aspect-square rounded-md border-2 transition-all ${
            onToggle ? 'cursor-pointer hover:scale-[1.04]' : 'cursor-default'
          }`}
          style={{
            background: on ? color : '#ffffff',
            borderColor: on ? color : '#cbd5e1',
            boxShadow: on ? `inset 0 0 0 2px rgba(255,255,255,0.35)` : undefined,
          }}
        />
      );
    })}
  </div>
);
