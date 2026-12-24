import React, { useEffect, useRef, useState } from 'react';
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

// Slide 1: Intro
// Slide 2: Q1 Rani's Ribbon (3 m 75 cm + 2 m 25 cm = 6 m)
// Slide 3: Q2 Bhopal to Sanchi (48 km 700 m - 17 km 900 m = 30 km 800 m) with Scenic Map & Borrow Micro-Steps
// Slide 4: Q3 Gulmarg Gondola (2 km 300 m + 2 km 650 m = 4 km 950 m) with Himalayan Cable Car Scene
// Slide 5: Q4 Compare Bigger Length & Difference (a)-(g) with Dual Scale Bar Visualizer
const TOTAL_SLIDES = 5;

interface CompareDiff {
  id: string;
  left: string;
  leftConv: string;
  leftVal: number;
  right: string;
  rightConv: string;
  rightVal: number;
  bigger: 'left' | 'right';
  diff: string;
  diffOpts: string[];
  rule: string;
  note: LText;
}

const Q4_PAIRS: CompareDiff[] = [
  {
    id: '4a',
    left: '11 mm',
    leftConv: '11 mm',
    leftVal: 11,
    right: '1 cm',
    rightConv: '10 mm',
    rightVal: 10,
    bigger: 'left',
    diff: '1 mm',
    diffOpts: ['1 mm', '10 mm', '2 mm', '5 mm'],
    rule: '1 cm = 10 mm',
    note: { en: '1 cm = 10 mm → 11 − 10 = 1 mm', hi: '1 cm = 10 mm → 11 − 10 = 1 mm', gu: '1 cm = 10 mm → 11 − 10 = 1 mm' },
  },
  {
    id: '4b',
    left: '26 mm',
    leftConv: '26 mm',
    leftVal: 26,
    right: '2 cm',
    rightConv: '20 mm',
    rightVal: 20,
    bigger: 'left',
    diff: '6 mm',
    diffOpts: ['4 mm', '6 mm', '16 mm', '24 mm'],
    rule: '1 cm = 10 mm',
    note: { en: '2 cm = 20 mm → 26 − 20 = 6 mm', hi: '2 cm = 20 mm → 26 − 20 = 6 mm', gu: '2 cm = 20 mm → 26 − 20 = 6 mm' },
  },
  {
    id: '4c',
    left: '20 cm',
    leftConv: '200 mm',
    leftVal: 200,
    right: '201 mm',
    rightConv: '201 mm',
    rightVal: 201,
    bigger: 'right',
    diff: '1 mm',
    diffOpts: ['1 mm', '10 mm', '19 mm', '181 mm'],
    rule: '1 cm = 10 mm',
    note: { en: '20 cm = 200 mm → 201 − 200 = 1 mm', hi: '20 cm = 200 mm → 201 − 200 = 1 mm', gu: '20 cm = 200 mm → 201 − 200 = 1 mm' },
  },
  {
    id: '4d',
    left: '1,020 mm',
    leftConv: '1,020 mm',
    leftVal: 1020,
    right: '1 m',
    rightConv: '1,000 mm',
    rightVal: 1000,
    bigger: 'left',
    diff: '20 mm',
    diffOpts: ['2 mm', '20 mm', '200 mm', '19 mm'],
    rule: '1 m = 1,000 mm',
    note: { en: '1 m = 1,000 mm → 1,020 − 1,000 = 20 mm', hi: '1 m = 1,000 mm → 1,020 − 1,000 = 20 mm', gu: '1 m = 1,000 mm → 1,020 − 1,000 = 20 mm' },
  },
  {
    id: '4e',
    left: '2 m',
    leftConv: '200 cm',
    leftVal: 200,
    right: '245 cm',
    rightConv: '245 cm',
    rightVal: 245,
    bigger: 'right',
    diff: '45 cm',
    diffOpts: ['25 cm', '45 cm', '55 cm', '243 cm'],
    rule: '1 m = 100 cm',
    note: { en: '2 m = 200 cm → 245 − 200 = 45 cm', hi: '2 m = 200 cm → 245 − 200 = 45 cm', gu: '2 m = 200 cm → 245 − 200 = 45 cm' },
  },
  {
    id: '4f',
    left: '5,678 m',
    leftConv: '5,678 m',
    leftVal: 5678,
    right: '6 km',
    rightConv: '6,000 m',
    rightVal: 6000,
    bigger: 'right',
    diff: '322 m',
    diffOpts: ['322 m', '422 m', '332 m', '5,672 m'],
    rule: '1 km = 1,000 m',
    note: { en: '6 km = 6,000 m → 6,000 − 5,678 = 322 m', hi: '6 km = 6,000 m → 6,000 − 5,678 = 322 m', gu: '6 km = 6,000 m → 6,000 − 5,678 = 322 m' },
  },
  {
    id: '4g',
    left: '6 km 1,480 m',
    leftConv: '7,480 m',
    leftVal: 7480,
    right: '7 km 479 m',
    rightConv: '7,479 m',
    rightVal: 7479,
    bigger: 'left',
    diff: '1 m',
    diffOpts: ['1 m', '1,001 m', '999 m', '100 m'],
    rule: '1,480 m = 1 km 480 m',
    note: { en: '6 km 1,480 m = 7,480 m vs 7,479 m → 1 m!', hi: '6 km 1,480 m = 7,480 m बनाम 7,479 m → 1 m!', gu: '6 km 1,480 m = 7,480 m વિરુદ્ધ 7,479 m → 1 m!' },
  },
];

/* -------------------------------------------------------------------------- */
/*  Slide 2: Satin Ribbon Rolls + Joining Ruler Graphic                       */
/* -------------------------------------------------------------------------- */
const RaniRibbonScene: React.FC<{ solved: boolean; lang: 'en' | 'hi' | 'gu' }> = ({ solved, lang }) => {
  const tr = (en: string, hi: string, gu: string) =>
    lang === 'hi' ? hi : lang === 'gu' ? gu : en;

  return (
    <svg viewBox="0 0 470 280" className="w-full max-w-[470px] h-auto select-none">
      <defs>
        <linearGradient id="ribbonCrimson" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#DC2626" />
          <stop offset="60%" stopColor="#EF4444" />
          <stop offset="100%" stopColor="#F87171" />
        </linearGradient>
        <linearGradient id="ribbonRuby" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#BE123C" />
          <stop offset="60%" stopColor="#E11D48" />
          <stop offset="100%" stopColor="#FB7185" />
        </linearGradient>
      </defs>

      {/* Roll 1: 3 m 75 cm */}
      <g transform="translate(56, 54)">
        <ellipse cx="0" cy="0" rx="28" ry="32" fill="#991B1B" />
        <ellipse cx="4" cy="0" rx="24" ry="28" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.5" />
        <circle cx="4" cy="0" r="9" fill="#FEE2E2" stroke="#991B1B" strokeWidth="2" />
        <path d="M 14 2 L 222 2 L 210 17 L 222 32 L 14 32 Z" fill="url(#ribbonCrimson)" stroke="#991B1B" strokeWidth="2" strokeLinejoin="round" />
        <line x1="20" y1="9" x2="205" y2="9" stroke="#FCA5A5" strokeWidth="1.5" strokeDasharray="5 4" />
        <text x="116" y="23" textAnchor="middle" fontSize="14.5" fontWeight="800" fill="#FFFFFF" style={{ fontVariantNumeric: 'tabular-nums' }}>
          3 m 75 cm
        </text>
        <text x="235" y="21" textAnchor="start" fontSize="13" fontWeight="700" fill="#991B1B">
          {tr('Roll 1', 'रोल 1', 'રોલ 1')}
        </text>
      </g>

      {/* Roll 2: 2 m 25 cm */}
      <g transform="translate(56, 130)">
        <ellipse cx="0" cy="0" rx="25" ry="28" fill="#881337" />
        <ellipse cx="4" cy="0" rx="21" ry="24" fill="#E11D48" stroke="#881337" strokeWidth="2.5" />
        <circle cx="4" cy="0" r="8" fill="#FFE4E6" stroke="#881337" strokeWidth="2" />
        <path d="M 12 0 L 154 0 L 142 15 L 154 30 L 12 30 Z" fill="url(#ribbonRuby)" stroke="#881337" strokeWidth="2" strokeLinejoin="round" />
        <line x1="18" y1="7" x2="138" y2="7" stroke="#FDA4AF" strokeWidth="1.5" strokeDasharray="5 4" />
        <text x="82" y="20" textAnchor="middle" fontSize="14" fontWeight="800" fill="#FFFFFF" style={{ fontVariantNumeric: 'tabular-nums' }}>
          2 m 25 cm
        </text>
        <text x="168" y="19" textAnchor="start" fontSize="13" fontWeight="700" fill="#881337">
          {tr('Roll 2', 'रोल 2', 'રોલ 2')}
        </text>
      </g>

      {/* Combined Joined Ribbon Strip + Ruler Ticks at Bottom */}
      <text x="235" y="192" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#475569">
        {tr('Joined end-to-end (75 cm + 25 cm = 100 cm = 1 m!)', 'दोनों को जोड़ने पर (75 cm + 25 cm = 100 cm = 1 m!)', 'બંનેને જોડતાં (75 cm + 25 cm = 100 cm = 1 m!)')}
      </text>

      <rect x="35" y="204" width="400" height="32" rx="8" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="2" />
      <rect x="35" y="204" width="250" height="32" rx="8" fill="#EF4444" />
      <rect x="285" y="204" width="150" height="32" rx="8" fill="#E11D48" />
      <line x1="285" y1="200" x2="285" y2="240" stroke="#FBBF24" strokeWidth="3.5" strokeLinecap="round" />

      {/* Meter markers along joined ribbon */}
      {[0, 1, 2, 3, 4, 5, 6].map((m) => {
        const mx = 35 + (m * 400) / 6;
        return (
          <g key={m} transform={`translate(${mx}, 236)`}>
            <line x1="0" y1="0" x2="0" y2="7" stroke="#334155" strokeWidth="2" />
            <text x="0" y="21" textAnchor="middle" fontSize="12" fontWeight="700" fill="#334155" style={{ fontVariantNumeric: 'tabular-nums' }}>
              {m === 6 && !solved ? '? m' : `${m} m`}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

/* -------------------------------------------------------------------------- */
/*  Slide 3: Scenic Bhopal -> Waterfall -> Sanchi Map + Borrow Micro-Steps    */
/* -------------------------------------------------------------------------- */
const BhopalSanchiMap: React.FC<{ solved: boolean; lang: 'en' | 'hi' | 'gu' }> = ({ solved, lang }) => {
  const tr = (en: string, hi: string, gu: string) =>
    lang === 'hi' ? hi : lang === 'gu' ? gu : en;

  return (
    <svg viewBox="0 0 880 180" className="w-full max-w-[980px] h-auto select-none">
      <defs>
        <linearGradient id="skyWash" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#EFF6FF" />
          <stop offset="100%" stopColor="#F8FAFC" />
        </linearGradient>
        <linearGradient id="waterCascade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
      </defs>

      {/* Soft Rolling Countryside Hills */}
      <path d="M 20 128 Q 160 72 300 128 Q 480 68 660 128 Q 760 88 860 128 L 860 142 L 20 142 Z" fill="#DCFCE7" />

      {/* Highway Span Arcs */}
      <path d="M 100 112 Q 445 6 790 112" fill="none" stroke="#334155" strokeWidth="2" strokeDasharray="5 4" />
      <text x="445" y="24" textAnchor="middle" fontSize="15.5" fontWeight="800" fill="#0F172A" style={{ fontVariantNumeric: 'tabular-nums' }}>
        {tr('Total Bhopal → Sanchi: 48 km 700 m', 'कुल भोपाल → साँची: 48 km 700 m', 'કુલ ભોપાલ → સાંચી: 48 km 700 m')}
      </text>

      <path d="M 100 116 Q 225 60 350 116" fill="none" stroke="#0284C7" strokeWidth="2.5" />
      <text x="225" y="72" textAnchor="middle" fontSize="14" fontWeight="800" fill="#0369A1" style={{ fontVariantNumeric: 'tabular-nums' }}>
        17 km 900 m
      </text>

      <path d="M 358 116 Q 574 52 790 116" fill="none" stroke={solved ? '#059669' : '#E11D48'} strokeWidth="2.5" strokeDasharray="6 4" />
      <text x="574" y="68" textAnchor="middle" fontSize="15" fontWeight="800" fill={solved ? '#047857' : '#BE123C'} style={{ fontVariantNumeric: 'tabular-nums' }}>
        {solved ? '30 km 800 m' : '? km ? m'}
      </text>

      {/* Highway Asphalt Ribbon */}
      <rect x="44" y="122" width="792" height="18" rx="9" fill="#475569" />
      <line x1="60" y1="131" x2="820" y2="131" stroke="#F8FAFC" strokeWidth="2" strokeDasharray="12 10" />

      {/* 1. Bhopal City Skyline + Lake */}
      <g transform="translate(82, 86)">
        <rect x="-24" y="16" width="14" height="22" rx="2" fill="#4F46E5" />
        <rect x="-8" y="6" width="16" height="32" rx="2" fill="#6366F1" />
        <rect x="10" y="12" width="14" height="26" rx="2" fill="#4338CA" />
        <circle cx="18" cy="44" r="6" fill="#312E81" stroke="#FFFFFF" strokeWidth="2.5" />
      </g>
      <text x="100" y="166" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#1E1B4B" style={{ fontVariantNumeric: 'tabular-nums' }}>
        {tr('Bhopal (0 km)', 'भोपाल (0 km)', 'ભોપાલ (0 km)')}
      </text>

      {/* 2. Bhadbhada Ghat Waterfall Cliff */}
      <g transform="translate(328, 72)">
        <path d="M -28 50 L -14 14 L 18 14 L 26 50 Z" fill="#64748B" />
        <path d="M -2 14 L 14 14 L 20 50 L -6 50 Z" fill="url(#waterCascade)" />
        <line x1="4" y1="18" x2="6" y2="46" stroke="#E0F2FE" strokeWidth="2" strokeLinecap="round" />
        <line x1="11" y1="22" x2="14" y2="46" stroke="#E0F2FE" strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="7" cy="52" rx="18" ry="5" fill="#7DD3FC" opacity="0.85" />
        <circle cx="22" cy="59" r="7" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2.5" />
      </g>
      <text x="350" y="166" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#0369A1" style={{ fontVariantNumeric: 'tabular-nums' }}>
        {tr('Waterfall (17 km 900 m)', 'झरना (17 km 900 m)', 'ધોધ (17 km 900 m)')}
      </text>

      {/* 3. Sanchi Stupa Dome & Torana Gateway */}
      <g transform="translate(766, 70)">
        {/* Hemispherical Stupa Dome */}
        <path d="M -6 52 A 28 28 0 0 1 50 52 Z" fill="#D97706" stroke="#92400E" strokeWidth="2" />
        <rect x="-10" y="50" width="64" height="6" rx="2" fill="#B45309" />
        <rect x="16" y="19" width="12" height="6" fill="#F59E0B" stroke="#92400E" strokeWidth="1.5" />
        <line x1="22" y1="11" x2="22" y2="19" stroke="#92400E" strokeWidth="2" />
        <circle cx="22" cy="9" r="3" fill="#FBBF24" />
        {/* Torana Arch Pillars */}
        <rect x="-18" y="28" width="4" height="28" fill="#78350F" />
        <rect x="-24" y="30" width="16" height="4" rx="1.5" fill="#92400E" />
        <circle cx="24" cy="61" r="7" fill="#059669" stroke="#FFFFFF" strokeWidth="2.5" />
      </g>
      <text x="790" y="166" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#065F46" style={{ fontVariantNumeric: 'tabular-nums' }}>
        {tr('Sanchi (48 km 700 m)', 'साँची (48 km 700 m)', 'સાંચી (48 km 700 m)')}
      </text>
    </svg>
  );
};

interface SanchiStep {
  borrows: boolean;
  mSolved: boolean;
  kmSolved: boolean;
  caption: LText;
}

const SANCHI_STEPS: SanchiStep[] = [
  {
    borrows: false,
    mSolved: false,
    kmSolved: false,
    caption: {
      en: 'Step 1: Look at m column: 700 m − 900 m is not possible! Borrow 1 km from 48 km.',
      hi: 'कदम 1: m स्तंभ देखें: 700 में से 900 नहीं घटता! 48 km से 1 km उधार लें।',
      gu: 'પગલું 1: m ખાનું જુઓ: 700 માંથી 900 ન ઘટે! 48 km માંથી 1 km દસકો લો.',
    },
  },
  {
    borrows: true,
    mSolved: false,
    kmSolved: false,
    caption: {
      en: 'Step 2: 48 km becomes 47 km, and 1 km (= 1,000 m) makes 700 m → 1,700 m!',
      hi: 'कदम 2: 48 km घटकर 47 km बना, और 1,000 m मिलने से 700 m → 1,700 m बना!',
      gu: 'પગલું 2: 48 km ઘટીને 47 km થયા, અને 1,000 m મળતાં 700 m → 1,700 m થયા!',
    },
  },
  {
    borrows: true,
    mSolved: true,
    kmSolved: false,
    caption: {
      en: 'Step 3: Subtract 1,700 − 900 = 800 m, and 47 − 17 = ? km. Pick the answer!',
      hi: 'कदम 3: 1,700 − 900 = 800 m, और अब 47 − 17 = ? km. सही विकल्प चुनें!',
      gu: 'પગલું 3: 1,700 − 900 = 800 m, અને હવે 47 − 17 = ? km. સાચો જવાબ પસંદ કરો!',
    },
  },
];

/* -------------------------------------------------------------------------- */
/*  Slide 4: Gulmarg Gondola Himalayan Cable Car Scene                        */
/* -------------------------------------------------------------------------- */
const GulmargGondolaScene: React.FC<{ solved: boolean; lang: 'en' | 'hi' | 'gu' }> = ({ solved, lang }) => {
  const tr = (en: string, hi: string, gu: string) =>
    lang === 'hi' ? hi : lang === 'gu' ? gu : en;

  return (
    <svg viewBox="0 0 490 270" className="w-full max-w-[500px] h-auto select-none">
      <defs>
        <linearGradient id="himalayaSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#DBEAFE" />
          <stop offset="100%" stopColor="#F8FAFC" />
        </linearGradient>
        <linearGradient id="peakBack" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </linearGradient>
        <linearGradient id="peakFront" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>
      </defs>

      <rect x="8" y="8" width="474" height="232" rx="20" fill="url(#himalayaSky)" />

      {/* Back & Front Snow-Capped Himalayan Mountains */}
      <polygon points="18,240 135,96 255,240" fill="url(#peakBack)" />
      <polygon points="104,134 135,96 168,134 150,126 135,140 120,126" fill="#FFFFFF" />

      <polygon points="195,240 365,36 482,240" fill="url(#peakFront)" />
      <polygon points="315,96 365,36 414,96 392,84 365,102 340,84" fill="#FFFFFF" />

      {/* Pine Trees at Gulmarg Base */}
      {[42, 64, 88, 175].map((px) => (
        <g key={px} transform={`translate(${px}, 226)`}>
          <polygon points="-9,14 0,-12 9,14" fill="#15803D" />
          <polygon points="-7,4 0,-18 7,4" fill="#16A34A" />
        </g>
      ))}

      {/* Steel Twin Cable (Section 1 + Section 2) */}
      <line x1="48" y1="208" x2="215" y2="132" stroke="#1E293B" strokeWidth="3.5" />
      <line x1="215" y1="132" x2="405" y2="46" stroke="#1E293B" strokeWidth="3.5" />

      {/* 3 Cable Car Stations */}
      {/* Base: Gulmarg */}
      <rect x="34" y="204" width="28" height="28" rx="4" fill="#B45309" stroke="#78350F" strokeWidth="2" />
      <circle cx="48" cy="208" r="5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />

      {/* Mid: Kongdoori */}
      <rect x="206" y="132" width="18" height="30" rx="3" fill="#334155" />
      <circle cx="215" cy="132" r="6" fill="#FBBF24" stroke="#0F172A" strokeWidth="2" />

      {/* Top: Apharwat */}
      <rect x="394" y="46" width="22" height="22" rx="4" fill="#059669" stroke="#064E3B" strokeWidth="2" />
      <circle cx="405" cy="46" r="6" fill="#34D399" stroke="#064E3B" strokeWidth="2" />

      {/* Animated Moving Gondola Cabin along the Rope */}
      <g transform="translate(86, 190)">
        <motion.g
          animate={{ x: [0, 250, 0], y: [0, -113, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        >
          <line x1="0" y1="0" x2="0" y2="18" stroke="#0F172A" strokeWidth="2.5" />
          <rect x="-17" y="18" width="34" height="24" rx="7" fill="#F59E0B" stroke="#92400E" strokeWidth="2.5" />
          <rect x="-11" y="23" width="22" height="10" rx="3" fill="#E0F2FE" />
        </motion.g>
      </g>

      {/* Distance Annotations */}
      <text x="116" y="148" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1E3A8A" style={{ fontVariantNumeric: 'tabular-nums' }}>
        {tr('Sec 1: 2 km 300 m', 'भाग 1: 2 km 300 m', 'ભાગ 1: 2 km 300 m')}
      </text>
      <text x="275" y="72" textAnchor="middle" fontSize="13" fontWeight="800" fill="#9A3412" style={{ fontVariantNumeric: 'tabular-nums' }}>
        {tr('Sec 2: 2 km 650 m', 'भाग 2: 2 km 650 m', 'ભાગ 2: 2 km 650 m')}
      </text>

      {/* Bottom Caption */}
      <text x="245" y="262" textAnchor="middle" fontSize="14.5" fontWeight="800" fill={solved ? '#047857' : '#0F172A'} style={{ fontVariantNumeric: 'tabular-nums' }}>
        {solved ? '2 km 300 m + 2 km 650 m = 4 km 950 m' : '2 km 300 m + 2 km 650 m = ?'}
      </text>
    </svg>
  );
};

export const Page12: React.FC = () => {
  const { nextTopic, markCompleted } = useAppContext();
  const { tr, lang } = useI18n();

  const [currentSlide, setCurrentSlide] = useState(1);
  const [completedSlides, setCompletedSlides] = useState<number[]>([]);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const [wordPicks, setWordPicks] = useState<Record<string, string>>({});
  const [sanchiStep, setSanchiStep] = useState(0);

  const [q4Idx, setQ4Idx] = useState(0);
  const [q4Choice, setQ4Choice] = useState<Record<string, 'left' | 'right'>>({});
  const [q4DiffPick, setQ4DiffPick] = useState<Record<string, string>>({});

  const tapTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (tapTimerRef.current !== null) window.clearTimeout(tapTimerRef.current);
    };
  }, [currentSlide]);

  const w1Pick = wordPicks['q1'];
  const w2Pick = wordPicks['q2'];
  const w3Pick = wordPicks['q3'];
  const w1Ok = w1Pick === '6 m';
  const w2Ok = w2Pick === '30 km 800 m';
  const w3Ok = w3Pick === '4 km 950 m';

  const hasMoreSanchiSteps = currentSlide === 3 && sanchiStep < SANCHI_STEPS.length - 1;
  const sanchiOptionsUnlocked = !hasMoreSanchiSteps || Boolean(w2Pick);
  const curSanchi = SANCHI_STEPS[Math.min(sanchiStep, SANCHI_STEPS.length - 1)];

  const cur4 = Q4_PAIRS[q4Idx];
  const cur4BigPick = q4Choice[cur4.id];
  const cur4DiffPick = q4DiffPick[cur4.id];
  const cur4BigOk = cur4BigPick === cur4.bigger;
  const cur4DiffOk = cur4DiffPick === cur4.diff;
  const cur4Ok = cur4BigOk && cur4DiffOk;

  const markDone = (s: number) => setCompletedSlides((p) => (p.includes(s) ? p : [...p, s]));

  const selectSlide = (s: number) => {
    if (tapTimerRef.current !== null) {
      window.clearTimeout(tapTimerRef.current);
      tapTimerRef.current = null;
    }
    setCurrentSlide(s);
    setShowClue(false);
    setShowAnswer(false);
  };

  const handleSanchiStageTap = () => {
    if (currentSlide !== 3) return;
    if (tapTimerRef.current !== null) {
      window.clearTimeout(tapTimerRef.current);
      tapTimerRef.current = null;
    }
    tapTimerRef.current = window.setTimeout(() => {
      tapTimerRef.current = null;
      setSanchiStep((s) => (s < SANCHI_STEPS.length - 1 ? s + 1 : s));
    }, 200);
  };

  const handleSanchiStageDoubleTap = () => {
    if (currentSlide !== 3) return;
    if (tapTimerRef.current !== null) {
      window.clearTimeout(tapTimerRef.current);
      tapTimerRef.current = null;
    }
    setSanchiStep((s) => Math.max(0, s - 1));
  };

  const handleReset = () => {
    setShowClue(false);
    setShowAnswer(false);
    if (currentSlide === 1) {
      setWordPicks({});
      setSanchiStep(0);
      setQ4Idx(0);
      setQ4Choice({});
      setQ4DiffPick({});
      setCompletedSlides([]);
    } else if (currentSlide >= 2 && currentSlide <= 4) {
      const qKey = currentSlide === 2 ? 'q1' : currentSlide === 3 ? 'q2' : 'q3';
      setWordPicks((p) => {
        const next = { ...p };
        delete next[qKey];
        return next;
      });
      if (currentSlide === 3) setSanchiStep(0);
      setCompletedSlides((p) => p.filter((s) => s !== currentSlide));
    } else if (currentSlide === 5) {
      setQ4Idx(0);
      setQ4Choice({});
      setQ4DiffPick({});
      setCompletedSlides((p) => p.filter((s) => s !== 5));
    }
  };

  const handleAction = () => {
    if (currentSlide === 1) {
      markDone(1);
      selectSlide(2);
    } else if (currentSlide === 3 && sanchiStep < SANCHI_STEPS.length - 1) {
      setSanchiStep((s) => s + 1);
    } else if (currentSlide < TOTAL_SLIDES) {
      markDone(currentSlide);
      selectSlide(currentSlide + 1);
    } else if (q4Idx < Q4_PAIRS.length - 1) {
      setQ4Idx((i) => i + 1);
    } else {
      markDone(5);
      markCompleted('page-12');
      nextTopic();
    }
  };

  const handlePrevious = () => {
    if (currentSlide === 3 && sanchiStep > 0) {
      setSanchiStep((s) => s - 1);
      return;
    }
    if (currentSlide === 5 && q4Idx > 0) {
      setQ4Idx((i) => i - 1);
      return;
    }
    if (currentSlide > 1) selectSlide(currentSlide - 1);
  };

  const clueText =
    currentSlide === 2
      ? tr('75 cm + 25 cm = 100 cm = 1 m, and 3 m + 2 m = 5 m.', '75 cm + 25 cm = 100 cm = 1 m, और 3 m + 2 m = 5 m।', '75 cm + 25 cm = 100 cm = 1 m, અને 3 m + 2 m = 5 m.')
      : currentSlide === 3
        ? tr('Borrow 1 km = 1,000 m: 47 km 1,700 m − 17 km 900 m.', '1 km = 1,000 m उधार लें: 47 km 1,700 m − 17 km 900 m।', '1 km = 1,000 m દસકો લો: 47 km 1,700 m − 17 km 900 m.')
        : currentSlide === 4
          ? tr('Add km + km and m + m: 300 m + 650 m = 950 m.', 'km में km और m में m जोड़ें: 300 m + 650 m = 950 m।', 'km માં km અને m માં m ઉમેરો: 300 m + 650 m = 950 m.')
          : tr(cur4.note.en, cur4.note.hi, cur4.note.gu);

  const answerText =
    currentSlide === 2
      ? '6 m'
      : currentSlide === 3
        ? '30 km 800 m'
        : currentSlide === 4
          ? '4 km 950 m'
          : `${cur4.bigger === 'left' ? cur4.left : cur4.right} is bigger by ${cur4.diff}`;

  const feedback =
    currentSlide === 1
      ? tr('Solve Q1–Q3 real-world word problems, then compare bigger lengths in Q4!', 'प्र.1–प्र.3 के यात्रा व लंबाई के सवाल हल करें, फिर प्र.4 में तुलना करें!', 'પ્ર.1–પ્ર.3 ના વ્યવહારુ દાખલા ઉકેલો, પછી પ્ર.4 માં સરખામણી કરો!')
      : currentSlide === 2
        ? w1Ok
          ? '3 m 75 cm + 2 m 25 cm = 6 m!'
          : w1Pick
            ? tr('Add 75 cm + 25 cm = 100 cm = 1 m first.', 'पहले 75 cm + 25 cm = 100 cm = 1 m जोड़ें।', 'પહેલાં 75 cm + 25 cm = 100 cm = 1 m ઉમેરો.')
            : tr('Pick Rani’s total ribbon length.', 'रानी के कुल रिबन की लंबाई चुनें।', 'રાનીની કુલ રિબનની લંબાઈ પસંદ કરો.')
        : currentSlide === 3
          ? w2Ok
            ? '48 km 700 m − 17 km 900 m = 30 km 800 m!'
            : w2Pick
              ? tr('47 km − 17 km = 30 km and 1,700 m − 900 m = 800 m.', '47 km − 17 km = 30 km और 1,700 m − 900 m = 800 m.', '47 km − 17 km = 30 km અને 1,700 m − 900 m = 800 m.')
              : hasMoreSanchiSteps
                ? tr('Tap stage or click Next Step to see how 1 km = 1,000 m is borrowed.', '1 km = 1,000 m कैसे उधार लेते हैं देखने के लिए टैप करें या Next Step दबाएँ।', '1 km = 1,000 m કેવી રીતે દસકો લેવાય તે જોવા ટૅપ કરો અથવા Next Step દબાવો.')
                : tr('Find the distance from the waterfall to Sanchi.', 'झरने से साँची की दूरी चुनें।', 'ધોધથી સાંચીનું અંતર પસંદ કરો.')
          : currentSlide === 4
            ? w3Ok
              ? '2 km 300 m + 2 km 650 m = 4 km 950 m!'
              : w3Pick
                ? tr('Add Section 1 and Section 2 carefully.', 'भाग 1 और भाग 2 की दूरियाँ ध्यान से जोड़ें।', 'ભાગ 1 અને ભાગ 2 નું અંતર ધ્યાનથી ઉમેરો.')
                : tr('Pick the total distance covered by the Gulmarg Gondola.', 'गुलमर्ग गोंडोला द्वारा तय कुल दूरी चुनें।', 'ગુલમર્ગ ગોંડોલાનું કુલ અંતર પસંદ કરો.')
            : cur4Ok
              ? tr(cur4.note.en, cur4.note.hi, cur4.note.gu)
              : (cur4BigPick && !cur4BigOk) || (cur4DiffPick && !cur4DiffOk)
                ? tr('Convert both values to the same unit first, then subtract.', 'पहले दोनों को एक ही इकाई में बदलें, फिर घटाएँ।', 'પહેલાં બંનેને એક જ એકમમાં ફેરવી બાદબાકી કરો.')
                : tr('First tap the bigger length, then select their exact difference.', 'पहले बड़ी लंबाई चुनें, फिर दोनों का अंतर चुनें।', 'પહેલાં મોટી લંબાઈ પસંદ કરો, પછી તફાવત ચૂંટો.');

  const curWordPick = currentSlide === 2 ? w1Pick : currentSlide === 3 ? w2Pick : w3Pick;
  const curWordOk = currentSlide === 2 ? w1Ok : currentSlide === 3 ? w2Ok : w3Ok;
  const isWordSlide = currentSlide === 2 || currentSlide === 4;

  const mascotMood =
    currentSlide === 1
      ? 'wave'
      : (isWordSlide && curWordOk) || (currentSlide === 3 && w2Ok) || (currentSlide === 5 && cur4Ok)
        ? 'dance'
        : (isWordSlide && curWordPick && !curWordOk) ||
            (currentSlide === 3 && w2Pick && !w2Ok) ||
            (currentSlide === 5 && ((cur4BigPick && !cur4BigOk) || (cur4DiffPick && !cur4DiffOk)))
          ? 'thinking'
          : 'curious';

  const feedbackTone =
    (isWordSlide && curWordOk) || (currentSlide === 3 && w2Ok) || (currentSlide === 5 && cur4Ok)
      ? 'success'
      : (isWordSlide && curWordPick && !curWordOk) ||
          (currentSlide === 3 && w2Pick && !w2Ok) ||
          (currentSlide === 5 && ((cur4BigPick && !cur4BigOk) || (cur4DiffPick && !cur4DiffOk)))
        ? 'error'
        : 'neutral';

  const actionLabel =
    currentSlide === 1
      ? tr('Start Activity', 'गतिविधि शुरू करें', 'પ્રવૃત્તિ શરૂ કરો')
      : hasMoreSanchiSteps
        ? tr('Next Step', 'अगला कदम', 'આગળનું પગલું')
        : currentSlide === 5 && q4Idx < Q4_PAIRS.length - 1
          ? tr('Next Pair', 'अगला जोड़ा', 'આગળની જોડી')
          : currentSlide < TOTAL_SLIDES
            ? tr('Next Slide', 'अगली स्लाइड', 'આગળની સ્લાઇડ')
            : tr('Next Page', 'अगला पृष्ठ', 'આગળનું પાનું');

  const maxV = Math.max(cur4.leftVal, cur4.rightVal);
  const leftPct = Math.max(18, Math.round((cur4.leftVal / maxV) * 100));
  const rightPct = Math.max(18, Math.round((cur4.rightVal / maxV) * 100));

  return (
    <LessonStage>
      <LessonTopBar
        sectionLabel="Let Us Do"
        partLabel="Word Problems Q1–Q4"
        subtitle={tr('Book p. 66', 'पृष्ठ 66', 'પાનું 66')}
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
          imageSrc="/images/vivek-express.jpg"
          imageAlt="Rani ribbon, Bhopal to Sanchi, Gulmarg Gondola, and comparing lengths"
          headline={tr('Word Problems Q1–Q4: Trips & Compare!', 'वार्तिक प्रश्न 1–4: यात्रा और तुलना!', 'વ્યવહારુ દાખલા 1–4: મુસાફરી અને સરખામણી!')}
          body={tr(
            'Solve Rani’s ribbon, Bhopal–Sanchi, and Gulmarg Gondola in order, then pick the bigger length and difference in Q4!',
            'क्रम से रानी का रिबन, भोपाल–साँची और गुलमर्ग गोंडोला हल करें, फिर प्र.4 में बड़ी लंबाई पहचानें!',
            'ક્રમ મુજબ રાનીની રિબન, ભોપાલ–સાંચી અને ગુલમર્ગ ગોંડોલા ઉકેલો, પછી પ્ર.4 માં મોટી લંબાઈ શોધો!'
          )}
          highlightNote="Let Us Do · Q1–Q4"
        />
      )}

      {/* Slide 2: Q1 Rani's Ribbon */}
      {currentSlide === 2 && (
        <>
          <QuestionHeader>
            {tr(
              'Question 1 · Rani has two red-coloured ribbon rolls: 3 m 75 cm and 2 m 25 cm. How much ribbon does she have?',
              'प्रश्न 1 · रानी के पास 3 m 75 cm और 2 m 25 cm के दो लाल रिबन हैं। उसके पास कुल कितना रिबन है?',
              'પ્રશ્ન 1 · રાની પાસે 3 m 75 cm અને 2 m 25 cm ની બે લાલ રિબન છે. કુલ કેટલી રિબન છે?'
            )}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex items-center justify-center px-6" data-no-tap="true">
            <div className="w-full max-w-[1060px] grid grid-cols-12 gap-8 items-center">
              <div className="col-span-6 flex items-center justify-center">
                <RaniRibbonScene solved={w1Ok} lang={lang} />
              </div>

              <div className="col-span-6 flex flex-col gap-5 tabular-nums">
                {/* Open Column Helper */}
                <div className="w-full max-w-[300px] mx-auto grid grid-cols-3 gap-1.5 text-center select-none">
                  <div />
                  <div className="text-xs font-bold text-indigo-700">m</div>
                  <div className="text-xs font-bold text-rose-700">cm</div>

                  <div />
                  <div className="text-2xl font-bold text-slate-900">3</div>
                  <div className="text-2xl font-bold text-slate-900">75</div>

                  <div className="text-2xl font-bold text-slate-500">+</div>
                  <div className="text-2xl font-bold text-slate-900">2</div>
                  <div className="text-2xl font-bold text-slate-900">25</div>

                  <div className="col-span-3 h-[2px] bg-slate-800 rounded-full my-0.5" />

                  <div />
                  <div className={`text-2xl font-extrabold ${w1Ok ? 'text-emerald-700' : 'text-slate-400'}`}>
                    {w1Ok ? '6' : '3+2 (+1)'}
                  </div>
                  <div className={`text-2xl font-extrabold ${w1Ok ? 'text-emerald-700' : 'text-amber-700'}`}>
                    {w1Ok ? '00' : '100 = 1 m'}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  {['5 m', '6 m', '5 m 50 cm', '6 m 25 cm'].map((opt) => {
                    const isPicked = w1Pick === opt;
                    const isCorrect = opt === '6 m';
                    let style = 'bg-white border-slate-200 text-slate-900 hover:border-blue-400 hover:bg-blue-50/50';
                    if (isPicked && isCorrect) style = 'bg-emerald-500 border-emerald-600 text-white';
                    else if (isPicked && !isCorrect) style = 'bg-rose-500 border-rose-600 text-white';

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setWordPicks((p) => ({ ...p, q1: opt }));
                          if (isCorrect) markDone(2);
                        }}
                        className={`py-4 px-5 rounded-2xl border-2 font-bold text-xl cursor-pointer transition-colors flex items-center justify-between ${style}`}
                      >
                        <span>{opt}</span>
                        {isPicked && isCorrect && <Check size={20} />}
                        {isPicked && !isCorrect && <X size={20} />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Slide 3: Q2 Bhopal to Sanchi with Scenic Map + Borrow Micro-Steps */}
      {currentSlide === 3 && (
        <>
          <QuestionHeader>
            {tr(
              'Question 2 · Bhopal to Sanchi is 48 km 700 m. Bhadbhada Ghat waterfall is 17 km 900 m from Bhopal. How far is Sanchi from the waterfall?',
              'प्रश्न 2 · भोपाल से साँची 48 km 700 m है। भदभदा घाट झरना भोपाल से 17 km 900 m दूर है। झरने से साँची कितनी दूर है?',
              'પ્રશ્ન 2 · ભોપાલથી સાંચી 48 km 700 m છે. ભદભદા ઘાટ ધોધ ભોપાલથી 17 km 900 m દૂર છે. ધોધથી સાંચી કેટલું દૂર?'
            )}
          </QuestionHeader>
          <div
            className="flex-1 min-h-0 flex flex-col items-center justify-center gap-3 px-6 cursor-pointer"
            data-no-tap="true"
            onClick={handleSanchiStageTap}
            onDoubleClick={handleSanchiStageDoubleTap}
          >
            <BhopalSanchiMap solved={w2Ok} lang={lang} />

            <div className="w-full max-w-[1040px] grid grid-cols-12 gap-8 items-center">
              {/* Open km | m Borrow Column Layout */}
              <div className="col-span-6 flex flex-col items-center gap-2 select-none tabular-nums">
                <div
                  className="w-full max-w-[340px] flex items-center justify-between border-b border-slate-300/70 pb-1.5"
                  onClick={(e) => e.stopPropagation()}
                  onDoubleClick={(e) => e.stopPropagation()}
                >
                  <span className="text-xs font-semibold text-slate-600">
                    {tr('Tap = next · Double-tap = back', 'टैप = आगे · डबल-टैप = पीछे', 'ટૅપ = આગળ · ડબલ-ટૅપ = પાછળ')}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {SANCHI_STEPS.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setSanchiStep(i)}
                        className={`w-6 h-6 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                          i === sanchiStep
                            ? 'bg-blue-600 text-white'
                            : i < sanchiStep
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : 'bg-white text-slate-500 border border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {i + 1}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="w-full max-w-[310px] grid grid-cols-3 gap-1.5 text-center">
                  <div />
                  <div className="text-xs font-bold text-indigo-700">km</div>
                  <div className="text-xs font-bold text-sky-700">m</div>

                  <div />
                  <div className="h-6 flex items-end justify-center">
                    {curSanchi.borrows && (
                      <motion.span initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="text-base font-extrabold text-blue-600">
                        47
                      </motion.span>
                    )}
                  </div>
                  <div className="h-6 flex items-end justify-center">
                    {curSanchi.borrows && (
                      <motion.span initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="text-base font-extrabold text-rose-600">
                        1,700
                      </motion.span>
                    )}
                  </div>

                  <div />
                  <div className="relative h-9 flex items-center justify-center text-2xl font-bold text-slate-900">
                    <span className={curSanchi.borrows ? 'text-slate-400' : ''}>48</span>
                    {curSanchi.borrows && (
                      <span aria-hidden="true" className="absolute w-9 h-[2px] bg-rose-500 -rotate-[22deg]" />
                    )}
                  </div>
                  <div className="relative h-9 flex items-center justify-center text-2xl font-bold text-slate-900">
                    <span className={curSanchi.borrows ? 'text-slate-400' : ''}>700</span>
                    {curSanchi.borrows && (
                      <span aria-hidden="true" className="absolute w-11 h-[2px] bg-rose-500 -rotate-[22deg]" />
                    )}
                  </div>

                  <div className="h-9 flex items-center justify-center text-2xl font-bold text-slate-500">−</div>
                  <div className="h-9 flex items-center justify-center text-2xl font-bold text-slate-800">17</div>
                  <div className="h-9 flex items-center justify-center text-2xl font-bold text-slate-800">900</div>

                  <div className="col-span-3 h-[2px] bg-slate-800 rounded-full my-0.5" />

                  <div />
                  <div className={`h-9 rounded-lg border-2 flex items-center justify-center text-xl font-bold ${w2Ok ? 'bg-emerald-50 border-emerald-500 text-emerald-700' : 'border-slate-300 border-dashed text-slate-400'}`}>
                    {w2Ok ? '30' : '?'}
                  </div>
                  <div className={`h-9 rounded-lg border-2 flex items-center justify-center text-xl font-bold ${w2Ok ? 'bg-emerald-50 border-emerald-500 text-emerald-700' : curSanchi.mSolved ? 'bg-blue-50 border-blue-400 text-blue-800' : 'border-slate-300 border-dashed text-slate-400'}`}>
                    {w2Ok || curSanchi.mSolved ? '800' : '?'}
                  </div>
                </div>

                <p className="text-xs font-semibold text-slate-700 text-center">
                  {pick(lang, curSanchi.caption.en, curSanchi.caption.hi, curSanchi.caption.gu)}
                </p>
              </div>

              <div
                className="col-span-6 flex items-center"
                onClick={(e) => e.stopPropagation()}
                onDoubleClick={(e) => e.stopPropagation()}
              >
                {sanchiOptionsUnlocked ? (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full grid grid-cols-2 gap-3.5 tabular-nums"
                  >
                    {['30 km 800 m', '31 km 200 m', '30 km 200 m', '66 km 600 m'].map((opt) => {
                      const isPicked = w2Pick === opt;
                      const isCorrect = opt === '30 km 800 m';
                      let style = 'bg-white border-slate-200 text-slate-900 hover:border-blue-400 hover:bg-blue-50/50';
                      if (isPicked && isCorrect) style = 'bg-emerald-500 border-emerald-600 text-white';
                      else if (isPicked && !isCorrect) style = 'bg-rose-500 border-rose-600 text-white';

                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setWordPicks((p) => ({ ...p, q2: opt }));
                            if (isCorrect) markDone(3);
                          }}
                          className={`py-4 px-5 rounded-2xl border-2 font-bold text-xl cursor-pointer transition-colors flex items-center justify-between ${style}`}
                        >
                          <span>{opt}</span>
                          {isPicked && isCorrect && <Check size={20} />}
                          {isPicked && !isCorrect && <X size={20} />}
                        </button>
                      );
                    })}
                  </motion.div>
                ) : (
                  <div className="w-full text-center text-sm font-semibold text-slate-500">
                    {tr('Complete all 3 borrow steps on the left to unlock answer choices.', 'उत्तर विकल्प खोलने के लिए बाईं ओर के 3 कदम पूरे करें।', 'જવાબ વિકલ્પો ખોલવા માટે ડાબી બાજુનાં 3 પગલાં પૂરાં કરો.')}
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Slide 4: Q3 Gulmarg Gondola */}
      {currentSlide === 4 && (
        <>
          <QuestionHeader>
            {tr(
              'Question 3 · Gulmarg Gondola covers 2 km 300 m in Section 1 and 2 km 650 m in Section 2. What is the total distance?',
              'प्रश्न 3 · गुलमर्ग गोंडोला पहले भाग में 2 km 300 m और दूसरे भाग में 2 km 650 m चलती है। कुल दूरी कितनी है?',
              'પ્રશ્ન 3 · ગુલમર્ગ ગોંડોલા પહેલા ભાગમાં 2 km 300 m અને બીજામાં 2 km 650 m જાય છે. કુલ અંતર કેટલું?'
            )}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex items-center justify-center px-6" data-no-tap="true">
            <div className="w-full max-w-[1060px] grid grid-cols-12 gap-8 items-center">
              <div className="col-span-6 flex items-center justify-center">
                <GulmargGondolaScene solved={w3Ok} lang={lang} />
              </div>

              <div className="col-span-6 flex flex-col gap-5 tabular-nums">
                {/* Open Column Breakdown */}
                <div className="w-full max-w-[300px] mx-auto grid grid-cols-3 gap-1.5 text-center select-none">
                  <div />
                  <div className="text-xs font-bold text-indigo-700">km</div>
                  <div className="text-xs font-bold text-amber-700">m</div>

                  <div />
                  <div className="text-2xl font-bold text-slate-900">2</div>
                  <div className="text-2xl font-bold text-slate-900">300</div>

                  <div className="text-2xl font-bold text-slate-500">+</div>
                  <div className="text-2xl font-bold text-slate-900">2</div>
                  <div className="text-2xl font-bold text-slate-900">650</div>

                  <div className="col-span-3 h-[2px] bg-slate-800 rounded-full my-0.5" />

                  <div />
                  <div className={`text-2xl font-extrabold ${w3Ok ? 'text-emerald-700' : 'text-slate-400'}`}>
                    {w3Ok ? '4' : '?'}
                  </div>
                  <div className={`text-2xl font-extrabold ${w3Ok ? 'text-emerald-700' : 'text-slate-400'}`}>
                    {w3Ok ? '950' : '?'}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  {['4 km 850 m', '4 km 950 m', '5 km 50 m', '3 km 950 m'].map((opt) => {
                    const isPicked = w3Pick === opt;
                    const isCorrect = opt === '4 km 950 m';
                    let style = 'bg-white border-slate-200 text-slate-900 hover:border-blue-400 hover:bg-blue-50/50';
                    if (isPicked && isCorrect) style = 'bg-emerald-500 border-emerald-600 text-white';
                    else if (isPicked && !isCorrect) style = 'bg-rose-500 border-rose-600 text-white';

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setWordPicks((p) => ({ ...p, q3: opt }));
                          if (isCorrect) markDone(4);
                        }}
                        className={`py-4 px-5 rounded-2xl border-2 font-bold text-xl cursor-pointer transition-colors flex items-center justify-between ${style}`}
                      >
                        <span>{opt}</span>
                        {isPicked && isCorrect && <Check size={20} />}
                        {isPicked && !isCorrect && <X size={20} />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Slide 5: Q4 Compare Bigger Length & Difference */}
      {currentSlide === 5 && (
        <>
          <QuestionHeader>
            {tr(
              `Q4 (${String.fromCharCode(97 + q4Idx)}): Circle the bigger length and find the difference:`,
              `प्र.4 (${String.fromCharCode(97 + q4Idx)}): कौन-सी लंबाई बड़ी है और कितनी अधिक है?`,
              `પ્ર.4 (${String.fromCharCode(97 + q4Idx)}): કઈ લંબાઈ મોટી છે અને કેટલી વધુ છે?`
            )}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4 px-6" data-no-tap="true">
            {/* Underlined Selector Tabs (Zero Pills) */}
            <div className="flex items-center gap-5 border-b border-slate-200 pb-1 tabular-nums">
              {Q4_PAIRS.map((p, i) => {
                const solved = q4Choice[p.id] === p.bigger && q4DiffPick[p.id] === p.diff;
                const active = q4Idx === i;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setQ4Idx(i)}
                    className={`pb-1.5 text-sm font-bold border-b-2 cursor-pointer transition-colors ${
                      active
                        ? 'border-blue-600 text-blue-700'
                        : solved
                          ? 'border-emerald-500 text-emerald-700'
                          : 'border-transparent text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    ({String.fromCharCode(97 + i)}) {solved ? '✓' : ''}
                  </button>
                );
              })}
            </div>

            <div className="text-xs font-semibold text-slate-500 tabular-nums">
              {tr('Conversion rule:', 'रूपांतरण नियम:', 'ફેરવવાનો નિયમ:')} {cur4.rule}
            </div>

            <div className="w-full max-w-4xl space-y-5 tabular-nums">
              <div className="grid grid-cols-2 gap-6">
                {(['left', 'right'] as const).map((side) => {
                  const label = side === 'left' ? cur4.left : cur4.right;
                  const conv = side === 'left' ? cur4.leftConv : cur4.rightConv;
                  const pct = side === 'left' ? leftPct : rightPct;
                  const picked = cur4BigPick === side;
                  const isRight = cur4.bigger === side;
                  return (
                    <button
                      key={side}
                      type="button"
                      onClick={() => setQ4Choice((p) => ({ ...p, [cur4.id]: side }))}
                      className={`p-5 rounded-2xl border-2 text-left cursor-pointer transition-colors space-y-3 ${
                        picked && isRight
                          ? 'bg-emerald-500 border-emerald-600 text-white'
                          : picked && !isRight
                            ? 'bg-rose-500 border-rose-600 text-white'
                            : 'bg-white border-slate-200 text-slate-900 hover:border-blue-400 hover:bg-blue-50/40'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-2xl font-bold">{label}</span>
                        <span className={`text-xs font-semibold ${picked ? 'text-white/90' : 'text-slate-500'}`}>
                          {cur4Ok ? `= ${conv}` : tr('Tap if bigger', 'बड़ी हो तो चुनें', 'મોટી હોય તો પસંદ કરો')}
                        </span>
                      </div>
                      {/* Visual Ruler Tape Strip */}
                      <div className="w-full h-4 rounded-md bg-black/10 overflow-hidden relative">
                        <div
                          className={`h-full rounded-md transition-all ${
                            picked ? 'bg-white/85' : side === 'left' ? 'bg-indigo-500' : 'bg-amber-500'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2.5 text-center">
                <div className="text-sm font-semibold text-slate-700">{tr('How much bigger? (Difference)', 'कितना अधिक है? (अंतर)', 'કેટલું વધુ છે? (તફાવત)')}</div>
                <div className="grid grid-cols-4 gap-3">
                  {cur4.diffOpts.map((opt) => {
                    const picked = cur4DiffPick === opt;
                    const isRight = opt === cur4.diff;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setQ4DiffPick((p) => {
                            const nextDiff = { ...p, [cur4.id]: opt };
                            if (Q4_PAIRS.every((pair) => q4Choice[pair.id] === pair.bigger && nextDiff[pair.id] === pair.diff)) {
                              markDone(5);
                              markCompleted('page-12');
                            }
                            return nextDiff;
                          });
                        }}
                        className={`py-3.5 px-4 rounded-2xl border-2 font-bold text-lg cursor-pointer transition-colors flex items-center justify-center gap-1.5 ${
                          picked && isRight
                            ? 'bg-emerald-500 border-emerald-600 text-white'
                            : picked && !isRight
                              ? 'bg-rose-500 border-rose-600 text-white'
                              : 'bg-white border-slate-200 text-slate-900 hover:border-blue-400 hover:bg-blue-50/40'
                        }`}
                      >
                        <span>{opt}</span>
                        {picked && isRight && <Check size={18} />}
                        {picked && !isRight && <X size={18} />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <StepDots total={Q4_PAIRS.length} current={q4Idx} onSelect={setQ4Idx} />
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
