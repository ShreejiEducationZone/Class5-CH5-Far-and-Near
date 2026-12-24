import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Check, X } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { pick, useI18n } from '../../i18n/useI18n';
import { LText } from '../ui/Chapter5Widgets';
import {
  BottomActionDock,
  LessonStage,
  LessonTopBar,
  OpenIntroCanvas,
  QuestionHeader,
  StepDots,
} from '../ui/LessonStage';

// Slide 1: Intro (World of Small Things · Book pp. 61–62)
// Slide 2: Let Us Measure (Measure the lines in the nested geometric design in cm and mm — Book p. 61)
// Slide 3: Relationships between Different Units (10 mm = 1 cm, 100 cm = 1 m, 1,000 m = 1 km — Book p. 61)
// Slide 4: Let Us Draw (Draw lines in cm and mm using wooden HB pencil — Book p. 62)
// Slide 5: Let Us Do (Soaked whole moong wrapped in moist cloth, measure sprout on paper Day 1–4 in mm — Book p. 62)
const TOTAL_SLIDES = 5;

interface DesignLineTask {
  id: string;
  label: LText;
  cm: number;
  mm: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  boxX: number;
  boxY: number;
  boxRot?: number;
}

const DESIGN_LINES: DesignLineTask[] = [
  {
    id: 'outerTop',
    label: { en: 'Outer Top Line', hi: 'ऊपरी बाहरी रेखा', gu: 'ઉપરની બહારની રેખા' },
    cm: 4,
    mm: 8,
    x1: 30,
    y1: 24,
    x2: 248,
    y2: 24,
    boxX: 139,
    boxY: 12,
  },
  {
    id: 'diamondTL',
    label: { en: 'Diamond Slant Line', hi: 'भीतरी तिरछी रेखा', gu: 'અંદરની ત્રાંસી રેખા' },
    cm: 3,
    mm: 2,
    x1: 30,
    y1: 122,
    x2: 134,
    y2: 24,
    boxX: 70,
    boxY: 60,
    boxRot: -43,
  },
  {
    id: 'innerSqTop',
    label: { en: 'Inner Square Line', hi: 'भीतरी वर्ग की रेखा', gu: 'અંદરના ચોરસની રેખા' },
    cm: 2,
    mm: 6,
    x1: 78,
    y1: 76,
    x2: 192,
    y2: 76,
    boxX: 135,
    boxY: 63,
  },
  {
    id: 'tiltedInner',
    label: { en: 'Smallest Tilted Line', hi: 'सबसे छोटी तिरछी रेखा', gu: 'સૌથી નાની ત્રાંસી રેખા' },
    cm: 2,
    mm: 1,
    x1: 78,
    y1: 120,
    x2: 134,
    y2: 76,
    boxX: 118,
    boxY: 112,
    boxRot: -38,
  },
  {
    id: 'outerBottom',
    label: { en: 'Outer Bottom Line', hi: 'निचली बाहरी रेखा', gu: 'નીચેની બહારની રેખા' },
    cm: 4,
    mm: 3,
    x1: 30,
    y1: 222,
    x2: 224,
    y2: 204,
    boxX: 132,
    boxY: 232,
    boxRot: -5,
  },
];

const DRAW_TASKS = [
  { id: 'd1', prompt: '5 cm 5 mm', targetMm: 55 },
  { id: 'd2', prompt: '3 cm 6 mm', targetMm: 36 },
  { id: 'd3', prompt: '8 cm 3 mm', targetMm: 83 },
  { id: 'd4', prompt: '36 mm', targetMm: 36 },
  { id: 'd5', prompt: '67 mm', targetMm: 67 },
];

const SPROUT_DAYS = [
  { day: 1, mm: 4 },
  { day: 2, mm: 11 },
  { day: 3, mm: 19 },
  { day: 4, mm: 27 },
];

/* -------------------------------------------------------------------------- */
/*  Slide 2: NCERT Book p. 61 Nested Design + Aligned Millimetre Ruler        */
/* -------------------------------------------------------------------------- */
const DesignLineMeasureScene: React.FC<{
  activeIdx: number;
  picks: Record<string, string>;
  onSelectLine: (idx: number) => void;
}> = ({ activeIdx, picks, onSelectLine }) => {
  const activeTask = DESIGN_LINES[activeIdx];
  const totalMm = activeTask.cm * 10 + activeTask.mm;

  const rStartX = 32;
  const pxPerMm = 7.4; // 60 mm = 444px -> fits inside 500px right ruler panel cleanly
  const rEndX = rStartX + totalMm * pxPerMm;

  return (
    <div className="w-full max-w-[1060px] grid grid-cols-12 gap-8 items-center">
      {/* Left: Exact NCERT Nested Polygon Design from Book p. 61 */}
      <div className="col-span-5 flex items-center justify-center">
        <svg viewBox="0 0 286 254" className="w-full max-w-[330px] h-auto select-none">
          {/* Outer Quadrilateral Frame */}
          <polygon
            points="30,24 248,24 224,204 30,222"
            fill="#FFFFFF"
            stroke="#1E293B"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Inner Rotated Diamond */}
          <polygon
            points="134,24 236,120 134,213 30,122"
            fill="#F8FAFC"
            stroke="#334155"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Inner Upright Square */}
          <polygon
            points="78,76 192,76 192,168 78,168"
            fill="#FFFFFF"
            stroke="#334155"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Innermost Tilted Quadrilateral */}
          <polygon
            points="134,76 192,126 122,168 78,120"
            fill="#F1F5F9"
            stroke="#475569"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />

          {/* Interactive Highlighted Lines & Measurement Tags */}
          {DESIGN_LINES.map((line, idx) => {
            const isActive = idx === activeIdx;
            const expected = `${line.cm} cm ${line.mm} mm`;
            const isSolved = picks[line.id] === expected;
            const rot = line.boxRot ?? 0;
            return (
              <g key={line.id} onClick={() => onSelectLine(idx)} className="cursor-pointer">
                {/* Invisible Wider Hit Target */}
                <line x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2} stroke="transparent" strokeWidth="16" />
                {/* Colored Active/Solved Segment */}
                <line
                  x1={line.x1}
                  y1={line.y1}
                  x2={line.x2}
                  y2={line.y2}
                  stroke={isActive ? '#2563EB' : isSolved ? '#059669' : '#64748B'}
                  strokeWidth={isActive ? 5.5 : isSolved ? 3.5 : 2}
                  strokeLinecap="round"
                />
                {isActive && (
                  <>
                    <circle cx={line.x1} cy={line.y1} r="4.5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.5" />
                    <circle cx={line.x2} cy={line.y2} r="4.5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.5" />
                  </>
                )}

                {/* Book-style Measurement Box */}
                <g transform={`translate(${line.boxX}, ${line.boxY}) rotate(${rot})`}>
                  <rect
                    x="-28"
                    y="-10"
                    width="56"
                    height="20"
                    rx="4"
                    fill={isSolved ? '#ECFDF5' : isActive ? '#EFF6FF' : '#FFFFFF'}
                    stroke={isActive ? '#2563EB' : isSolved ? '#059669' : '#64748B'}
                    strokeWidth={isActive ? 2 : 1.3}
                  />
                  <text
                    x="0"
                    y="4"
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight="800"
                    fill={isSolved ? '#047857' : isActive ? '#1D4ED8' : '#64748B'}
                    style={{ fontVariantNumeric: 'tabular-nums' }}
                  >
                    {isSolved ? `${line.cm}cm ${line.mm}mm` : `? (${idx + 1})`}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Right: Highlighted Line Laid Straight on a 0–6 cm Millimetre Ruler */}
      <div className="col-span-7 flex flex-col gap-3">
        <svg viewBox="0 0 510 155" className="w-full h-auto select-none">
          <defs>
            <linearGradient id="designRuler" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FEF9C3" />
              <stop offset="100%" stopColor="#FDE047" />
            </linearGradient>
          </defs>

          <text x={rStartX} y="20" fontSize="14" fontWeight="800" fill="#1E293B">
            Selected Line #{activeIdx + 1} placed along ruler from 0 cm:
          </text>

          {/* Highlighted Design Line Segment */}
          <line x1={rStartX} y1="44" x2={rEndX} y2="44" stroke="#2563EB" strokeWidth="7" strokeLinecap="round" />
          <circle cx={rStartX} cy="44" r="5" fill="#1D4ED8" />
          <circle cx={rEndX} cy="44" r="5" fill="#059669" />

          {/* Vertical Drop Guides */}
          <line x1={rStartX} y1="48" x2={rStartX} y2="66" stroke="#1D4ED8" strokeWidth="2" strokeDasharray="3 3" />
          <line x1={rEndX} y1="48" x2={rEndX} y2="66" stroke="#059669" strokeWidth="2.5" strokeDasharray="3 3" />

          {/* 0–6 cm Ruler Body */}
          <rect x="16" y="66" width="476" height="72" rx="10" fill="url(#designRuler)" stroke="#CA8A04" strokeWidth="2.5" />
          {Array.from({ length: 61 }).map((_, mm) => {
            const x = rStartX + mm * pxPerMm;
            const isCm = mm % 10 === 0;
            const isHalf = mm % 5 === 0 && !isCm;
            const tickH = isCm ? 32 : isHalf ? 22 : 13;
            return (
              <g key={mm}>
                <line
                  x1={x}
                  y1="66"
                  x2={x}
                  y2={66 + tickH}
                  stroke={isCm ? '#0F172A' : '#475569'}
                  strokeWidth={isCm ? 2.3 : isHalf ? 1.5 : 1}
                />
                {isCm && (
                  <text
                    x={x}
                    y="121"
                    textAnchor="middle"
                    fontSize="16"
                    fontWeight="800"
                    fill="#0F172A"
                    style={{ fontVariantNumeric: 'tabular-nums' }}
                  >
                    {mm / 10}
                  </text>
                )}
              </g>
            );
          })}
          <text x="484" y="121" textAnchor="end" fontSize="13" fontWeight="800" fill="#854D0E">cm</text>
        </svg>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  Slide 3: Relationships Between Units (10 mm = 1 cm, 100 cm = 1 m, 1 km)   */
/* -------------------------------------------------------------------------- */
const UnitLadderVisual: React.FC<{ step: number }> = ({ step }) => {
  return (
    <svg viewBox="0 0 920 205" className="w-full h-auto select-none">
      {step === 0 && (
        <g>
          <rect x="30" y="74" width="270" height="62" rx="10" fill="#FEF08A" stroke="#CA8A04" strokeWidth="2.5" />
          {[0, 1, 2, 3].map((cm) => {
            const rx = 50 + cm * 76;
            return (
              <g key={cm}>
                <line x1={rx} y1="74" x2={rx} y2="108" stroke="#0F172A" strokeWidth="2.5" />
                <text x={rx} y="126" textAnchor="middle" fontSize="15" fontWeight="700" fill="#0F172A" style={{ fontVariantNumeric: 'tabular-nums' }}>
                  {cm}
                </text>
              </g>
            );
          })}
          <rect x="44" y="66" width="88" height="76" rx="12" fill="none" stroke="#2563EB" strokeWidth="3" />
          <path d="M 132 66 L 390 36 L 390 166 L 132 142 Z" fill="#DBEAFE" opacity="0.55" />

          <rect x="390" y="36" width="500" height="130" rx="16" fill="#FEF9C3" stroke="#2563EB" strokeWidth="3" />
          {Array.from({ length: 10 }).map((_, i) => {
            const bx = 410 + i * 46;
            return (
              <g key={i}>
                <rect x={bx + 2} y="56" width="42" height="52" rx="8" fill={i % 2 === 0 ? '#FDE047' : '#FEF08A'} stroke="#CA8A04" strokeWidth="1.5" />
                <text x={bx + 23} y="87" textAnchor="middle" fontSize="14" fontWeight="800" fill="#713F12" style={{ fontVariantNumeric: 'tabular-nums' }}>
                  1 mm
                </text>
                <line x1={bx} y1="36" x2={bx} y2="52" stroke="#0F172A" strokeWidth="2" />
              </g>
            );
          })}
          <line x1="870" y1="36" x2="870" y2="52" stroke="#0F172A" strokeWidth="2" />
          <text x="410" y="138" textAnchor="middle" fontSize="15" fontWeight="800" fill="#1E293B">0</text>
          <text x="640" y="142" textAnchor="middle" fontSize="18" fontWeight="800" fill="#1D4ED8" style={{ fontVariantNumeric: 'tabular-nums' }}>
            10 mm = 1 cm
          </text>
          <text x="870" y="138" textAnchor="middle" fontSize="15" fontWeight="800" fill="#1E293B">1 cm</text>
        </g>
      )}

      {step === 1 && (
        <g>
          <text x="460" y="42" textAnchor="middle" fontSize="22" fontWeight="800" fill="#0369A1" style={{ fontVariantNumeric: 'tabular-nums' }}>
            100 cm = 1 Metre (1 m)
          </text>

          <rect x="40" y="68" width="840" height="72" rx="14" fill="#E0F2FE" stroke="#0284C7" strokeWidth="3" />
          {Array.from({ length: 10 }).map((_, i) => {
            const sx = 50 + i * 82;
            return (
              <g key={i}>
                <rect x={sx + 2} y="76" width="78" height="56" rx="8" fill={i % 2 === 0 ? '#0284C7' : '#38BDF8'} />
                <text x={sx + 41} y="110" textAnchor="middle" fontSize="16" fontWeight="800" fill="#FFFFFF" style={{ fontVariantNumeric: 'tabular-nums' }}>
                  10 cm
                </text>
              </g>
            );
          })}

          <text x="52" y="172" textAnchor="start" fontSize="15" fontWeight="700" fill="#0F172A" style={{ fontVariantNumeric: 'tabular-nums' }}>0 cm</text>
          <text x="460" y="172" textAnchor="middle" fontSize="15" fontWeight="700" fill="#0369A1" style={{ fontVariantNumeric: 'tabular-nums' }}>50 cm</text>
          <text x="868" y="172" textAnchor="end" fontSize="15" fontWeight="700" fill="#0F172A" style={{ fontVariantNumeric: 'tabular-nums' }}>100 cm (1 m)</text>
        </g>
      )}

      {step === 2 && (
        <g>
          <text x="460" y="40" textAnchor="middle" fontSize="22" fontWeight="800" fill="#047857" style={{ fontVariantNumeric: 'tabular-nums' }}>
            1,000 m = 1 Kilometre (1 km)
          </text>

          <rect x="34" y="88" width="852" height="44" rx="22" fill="#334155" />
          <line x1="64" y1="110" x2="856" y2="110" stroke="#F8FAFC" strokeWidth="3" strokeDasharray="16 12" strokeLinecap="round" />

          {Array.from({ length: 11 }).map((_, idx) => {
            const mx = 64 + idx * 79.2;
            const isMajor = idx === 0 || idx === 5 || idx === 10;
            return (
              <g key={idx}>
                <circle
                  cx={mx}
                  cy="110"
                  r={isMajor ? 9 : 4.5}
                  fill={idx === 10 ? '#10B981' : idx === 0 ? '#2563EB' : '#FFFFFF'}
                  stroke="#0F172A"
                  strokeWidth="2"
                />
                {isMajor && (
                  <text
                    x={mx}
                    y="162"
                    textAnchor={idx === 0 ? 'start' : idx === 10 ? 'end' : 'middle'}
                    fontSize="16"
                    fontWeight="800"
                    fill="#0F172A"
                    style={{ fontVariantNumeric: 'tabular-nums' }}
                  >
                    {idx === 0 ? '0 m' : idx === 5 ? '500 m' : '1,000 m (1 km)'}
                  </text>
                )}
              </g>
            );
          })}

          <g transform="translate(856, 52)">
            <path d="M -16 32 L -16 12 Q -16 0 0 0 Q 16 0 16 12 L 16 32 Z" fill="#FACC15" stroke="#0F172A" strokeWidth="2" />
            <rect x="-15" y="16" width="30" height="15" fill="#FFFFFF" />
            <text x="0" y="12" textAnchor="middle" fontSize="9" fontWeight="800" fill="#0F172A">1 km</text>
            <text x="0" y="27" textAnchor="middle" fontSize="8" fontWeight="700" fill="#0F172A">1000m</text>
          </g>
        </g>
      )}
    </svg>
  );
};

/* -------------------------------------------------------------------------- */
/*  Slide 4: Precision 0–10 cm Drafting Ruler with Wooden HB Pencil           */
/* -------------------------------------------------------------------------- */
const DrawRulerCanvas: React.FC<{
  drawnMm: number;
  status: 'idle' | 'ok' | 'bad';
  onChangeMm: (mm: number) => void;
}> = ({ drawnMm, status, onChangeMm }) => {
  const startX = 50;
  const span = 860;
  const tipX = startX + (drawnMm / 100) * span;
  const lineColor = status === 'ok' ? '#059669' : '#6D28D9';

  return (
    <div className="w-full max-w-[1060px] flex flex-col items-center gap-2 select-none">
      <div className="text-2xl font-bold text-slate-900 tabular-nums">
        <span className={status === 'ok' ? 'text-emerald-700' : 'text-violet-700'}>
          {Math.floor(drawnMm / 10)} cm {drawnMm % 10} mm
        </span>
        <span className="text-slate-400 mx-2">·</span>
        <span className="text-slate-600">{drawnMm} mm</span>
      </div>

      <svg
        viewBox="0 0 960 225"
        className="w-full h-auto touch-none cursor-pointer"
        onPointerDown={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const updateFromClientX = (clientX: number) => {
            const svgX = ((clientX - rect.left) / rect.width) * 960;
            const clampedMm = Math.max(1, Math.min(100, Math.round(((svgX - startX) / span) * 100)));
            onChangeMm(clampedMm);
          };
          updateFromClientX(e.clientX);
          const onMove = (ev: PointerEvent) => updateFromClientX(ev.clientX);
          const onUp = () => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
          };
          window.addEventListener('pointermove', onMove);
          window.addEventListener('pointerup', onUp);
        }}
      >
        <defs>
          <linearGradient id="draftRuler" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FEF9C3" />
            <stop offset="30%" stopColor="#FEF08A" />
            <stop offset="100%" stopColor="#FDE047" />
          </linearGradient>
        </defs>

        <line x1={startX} y1="106" x2={startX + span} y2="106" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="6 6" />
        <line x1={startX} y1="106" x2={startX} y2="124" stroke={lineColor} strokeWidth="2" />
        <line x1={tipX} y1="106" x2={tipX} y2="124" stroke={lineColor} strokeWidth="2" />

        <line x1={startX} y1="106" x2={tipX} y2="106" stroke={lineColor} strokeWidth="8" strokeLinecap="round" />
        <circle cx={startX} cy="106" r="6" fill={lineColor} />
        <circle cx={tipX} cy="106" r="5" fill={lineColor} />

        <g transform={`translate(${tipX}, 103) rotate(-32)`}>
          <polygon points="0,0 24,-9 24,9" fill="#FDE68A" stroke="#78350F" strokeWidth="1.8" strokeLinejoin="round" />
          <polygon points="0,0 9,-3.4 9,3.4" fill="#1E293B" />
          <rect x="24" y="-9" width="84" height="18" fill="#F59E0B" stroke="#78350F" strokeWidth="1.8" />
          <line x1="24" y1="-3" x2="108" y2="-3" stroke="#FCD34D" strokeWidth="3" />
          <line x1="24" y1="3" x2="108" y2="3" stroke="#D97706" strokeWidth="3" />
          <rect x="108" y="-9" width="14" height="18" fill="#CBD5E1" stroke="#334155" strokeWidth="1.8" />
          <line x1="113" y1="-9" x2="113" y2="9" stroke="#64748B" strokeWidth="1.5" />
          <line x1="117" y1="-9" x2="117" y2="9" stroke="#64748B" strokeWidth="1.5" />
          <rect x="122" y="-9" width="16" height="18" rx="4" fill="#FB7185" stroke="#881337" strokeWidth="1.8" />
        </g>

        <rect x="28" y="124" width="904" height="86" rx="12" fill="url(#draftRuler)" stroke="#CA8A04" strokeWidth="2.5" />
        <rect x="30" y="126" width="900" height="12" rx="6" fill="#FFFFFF" opacity="0.45" />

        {Array.from({ length: 101 }).map((_, mm) => {
          const x = startX + (mm / 100) * span;
          const isCm = mm % 10 === 0;
          const isHalf = mm % 5 === 0 && !isCm;
          const tickH = isCm ? 38 : isHalf ? 26 : 15;
          return (
            <g key={mm}>
              <line x1={x} y1="124" x2={x} y2={124 + tickH} stroke={isCm ? '#0F172A' : '#475569'} strokeWidth={isCm ? 2.4 : isHalf ? 1.6 : 1} />
              {isCm && (
                <text x={x} y="188" textAnchor="middle" fontSize="18" fontWeight="800" fill="#0F172A" style={{ fontVariantNumeric: 'tabular-nums' }}>
                  {mm / 10}
                </text>
              )}
            </g>
          );
        })}
        <text x="923" y="188" textAnchor="end" fontSize="14" fontWeight="800" fill="#854D0E">cm</text>
      </svg>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  Slide 5: NCERT Book p. 62 Soaked Moong Seed in Moist Cloth + Paper + mm   */
/* -------------------------------------------------------------------------- */
const SoakedMoongPaperScene: React.FC<{ day: number; mm: number; lang: 'en' | 'hi' | 'gu' }> = ({ day, mm, lang }) => {
  const tr = (en: string, hi: string, gu: string) =>
    lang === 'hi' ? hi : lang === 'gu' ? gu : en;

  const startX = 112;
  const pxPerMm = 11.4; // 30 mm = 342px -> ends at 454
  const tipX = startX + mm * pxPerMm;
  const rulerY = 178;

  return (
    <svg viewBox="0 0 510 278" className="w-full max-w-[520px] h-auto select-none">
      <defs>
        <linearGradient id="paperSheet" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#F8FAFC" />
        </linearGradient>
        <linearGradient id="moongSeed" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#65A30D" />
          <stop offset="100%" stopColor="#3F6212" />
        </linearGradient>
        <linearGradient id="paperRuler" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="100%" stopColor="#FDE047" />
        </linearGradient>
      </defs>

      {/* Left: Moist Folded Cotton Cloth Pouch Holding Remaining Soaked Seeds */}
      <g transform="translate(22, 18)">
        <path d="M 10 42 Q 52 8 94 42 Q 106 68 86 78 L 18 78 Q -2 68 10 42 Z" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.2" />
        <path d="M 30 22 Q 52 34 74 22" fill="none" stroke="#38BDF8" strokeWidth="2" />
        <ellipse cx="44" cy="54" rx="7" ry="4.5" fill="#65A30D" stroke="#365314" strokeWidth="1.2" />
        <ellipse cx="62" cy="58" rx="7" ry="4.5" fill="#84CC16" stroke="#365314" strokeWidth="1.2" />
        <text x="52" y="96" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0369A1">
          {tr('Moist Cloth', 'गीला कपड़ा', 'ભીનું કપડું')}
        </text>
      </g>

      {/* White Notebook Paper Sheet Where One Seed is Measured */}
      <rect x="130" y="16" width="356" height="148" rx="10" fill="url(#paperSheet)" stroke="#CBD5E1" strokeWidth="2" />
      {[44, 72, 100, 128].map((ly) => (
        <line key={ly} x1="142" y1={ly} x2="474" y2={ly} stroke="#E2E8F0" strokeWidth="1" />
      ))}
      <text x="308" y="34" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#475569">
        {tr(`Day ${day}: Place one sprouted seed on paper to mark length`, `दिन ${day}: अंकुरित दाना कागज़ पर रखकर लंबाई मापें`, `દિવસ ${day}: અંકુરિત દાણો કાગળ પર મૂકી લંબાઈ માપો`)}
      </text>

      {/* One Soaked Moong Seed Resting to Left of 0 mm Mark, White Sprout Tail Growing From 0 mm to tipX */}
      <g transform={`translate(${startX - 18}, 102)`}>
        {/* Split Green Seed Coat */}
        <ellipse cx="0" cy="0" rx="22" ry="15" fill="url(#moongSeed)" stroke="#365314" strokeWidth="2" />
        <path d="M -8 -7 Q 4 -2 14 -6" fill="none" stroke="#ECFCCB" strokeWidth="1.8" opacity="0.7" />
      </g>

      {/* White/Cream Curved Sprout Root (Radicle) Growing Rightward from 0 mm Mark to Exact tipX */}
      <motion.path
        initial={false}
        animate={{
          d: `M ${startX} 102 Q ${(startX + tipX) / 2} ${day >= 3 ? 84 : 94} ${tipX} 102`,
        }}
        transition={{ type: 'spring', stiffness: 120, damping: 16 }}
        fill="none"
        stroke="#FEF3C7"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <motion.path
        initial={false}
        animate={{
          d: `M ${startX} 102 Q ${(startX + tipX) / 2} ${day >= 3 ? 84 : 94} ${tipX} 102`,
        }}
        transition={{ type: 'spring', stiffness: 120, damping: 16 }}
        fill="none"
        stroke="#D97706"
        strokeWidth="2"
        strokeDasharray="4 3"
        strokeLinecap="round"
      />

      {/* Pencil Tick Marks on Paper Projecting to Ruler */}
      <line x1={startX} y1="102" x2={startX} y2={rulerY} stroke="#475569" strokeWidth="2" strokeDasharray="4 3" />
      <motion.line
        initial={false}
        animate={{ x1: tipX, x2: tipX }}
        transition={{ type: 'spring', stiffness: 120, damping: 16 }}
        y1="102"
        y2={rulerY}
        stroke="#059669"
        strokeWidth="2.5"
        strokeDasharray="4 3"
      />
      <circle cx={startX} cy={rulerY} r="4" fill="#475569" />
      <motion.circle
        initial={false}
        animate={{ cx: tipX }}
        transition={{ type: 'spring', stiffness: 120, damping: 16 }}
        cy={rulerY}
        r="5"
        fill="#059669"
      />

      {/* Horizontal 0–30 mm Yellow Ruler Below Paper */}
      <rect x="82" y={rulerY} width="404" height="74" rx="10" fill="url(#paperRuler)" stroke="#CA8A04" strokeWidth="2.5" />
      {Array.from({ length: 31 }).map((_, tickMm) => {
        const x = startX + tickMm * pxPerMm;
        const isCm = tickMm % 10 === 0;
        const isHalf = tickMm % 5 === 0 && !isCm;
        const tickH = isCm ? 34 : isHalf ? 22 : 13;
        return (
          <g key={tickMm}>
            <line
              x1={x}
              y1={rulerY}
              x2={x}
              y2={rulerY + tickH}
              stroke={isCm ? '#0F172A' : '#475569'}
              strokeWidth={isCm ? 2.4 : isHalf ? 1.6 : 1}
            />
            {isCm && (
              <text
                x={x}
                y={rulerY + 55}
                textAnchor="middle"
                fontSize="14"
                fontWeight="800"
                fill="#0F172A"
                style={{ fontVariantNumeric: 'tabular-nums' }}
              >
                {tickMm} mm
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
};

export const Page8: React.FC = () => {
  const { nextTopic, markCompleted } = useAppContext();
  const { tr, lang } = useI18n();

  const [currentSlide, setCurrentSlide] = useState(1);
  const [completedSlides, setCompletedSlides] = useState<number[]>([]);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const [lineIdx, setLineIdx] = useState(0);
  const [linePicks, setLinePicks] = useState<Record<string, string>>({});
  const [ladderStep, setLadderStep] = useState(0);
  const [ladderPicks, setLadderPicks] = useState<Record<number, string>>({});
  const [drawIdx, setDrawIdx] = useState(0);
  const [drawnMm, setDrawnMm] = useState(20);
  const [drawSolved, setDrawSolved] = useState<Record<string, boolean>>({});
  const [drawFeedback, setDrawFeedback] = useState<'idle' | 'ok' | 'bad'>('idle');
  const [sproutIdx, setSproutIdx] = useState(0);
  const [sproutPicks, setSproutPicks] = useState<Record<number, string>>({});

  const curLine = DESIGN_LINES[lineIdx];
  const curLineExpected = `${curLine.cm} cm ${curLine.mm} mm`;
  const curLinePick = linePicks[curLine.id];
  const curLineOk = curLinePick === curLineExpected;

  const lineOptions = [
    '2 cm 1 mm',
    '2 cm 6 mm',
    '3 cm 2 mm',
    '4 cm 3 mm',
    '4 cm 8 mm',
  ];
  const curLineChoices = lineOptions.filter((o) => o !== curLineExpected).slice(0, 3).concat(curLineExpected).sort();

  const ladderItems = [
    {
      title: '10 mm = 1 cm',
      ex: tr('Small marks between centimetres add precision', 'दो सेंटीमीटर के बीच छोटे निशान छोटे माप दिखाते हैं', 'બે સેન્ટિમીટર વચ્ચેના નાના કાપા ચોકસાઈ વધારે છે'),
      q: tr('How many mm make 1 cm?', '1 cm में कितने mm होते हैं?', '1 cm માં કેટલા mm થાય?'),
      correct: '10 mm',
      opts: ['5 mm', '10 mm', '100 mm', '1,000 mm'],
    },
    {
      title: '100 cm = 1 m',
      ex: tr('Classroom desk / Sari length', 'मेज़ / साड़ी की लंबाई', 'ટેબલ / સાડીની લંબાઈ'),
      q: tr('How many cm make 1 m?', '1 m में कितने cm होते हैं?', '1 m માં કેટલા cm થાય?'),
      correct: '100 cm',
      opts: ['10 cm', '50 cm', '100 cm', '1,000 cm'],
    },
    {
      title: '1,000 m = 1 km',
      ex: tr('Village road / Morning walk', 'गाँव की सड़क / सैर', 'ગામનો રસ્તો / ચાલ'),
      q: tr('How many m make 1 km?', '1 km में कितने m होते हैं?', '1 km માં કેટલા m થાય?'),
      correct: '1,000 m',
      opts: ['100 m', '500 m', '1,000 m', '10,000 m'],
    },
  ];
  const curL = ladderItems[ladderStep];
  const curLadderPick = ladderPicks[ladderStep];
  const curLadderOk = curLadderPick === curL.correct;

  const curDraw = DRAW_TASKS[drawIdx];
  const allDrawSolved = DRAW_TASKS.every((t) => drawSolved[t.id]);

  const curSprout = SPROUT_DAYS[sproutIdx];
  const curSproutPick = sproutPicks[curSprout.day];
  const curSproutOk = curSproutPick === `${curSprout.mm} mm`;

  const markDone = (s: number) => setCompletedSlides((p) => (p.includes(s) ? p : [...p, s]));

  const selectSlide = (s: number) => {
    setCurrentSlide(s);
    setShowClue(false);
    setShowAnswer(false);
  };

  const handleReset = () => {
    setShowClue(false);
    setShowAnswer(false);
    if (currentSlide === 1) {
      setLineIdx(0);
      setLinePicks({});
      setLadderStep(0);
      setLadderPicks({});
      setDrawIdx(0);
      setDrawnMm(20);
      setDrawSolved({});
      setDrawFeedback('idle');
      setSproutIdx(0);
      setSproutPicks({});
      setCompletedSlides([]);
    } else if (currentSlide === 2) {
      setLineIdx(0);
      setLinePicks({});
      setCompletedSlides((p) => p.filter((s) => s !== 2));
    } else if (currentSlide === 3) {
      setLadderStep(0);
      setLadderPicks({});
      setCompletedSlides((p) => p.filter((s) => s !== 3));
    } else if (currentSlide === 4) {
      setDrawnMm(20);
      setDrawFeedback('idle');
    } else if (currentSlide === 5) {
      setSproutIdx(0);
      setSproutPicks({});
      setCompletedSlides((p) => p.filter((s) => s !== 5));
    }
  };

  const handleAction = () => {
    if (currentSlide === 1) {
      markDone(1);
      selectSlide(2);
    } else if (currentSlide === 2) {
      if (lineIdx < DESIGN_LINES.length - 1) setLineIdx((i) => i + 1);
      else {
        markDone(2);
        selectSlide(3);
      }
    } else if (currentSlide === 3) {
      if (ladderStep < ladderItems.length - 1) setLadderStep((i) => i + 1);
      else {
        markDone(3);
        selectSlide(4);
      }
    } else if (currentSlide === 4) {
      if (drawIdx < DRAW_TASKS.length - 1) {
        setDrawIdx((i) => i + 1);
        setDrawFeedback('idle');
      } else {
        markDone(4);
        selectSlide(5);
      }
    } else if (sproutIdx < SPROUT_DAYS.length - 1) {
      setSproutIdx((i) => i + 1);
    } else {
      markDone(5);
      markCompleted('page-8');
      nextTopic();
    }
  };

  const handlePrevious = () => {
    if (currentSlide === 2 && lineIdx > 0) {
      setLineIdx((i) => i - 1);
      return;
    }
    if (currentSlide === 3 && ladderStep > 0) {
      setLadderStep((i) => i - 1);
      return;
    }
    if (currentSlide === 4 && drawIdx > 0) {
      setDrawIdx((i) => i - 1);
      setDrawFeedback('idle');
      return;
    }
    if (currentSlide === 5 && sproutIdx > 0) {
      setSproutIdx((i) => i - 1);
      return;
    }
    if (currentSlide > 1) selectSlide(currentSlide - 1);
  };

  /* Exact Book Section & Part Labels Matching Each Slide */
  const topBarLabels =
    currentSlide === 2
      ? { section: 'Let Us Measure', part: 'Lines in Design', sub: tr('Book p. 61', 'पृष्ठ 61', 'પાનું 61') }
      : currentSlide === 3
        ? { section: 'Relationships between Units', part: '10 mm · 100 cm · 1,000 m', sub: tr('Book p. 61', 'पृष्ठ 61', 'પાનું 61') }
        : currentSlide === 4
          ? { section: 'Let Us Draw', part: 'Draw in cm & mm', sub: tr('Book p. 62', 'पृष्ठ 62', 'પાનું 62') }
          : currentSlide === 5
            ? { section: 'Let Us Do', part: 'Soaked Moong Sprouts', sub: tr('Book p. 62', 'पृष्ठ 62', 'પાનું 62') }
            : { section: 'World of Small Things', part: 'Measure, Units & Do', sub: tr('Book pp. 61–62', 'पृष्ठ 61–62', 'પાનું 61–62') };

  const clueText =
    currentSlide === 2
      ? tr('Read the full cm mark first, then count the small mm marks after it.', 'पहले पूरे cm का निशान देखें, फिर उसके आगे छोटे mm निशान गिनें।', 'પહેલાં પૂરા cm નો કાપો જુઓ, પછી નાના mm કાપા ગણો.')
      : currentSlide === 3
        ? '10 mm = 1 cm · 100 cm = 1 m · 1,000 m = 1 km'
        : currentSlide === 4
          ? tr('36 mm = 3 cm 6 mm, and 67 mm = 6 cm 7 mm.', '36 mm = 3 cm 6 mm, और 67 mm = 6 cm 7 mm।', '36 mm = 3 cm 6 mm, અને 67 mm = 6 cm 7 mm.')
          : tr('Look at where the green line from the tip of the soaked sprout touches the mm ruler.', 'कागज़ पर अंकुर के सिरे से आने वाली हरी रेखा mm स्केल पर जहाँ मिलती है उसे पढ़ें।', 'કાગળ પર અંકુરના છેડેથી આવતી લીલી રેખા mm ફૂટપટ્ટી પર જ્યાં મળે તે વાંચો.');

  const answerText =
    currentSlide === 2
      ? `${curLineExpected} (${curLine.cm * 10 + curLine.mm} mm)`
      : currentSlide === 3
        ? curL.correct
        : currentSlide === 4
          ? `${curDraw.prompt} = ${curDraw.targetMm} mm`
          : `${curSprout.mm} mm`;

  const feedback =
    currentSlide === 1
      ? tr('1 cm has 10 small marks — each tiny mark is 1 millimetre (mm)!', '1 cm में 10 छोटे निशान होते हैं — हर छोटा निशान 1 मिलीमीटर (mm) है!', '1 cm માં 10 નાના કાપા હોય — દરેક નાનો કાપો 1 મિલીમીટર (mm) છે!')
      : currentSlide === 2
        ? curLineOk
          ? `${pick(lang, curLine.label.en, curLine.label.hi, curLine.label.gu)} = ${curLineExpected}!`
          : curLinePick
            ? tr('Count the full cm and extra mm marks carefully on the ruler.', 'स्केल पर पूरे cm और छोटे mm निशान ध्यान से गिनें।', 'ફૂટપટ્ટી પર પૂરા cm અને નાના mm કાપા ધ્યાનથી ગણો.')
            : tr('Tap any line on the design and read its length on the ruler.', 'आकृति की किसी भी रेखा को चुनें और स्केल पर लंबाई पढ़ें।', 'આકૃતિની કોઈ પણ રેખા પસંદ કરી ફૂટપટ્ટી પર લંબાઈ વાંચો.')
        : currentSlide === 3
          ? curLadderOk
            ? curL.title
            : curLadderPick
              ? tr('Check the unit diagram above and try again.', 'ऊपर का चित्र देखकर फिर कोशिश करें।', 'ઉપરની આકૃતિ જોઈ ફરી પ્રયાસ કરો.')
              : tr('Pick the matching relationship between units.', 'इकाइयों के बीच सही संबंध चुनें।', 'એકમો વચ્ચેનો સાચો સંબંધ પસંદ કરો.')
          : currentSlide === 4
            ? drawFeedback === 'ok'
              ? `${curDraw.prompt} = ${curDraw.targetMm} mm`
              : drawFeedback === 'bad'
                ? tr(`Adjust the pencil to reach ${curDraw.targetMm} mm.`, `पेंसिल को ${curDraw.targetMm} mm तक ले जाएँ।`, `પેન્સિલને ${curDraw.targetMm} mm સુધી લઈ જાઓ.`)
                : tr('Drag the pencil along the ruler or use −/+ buttons, then tap Check Line.', 'पेंसिल खींचें या −/+ बटन दबाएँ, फिर रेखा जाँचें।', 'પેન્સિલ ખેંચો અથવા −/+ બટન દબાવી રેખા ચકાસો.')
            : curSproutOk
              ? `Day ${curSprout.day}: ${curSprout.mm} mm recorded in table!`
              : curSproutPick
                ? tr('Follow the green line down to the yellow mm scale and try again.', 'नीचे पीले mm स्केल पर हरी रेखा का निशान ध्यान से पढ़ें।', 'નીચે પીળી mm ફૂટપટ્ટી પર લીલી રેખાનું નિશાન ધ્યાનથી વાંચો.')
                : tr('Read the Day sprout length in mm on the paper and fill the table.', 'कागज़ पर अंकुर की लंबाई mm में पढ़ें और तालिका भरें।', 'કાગળ પર અંકુરની લંબાઈ mm માં વાંચી કોષ્ટક ભરો.');

  const mascotMood =
    currentSlide === 1
      ? 'wave'
      : (currentSlide === 2 && curLineOk) ||
          (currentSlide === 3 && curLadderOk) ||
          (currentSlide === 4 && (drawFeedback === 'ok' || allDrawSolved)) ||
          (currentSlide === 5 && curSproutOk)
        ? 'dance'
        : (currentSlide === 2 && curLinePick) ||
            (currentSlide === 3 && curLadderPick) ||
            (currentSlide === 4 && drawFeedback === 'bad') ||
            (currentSlide === 5 && curSproutPick)
          ? 'thinking'
          : 'curious';

  const feedbackTone =
    (currentSlide === 2 && curLineOk) ||
    (currentSlide === 3 && curLadderOk) ||
    (currentSlide === 4 && drawFeedback === 'ok') ||
    (currentSlide === 5 && curSproutOk)
      ? 'success'
      : (currentSlide === 2 && curLinePick) ||
          (currentSlide === 3 && curLadderPick) ||
          (currentSlide === 4 && drawFeedback === 'bad') ||
          (currentSlide === 5 && curSproutPick)
        ? 'error'
        : 'neutral';

  const hasSubNext =
    (currentSlide === 2 && lineIdx < DESIGN_LINES.length - 1) ||
    (currentSlide === 3 && ladderStep < ladderItems.length - 1) ||
    (currentSlide === 4 && drawIdx < DRAW_TASKS.length - 1) ||
    (currentSlide === 5 && sproutIdx < SPROUT_DAYS.length - 1);

  const actionLabel =
    currentSlide === 1
      ? tr('Start Activity', 'गतिविधि शुरू करें', 'પ્રવૃત્તિ શરૂ કરો')
      : hasSubNext
        ? tr('Next Step', 'अगला चरण', 'આગળનું પગલું')
        : currentSlide < TOTAL_SLIDES
          ? tr('Next Slide', 'अगली स्लाइड', 'આગળની સ્લાઇડ')
          : tr('Next Page', 'अगला पृष्ठ', 'આગળનું પાનું');

  return (
    <LessonStage>
      <LessonTopBar
        sectionLabel={topBarLabels.section}
        partLabel={topBarLabels.part}
        subtitle={topBarLabels.sub}
        totalSlides={TOTAL_SLIDES}
        currentSlide={currentSlide}
        completedSlides={completedSlides}
        onSelectSlide={selectSlide}
        showClue={showClue}
        onToggleClue={() => setShowClue((v) => !v)}
        clueText={clueText}
        showAnswer={showAnswer}
        onToggleAnswer={() => setShowAnswer((v) => !v)}
        answerText={answerText}
        onReset={handleReset}
      />

      {currentSlide === 1 && (
        <OpenIntroCanvas
          imageSrc="/images/far-near-hero.jpg"
          imageAlt="The world of small things and millimetres"
          headline={tr('World of Small Things (mm)!', 'छोटी चीज़ों की दुनिया (mm)!', 'નાની વસ્તુઓની દુનિયા (mm)!')}
          body={tr(
            'Measure lines in the nested geometric design in cm and mm, learn unit relationships, draw exact lines, and measure soaked moong sprouts over 4 days!',
            'दी गई आकृति की रेखाओं को cm व mm में नापें, इकाइयों के संबंध समझें, रेखाएँ खींचें और 4 दिन भीगे मूँग के अंकुर मापें!',
            'આકૃતિની રેખાઓ cm અને mm માં માપો, એકમોના સંબંધો શીખો, રેખા દોરો અને 4 દિવસ પલાળેલા મગના અંકુર માપો!'
          )}
          highlightNote="10 mm = 1 cm · 100 cm = 1 m · 1,000 m = 1 km"
        />
      )}

      {/* Slide 2: Let Us Measure — Book p. 61 Nested Geometric Design */}
      {currentSlide === 2 && (
        <>
          <QuestionHeader>
            {tr(
              `Let Us Measure · Line ${lineIdx + 1}/5 (${curLine.label.en}): Measure the highlighted line in the design in cm and mm`,
              `आइए नापें · रेखा ${lineIdx + 1}/5 (${curLine.label.hi}): आकृति की इस रेखा को cm और mm में नापें`,
              `ચાલો માપીએ · રેખા ${lineIdx + 1}/5 (${curLine.label.gu}): આકૃતિની આ રેખાને cm અને mm માં માપો`
            )}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-3 px-6" data-no-tap="true">
            <DesignLineMeasureScene activeIdx={lineIdx} picks={linePicks} onSelectLine={setLineIdx} />

            <div className="w-full max-w-4xl grid grid-cols-4 gap-3.5 tabular-nums">
              {curLineChoices.map((optLabel) => {
                const isPicked = curLinePick === optLabel;
                const isCorrect = optLabel === curLineExpected;
                let style = 'bg-white border-slate-200 text-slate-900 hover:border-blue-400 hover:bg-blue-50/50';
                if (isPicked && isCorrect) style = 'bg-emerald-500 border-emerald-600 text-white';
                else if (isPicked && !isCorrect) style = 'bg-rose-500 border-rose-600 text-white';

                return (
                  <button
                    key={optLabel}
                    type="button"
                    onClick={() => {
                      setLinePicks((p) => {
                        const next = { ...p, [curLine.id]: optLabel };
                        if (DESIGN_LINES.every((l) => next[l.id] === `${l.cm} cm ${l.mm} mm`)) markDone(2);
                        return next;
                      });
                    }}
                    className={`py-3.5 px-4 rounded-2xl border-2 font-bold text-lg cursor-pointer transition-colors flex items-center justify-between ${style}`}
                  >
                    <span>{optLabel}</span>
                    {isPicked && isCorrect && <Check size={18} />}
                    {isPicked && !isCorrect && <X size={18} />}
                  </button>
                );
              })}
            </div>

            <StepDots total={DESIGN_LINES.length} current={lineIdx} onSelect={setLineIdx} />
          </div>
        </>
      )}

      {/* Slide 3: Relationships between Different Units */}
      {currentSlide === 3 && (
        <>
          <QuestionHeader>{curL.q}</QuestionHeader>
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-5 px-6" data-no-tap="true">
            <div className="w-full max-w-[1040px] flex flex-col items-center gap-5">
              <UnitLadderVisual step={ladderStep} />

              <p className="text-sm font-medium text-slate-500">{curL.ex}</p>

              <div className="w-full max-w-4xl grid grid-cols-4 gap-4 tabular-nums">
                {curL.opts.map((opt) => {
                  const isPicked = curLadderPick === opt;
                  const isCorrect = opt === curL.correct;
                  let style = 'bg-white border-slate-200 text-slate-900 hover:border-blue-400 hover:bg-blue-50/50';
                  if (isPicked && isCorrect) style = 'bg-emerald-500 border-emerald-600 text-white';
                  else if (isPicked && !isCorrect) style = 'bg-rose-500 border-rose-600 text-white';

                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setLadderPicks((p) => {
                          const next = { ...p, [ladderStep]: opt };
                          if (ladderItems.every((item, idx) => next[idx] === item.correct)) markDone(3);
                          return next;
                        });
                      }}
                      className={`py-4 px-4 rounded-2xl border-2 font-bold text-xl cursor-pointer transition-colors flex items-center justify-between ${style}`}
                    >
                      <span>{opt}</span>
                      {isPicked && isCorrect && <Check size={18} />}
                      {isPicked && !isCorrect && <X size={18} />}
                    </button>
                  );
                })}
              </div>

              <StepDots total={ladderItems.length} current={ladderStep} onSelect={setLadderStep} />
            </div>
          </div>
        </>
      )}

      {/* Slide 4: Let Us Draw */}
      {currentSlide === 4 && (
        <>
          <QuestionHeader>
            {tr(
              `Let Us Draw (${drawIdx + 1}/${DRAW_TASKS.length}): Draw a line of length ${curDraw.prompt}`,
              `आइए खींचें (${drawIdx + 1}/${DRAW_TASKS.length}): ${curDraw.prompt} की रेखा खींचें`,
              `ચાલો દોરીએ (${drawIdx + 1}/${DRAW_TASKS.length}): ${curDraw.prompt} ની રેખા દોરો`
            )}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4 px-6" data-no-tap="true">
            <DrawRulerCanvas
              drawnMm={drawnMm}
              status={drawFeedback}
              onChangeMm={(mm) => {
                setDrawnMm(mm);
                setDrawFeedback('idle');
              }}
            />

            <div className="flex flex-wrap items-center justify-center gap-2.5 tabular-nums">
              {[
                { label: '−1 cm', delta: -10 },
                { label: '−1 mm', delta: -1 },
                { label: '+1 mm', delta: 1 },
                { label: '+1 cm', delta: 10 },
              ].map((btn) => (
                <button
                  key={btn.label}
                  type="button"
                  onClick={() => {
                    setDrawnMm((v) => Math.max(1, Math.min(100, v + btn.delta)));
                    setDrawFeedback('idle');
                  }}
                  className="px-4 py-2 rounded-xl bg-white border border-slate-300 text-slate-800 font-semibold text-sm hover:border-blue-500 cursor-pointer transition-colors"
                >
                  {btn.label}
                </button>
              ))}

              <button
                type="button"
                onClick={() => {
                  const ok = drawnMm === curDraw.targetMm;
                  setDrawFeedback(ok ? 'ok' : 'bad');
                  if (ok) {
                    setDrawSolved((p) => {
                      const next = { ...p, [curDraw.id]: true };
                      if (DRAW_TASKS.every((t) => next[t.id])) markDone(4);
                      return next;
                    });
                  }
                }}
                className="px-6 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm cursor-pointer inline-flex items-center gap-1.5 transition-colors"
              >
                <Check size={16} /> {tr('Check Line', 'रेखा जाँचें', 'રેખા ચકાસો')}
              </button>
            </div>

            <StepDots
              total={DRAW_TASKS.length}
              current={drawIdx}
              onSelect={(idx) => {
                setDrawIdx(idx);
                setDrawFeedback('idle');
              }}
            />
          </div>
        </>
      )}

      {/* Slide 5: Let Us Do — Soaked Whole Moong Wrapped in Moist Cloth & Day 1–4 Observation Table */}
      {currentSlide === 5 && (
        <>
          <QuestionHeader>
            {tr(
              `Let Us Do · Day ${curSprout.day}: Soak whole moong in moist cloth & measure the sprout on paper (in mm)`,
              `आइए करें · दिन ${curSprout.day}: गीले कपड़े में लिपटे भीगे मूँग के अंकुर को कागज़ पर mm में नापें`,
              `ચાલો કરીએ · દિવસ ${curSprout.day}: ભીના કપડામાં રાખેલા મગના અંકુરને કાગળ પર mm માં માપો`
            )}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-3 px-6" data-no-tap="true">
            <div className="w-full max-w-[1060px] grid grid-cols-12 gap-8 items-center">
              <div className="col-span-7 flex items-center justify-center">
                <SoakedMoongPaperScene day={curSprout.day} mm={curSprout.mm} lang={lang} />
              </div>

              <div className="col-span-5 flex flex-col gap-4 tabular-nums">
                {/* Book p. 62 Exact 4-Day Observation Table */}
                <div className="rounded-xl border border-slate-300 overflow-hidden bg-white">
                  <div className="grid grid-cols-2 bg-emerald-100/90 text-emerald-950 font-bold text-xs border-b border-slate-300 px-3 py-2">
                    <span>{tr('Number of days', 'दिनों की संख्या', 'દિવસોની સંખ્યા')}</span>
                    <span className="text-right">{tr('Sprout length (in mm)', 'अंकुर की लंबाई (mm)', 'અંકુરની લંબાઈ (mm)')}</span>
                  </div>
                  {SPROUT_DAYS.map((row, idx) => {
                    const isActive = idx === sproutIdx;
                    const solved = sproutPicks[row.day] === `${row.mm} mm`;
                    return (
                      <button
                        key={row.day}
                        type="button"
                        onClick={() => setSproutIdx(idx)}
                        className={`w-full grid grid-cols-2 px-3 py-2 text-sm font-semibold border-b last:border-b-0 border-slate-200 text-left cursor-pointer transition-colors ${
                          isActive ? 'bg-blue-50 text-blue-900' : 'hover:bg-slate-50 text-slate-800'
                        }`}
                      >
                        <span>{tr(`Day ${row.day}`, `दिन ${row.day}`, `દિવસ ${row.day}`)}</span>
                        <span className={`text-right font-bold ${solved ? 'text-emerald-700' : 'text-slate-400'}`}>
                          {solved ? `${row.mm} mm` : isActive ? '? mm' : '—'}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Answer Options */}
                <div className="grid grid-cols-2 gap-3">
                  {['4 mm', '11 mm', '19 mm', '27 mm'].map((opt) => {
                    const isPicked = curSproutPick === opt;
                    const isCorrect = opt === `${curSprout.mm} mm`;
                    let style = 'bg-white border-slate-200 text-slate-900 hover:border-blue-400 hover:bg-blue-50/50';
                    if (isPicked && isCorrect) style = 'bg-emerald-500 border-emerald-600 text-white';
                    else if (isPicked && !isCorrect) style = 'bg-rose-500 border-rose-600 text-white';

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setSproutPicks((p) => {
                            const next = { ...p, [curSprout.day]: opt };
                            if (SPROUT_DAYS.every((d) => next[d.day] === `${d.mm} mm`)) {
                              markDone(5);
                              markCompleted('page-8');
                            }
                            return next;
                          });
                        }}
                        className={`py-3.5 px-4 rounded-2xl border-2 font-bold text-xl cursor-pointer transition-colors flex items-center justify-between ${style}`}
                      >
                        <span>{opt}</span>
                        {isPicked && isCorrect && <Check size={18} />}
                        {isPicked && !isCorrect && <X size={18} />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <StepDots total={SPROUT_DAYS.length} current={sproutIdx} onSelect={setSproutIdx} />
          </div>
        </>
      )}

      <BottomActionDock
        isActivitySlide={currentSlide > 1}
        mascotMood={mascotMood}
        feedback={feedback}
        feedbackTone={feedbackTone}
        showPrevious={currentSlide > 1}
        onPrevious={handlePrevious}
        actionLabel={actionLabel}
        onAction={handleAction}
      />
    </LessonStage>
  );
};
