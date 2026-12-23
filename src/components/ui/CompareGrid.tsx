import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Check } from 'lucide-react';
import { Frac } from './FractionUI';

export interface ComparePair {
  a: number;
  b: number;
  d: number;
  /** true when the left fraction is greater */
  leftGreater: boolean;
}

export const CompareGrid: React.FC<{
  pairs: ComparePair[];
  onAllDone?: () => void;
  reveal?: boolean;
}> = ({ pairs, onAllDone, reveal = false }) => {
  const [answers, setAnswers] = useState<Record<number, '<' | '>'>>({});

  useEffect(() => {
    if (Object.keys(answers).length === pairs.length) onAllDone?.();
  }, [answers, pairs.length, onAllDone]);

  return (
    <div className="w-full max-w-2xl grid sm:grid-cols-2 gap-3">
      {pairs.map((p, i) => {
        const chosen = answers[i];
        const sign = p.leftGreater ? '>' : '<';
        const isRight = chosen === sign;
        const show = reveal && !chosen;
        return (
          <div
            key={i}
            className={`rounded-2xl border bg-white px-3 py-3 flex items-center justify-between gap-2 transition-colors ${
              chosen
                ? isRight
                  ? 'border-emerald-300 bg-emerald-50/50'
                  : 'border-rose-300 bg-rose-50/40'
                : 'border-gray-200'
            }`}
          >
            <Frac n={p.a} d={p.d} size="sm" tone="dark" />

            <div className="flex items-center gap-1">
              {(['<', '>'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setAnswers((prev) => ({ ...prev, [i]: s }))}
                  className={`w-8 h-8 rounded-lg border text-sm font-bold transition-colors cursor-pointer ${
                    chosen === s
                      ? isRight
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'bg-rose-500 border-rose-500 text-white'
                      : 'bg-white border-gray-200 text-gray-600 hover:border-blue-300'
                  }`}
                  aria-label={`${s} sign`}
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <Frac n={p.b} d={p.d} size="sm" tone="dark" />
              <span className="w-4">
                {chosen && isRight && (
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}>
                    <Check size={15} className="text-emerald-600" />
                  </motion.span>
                )}
                {show && <Check size={15} className="text-gray-300" />}
              </span>
            </div>

            {show && (
              <span className="sr-only">
                Correct sign is {sign}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
};
