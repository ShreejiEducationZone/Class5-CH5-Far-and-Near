import React, { useState } from 'react';
import { motion } from 'motion/react';
import { PdfBadge, StepDots, Title, Sub, AnswerLine } from './Stage';

export interface QuizOption {
  key: string;
  label: React.ReactNode;
  correct?: boolean;
}

/**
 * One question = one full screen. Big prompt, big choices, and a full explanation
 * after the answer, so the teacher can explain each question separately.
 */
export const QuizScreen: React.FC<{
  pdf: number;
  pdfNote?: string;
  step: string;
  total?: number;
  current?: number;
  title: React.ReactNode;
  sub?: React.ReactNode;
  hint?: React.ReactNode;
  visual?: React.ReactNode;
  options: QuizOption[];
  columns?: 2 | 3;
  explain: React.ReactNode;
  onResult: (ok: boolean) => void;
}> = ({ pdf, pdfNote, step, total = 6, current = 3, title, sub, hint, visual, options, columns = 2, explain, onResult }) => {
  const [wrong, setWrong] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const pick = (o: QuizOption) => {
    if (done) return;
    if (o.correct) {
      setDone(true);
      setWrong(null);
      onResult(true);
    } else {
      setWrong(o.key);
      onResult(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col items-center justify-center text-center px-1">
      <div className="flex flex-wrap items-center justify-center gap-3 mb-3">
        <PdfBadge page={pdf} note={pdfNote} />
        <StepDots total={total} current={current} />
        <span className="text-sm font-bold uppercase tracking-widest text-slate-400">{step}</span>
      </div>

      <Title>{title}</Title>
      {sub && <Sub className="mt-2 max-w-3xl">{sub}</Sub>}
      {hint && <div className="mt-2 text-base sm:text-lg font-semibold text-indigo-600">{hint}</div>}

      {visual && <div className="mt-4 sm:mt-6 w-full flex justify-center">{visual}</div>}

      <div
        className={`mt-5 sm:mt-7 w-full max-w-3xl grid gap-3 ${
          columns === 3 ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2'
        }`}
      >
        {options.map((o) => {
          const state = done && o.correct ? 'correct' : wrong === o.key ? 'wrong' : done ? 'dim' : 'idle';
          return (
            <motion.button
              key={o.key}
              type="button"
              disabled={done}
              onClick={() => pick(o)}
              animate={wrong === o.key ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }}
              transition={{ duration: 0.32 }}
              className={`rounded-2xl border-2 px-5 py-4 text-xl sm:text-2xl font-extrabold shadow-sm transition-colors cursor-pointer disabled:cursor-default ${
                state === 'correct'
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                  : state === 'wrong'
                  ? 'bg-rose-50 border-rose-400 text-rose-800'
                  : state === 'dim'
                  ? 'bg-slate-50 border-slate-200 text-slate-400'
                  : 'bg-white border-slate-200 text-slate-900 hover:border-indigo-400 hover:bg-indigo-50/40'
              }`}
            >
              {o.label}
            </motion.button>
          );
        })}
      </div>

      <div className="mt-4 min-h-[54px] flex items-center justify-center">
        {wrong && !done && (
          <p className="text-lg sm:text-xl font-bold text-rose-600">Not yet — look at the picture again and try once more.</p>
        )}
        {done && <AnswerLine>{explain}</AnswerLine>}
      </div>
    </div>
  );
};
