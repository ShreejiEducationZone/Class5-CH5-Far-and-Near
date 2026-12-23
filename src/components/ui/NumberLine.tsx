import React from 'react';
import { motion } from 'motion/react';

export interface LineMarker {
  at: number; // numerator position over `den`
  label?: string;
  color?: string;
  ring?: boolean;
}

/**
 * A big, clear fraction number line: 0, 1/d, 2/d ... up to `max`.
 * Whole numbers are labelled below, fraction jumps above.
 */
export const NumberLine: React.FC<{
  den: number;
  max: number;
  markers?: LineMarker[];
  onPick?: (num: number) => void;
  className?: string;
}> = ({ den, max, markers = [], onPick, className = '' }) => {
  const pct = (n: number) => (n / max) * 100;

  return (
    <div className={`w-full ${className}`}>
      <div className="relative h-[104px] sm:h-[124px] mx-6 sm:mx-10">
        {/* markers above the line */}
        {markers.map((m, i) => (
          <motion.div
            key={`${m.at}-${i}`}
            initial={{ opacity: 0, y: 8, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: i * 0.06 }}
            className="absolute -top-1 -translate-x-1/2 z-10"
            style={{ left: `${pct(m.at)}%` }}
          >
            <div
              className="px-2.5 py-1 rounded-lg text-sm sm:text-base font-extrabold text-white shadow whitespace-nowrap"
              style={{ background: m.color ?? '#4f46e5' }}
            >
              {m.label ?? `${m.at}/${den}`}
            </div>
            <div className="mx-auto w-[3px] h-4 sm:h-5" style={{ background: m.color ?? '#4f46e5' }} />
          </motion.div>
        ))}

        <div className="absolute left-0 right-0 top-[60px] sm:top-[72px] h-[4px] rounded-full bg-slate-300" />

        {Array.from({ length: max + 1 }).map((_, n) => {
          const isWhole = n % den === 0;
          return (
            <div
              key={n}
              className="absolute top-[52px] sm:top-[64px] -translate-x-1/2 flex flex-col items-center"
              style={{ left: `${pct(n)}%` }}
            >
              {onPick ? (
                <button
                  type="button"
                  onClick={() => onPick(n)}
                  aria-label={`Position ${n} of ${den}`}
                  className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full border-2 bg-white cursor-pointer transition-colors ${
                    isWhole ? 'border-slate-600 hover:bg-slate-100' : 'border-slate-400 hover:bg-indigo-100'
                  }`}
                />
              ) : (
                <span
                  className={`block rounded-full border-2 bg-white ${
                    isWhole ? 'w-4 h-4 sm:w-5 sm:h-5 border-slate-600' : 'w-2.5 h-2.5 border-slate-400'
                  }`}
                />
              )}
              {isWhole && (
                <span className="mt-1 text-lg sm:text-2xl font-extrabold text-slate-800 tabular-nums">
                  {n / den}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
