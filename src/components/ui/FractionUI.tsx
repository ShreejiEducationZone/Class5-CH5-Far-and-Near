import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, XCircle } from 'lucide-react';

/* ------------------------------------------------------------------ *
 * Stacked fraction display, e.g. 3/4 with a proper fraction bar
 * ------------------------------------------------------------------ */
type Tone = 'dark' | 'blue' | 'indigo' | 'emerald' | 'rose' | 'amber' | 'white' | 'slate';
type Size = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

const TONE_TEXT: Record<Tone, string> = {
  dark: 'text-gray-900',
  blue: 'text-blue-600',
  indigo: 'text-indigo-600',
  emerald: 'text-emerald-600',
  rose: 'text-rose-600',
  amber: 'text-amber-600',
  white: 'text-white',
  slate: 'text-slate-500',
};

const TONE_BAR: Record<Tone, string> = {
  dark: 'bg-gray-900',
  blue: 'bg-blue-600',
  indigo: 'bg-indigo-600',
  emerald: 'bg-emerald-600',
  rose: 'bg-rose-600',
  amber: 'bg-amber-500',
  white: 'bg-white',
  slate: 'bg-slate-400',
};

const TEXT_SIZE: Record<Size, string> = {
  xs: 'text-[11px]',
  sm: 'text-sm',
  md: 'text-lg',
  lg: 'text-2xl',
  xl: 'text-3xl sm:text-4xl',
};

const BAR_W: Record<Size, string> = {
  xs: 'w-3',
  sm: 'w-4',
  md: 'w-6',
  lg: 'w-8',
  xl: 'w-10 sm:w-12',
};

export const Frac: React.FC<{
  n: React.ReactNode;
  d: React.ReactNode;
  size?: Size;
  tone?: Tone;
  className?: string;
}> = ({ n, d, size = 'md', tone = 'dark', className = '' }) => (
  <span
    className={`inline-flex flex-col items-center justify-center align-middle leading-none font-bold tabular-nums ${TONE_TEXT[tone]} ${TEXT_SIZE[size]} ${className}`}
  >
    <span className="px-0.5">{n}</span>
    <span className={`my-[2px] h-[2px] rounded-full ${TONE_BAR[tone]} ${BAR_W[size]}`} />
    <span className="px-0.5">{d}</span>
  </span>
);

/* ------------------------------------------------------------------ *
 * Circle cut into `den` equal slices (fraction kit / pizza / chikki)
 * ------------------------------------------------------------------ */
const polar = (cx: number, cy: number, r: number, deg: number) => {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
};

export const Pie: React.FC<{
  den: number;
  shaded?: number;
  size?: number;
  fill?: string;
  empty?: string;
  stroke?: string;
  /** Extra slices filled with a different colour, starting at 0 */
  extra?: number;
  extraFill?: string;
  onSliceClick?: (index: number) => void;
  className?: string;
  gap?: number;
}> = ({
  den,
  shaded = 0,
  size = 160,
  fill = '#60a5fa',
  empty = '#ffffff',
  stroke = '#cbd5e1',
  extra = 0,
  extraFill = '#fbbf24',
  onSliceClick,
  className = '',
  gap = 0.6,
}) => {
  const cx = 100;
  const cy = 100;
  const r = 96;
  const step = 360 / den;

  return (
    <svg
      viewBox="0 0 200 200"
      style={{ width: size, height: size }}
      className={`${onSliceClick ? 'cursor-pointer' : ''} ${className}`}
      role="img"
      aria-label={`Circle divided into ${den} equal parts, ${shaded} shaded`}
    >
      <circle cx={cx} cy={cy} r={r} fill={empty} stroke={stroke} strokeWidth="1.5" />
      {Array.from({ length: den }).map((_, i) => {
        const a0 = i * step + gap / 2;
        const a1 = (i + 1) * step - gap / 2;
        const p0 = polar(cx, cy, r, a0);
        const p1 = polar(cx, cy, r, a1);
        const large = a1 - a0 > 180 ? 1 : 0;
        const isShaded = i < shaded;
        const isExtra = i >= shaded && i < shaded + extra;
        return (
          <path
            key={i}
            d={`M ${cx} ${cy} L ${p0.x} ${p0.y} A ${r} ${r} 0 ${large} 1 ${p1.x} ${p1.y} Z`}
            fill={isShaded ? fill : isExtra ? extraFill : 'transparent'}
            stroke={stroke}
            strokeWidth="1.5"
            onClick={onSliceClick ? () => onSliceClick(i) : undefined}
            className="transition-colors duration-150"
          />
        );
      })}
    </svg>
  );
};

/* ------------------------------------------------------------------ *
 * Horizontal bar cut into `den` equal pieces (parathas, chikki, whole)
 * ------------------------------------------------------------------ */
export const Bar: React.FC<{
  den: number;
  shaded?: number;
  extra?: number;
  height?: number;
  fill?: string;
  extraFill?: string;
  onPieceClick?: (index: number) => void;
  className?: string;
  rounded?: boolean;
}> = ({
  den,
  shaded = 0,
  extra = 0,
  height = 56,
  fill = '#60a5fa',
  extraFill = '#fbbf24',
  onPieceClick,
  className = '',
  rounded = true,
}) => (
  <div
    className={`flex w-full overflow-hidden border-2 border-slate-300 bg-white ${
      rounded ? 'rounded-2xl' : ''
    } ${className}`}
    style={{ height }}
    role="group"
    aria-label={`Bar divided into ${den} equal pieces, ${shaded} filled`}
  >
    {Array.from({ length: den }).map((_, i) => {
      const isShaded = i < shaded;
      const isExtra = i >= shaded && i < shaded + extra;
      return (
        <button
          key={i}
          type="button"
          disabled={!onPieceClick}
          onClick={onPieceClick ? () => onPieceClick(i) : undefined}
          aria-label={`Piece ${i + 1}`}
          className={`flex-1 border-r border-slate-300 last:border-r-0 transition-colors duration-150 ${
            onPieceClick ? 'cursor-pointer hover:brightness-95' : 'cursor-default'
          }`}
          style={{ background: isShaded ? fill : isExtra ? extraFill : '#ffffff' }}
        />
      );
    })}
  </div>
);

/* ------------------------------------------------------------------ *
 * Rectangular grid (Playing with a Grid page)
 * ------------------------------------------------------------------ */
export const GridShape: React.FC<{
  rows: number;
  cols: number;
  shaded: number[];
  color: string;
  onCellClick?: (index: number) => void;
  cell?: number;
  className?: string;
}> = ({ rows, cols, shaded, color, onCellClick, cell = 26, className = '' }) => (
  <div
    className={`inline-grid gap-[3px] p-[3px] bg-slate-200 rounded-lg border border-slate-300 ${className}`}
    style={{ gridTemplateColumns: `repeat(${cols}, ${cell}px)` }}
  >
    {Array.from({ length: rows * cols }).map((_, i) => {
      const on = shaded.includes(i);
      return (
        <button
          key={i}
          type="button"
          disabled={!onCellClick}
          onClick={onCellClick ? () => onCellClick(i) : undefined}
          className={`rounded-[2px] border transition-colors ${
            onCellClick ? 'cursor-pointer hover:border-blue-400' : 'cursor-default'
          }`}
          style={{
            height: cell,
            background: on ? color : '#ffffff',
            borderColor: on ? color : '#e2e8f0',
          }}
        />
      );
    })}
  </div>
);

/* ------------------------------------------------------------------ *
 * Answer / feedback line used across the chapter
 * ------------------------------------------------------------------ */
export const Feedback: React.FC<{
  status: 'idle' | 'correct' | 'wrong';
  correctText?: string;
  wrongText?: string;
}> = ({ status, correctText = 'Exactly right!', wrongText = 'Not quite — try again!' }) => {
  if (status === 'idle') return null;
  const ok = status === 'correct';
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      role="status"
      className={`inline-flex items-center gap-2 text-base sm:text-lg font-semibold ${
        ok ? 'text-emerald-600' : 'text-rose-600'
      }`}
    >
      {ok ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
      <span>{ok ? correctText : wrongText}</span>
    </motion.div>
  );
};

/* ------------------------------------------------------------------ *
 * Small labelled pill
 * ------------------------------------------------------------------ */
export const Pill: React.FC<{ children: React.ReactNode; tone?: 'blue' | 'amber' | 'emerald' | 'rose' | 'slate' }> = ({
  children,
  tone = 'blue',
}) => {
  const map = {
    blue: 'bg-blue-50 text-blue-700 border-blue-200',
    amber: 'bg-amber-50 text-amber-800 border-amber-200',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    rose: 'bg-rose-50 text-rose-700 border-rose-200',
    slate: 'bg-white text-slate-600 border-slate-200',
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold ${map[tone]}`}
    >
      {children}
    </span>
  );
};
