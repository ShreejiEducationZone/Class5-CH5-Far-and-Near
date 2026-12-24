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
} from '../ui/LessonStage';

// Slide 1: Intro
// Slides 2..6: Let Us Estimate (5 Real-World Estimation Visuals with Reference Benchmarks + Quick Sense Check — Book p. 68)
// Slide 7: Let Us Explore (Aligned Inches & Centimetres Dual Classroom Ruler: 1 in = 2 cm 5 mm, 12 in = 1 ft = 30 cm — Book p. 68)
const TOTAL_SLIDES = 7;

interface EstOption {
  label: string;
  sub: LText;
  correct?: boolean;
}

interface EstItem {
  id: 'house' | 'pole' | 'building' | 'tree' | 'pool';
  title: LText;
  est: string;
  knownRef: LText;
  howToCount: LText;
  options: EstOption[];
}

const EST_ITEMS: EstItem[] = [
  {
    id: 'house',
    title: { en: 'Single-Storeyed House', hi: 'एक मंज़िला घर', gu: 'એક માળનું ઘર' },
    est: 'About 4 m',
    knownRef: {
      en: 'Known clue: A house door is about 2 m tall.',
      hi: 'जाना-पहचाना माप: घर का दरवाज़ा लगभग 2 m ऊँचा होता है।',
      gu: 'જાણીતું માપ: ઘરનો દરવાજો આશરે 2 m ઊંચો હોય છે.',
    },
    howToCount: {
      en: 'The roof reaches about 2 doorways high → 2 m + 2 m = 4 m!',
      hi: 'छत तक लगभग 2 दरवाज़े समाते हैं → 2 m + 2 m = 4 m!',
      gu: 'છાપરા સુધી આશરે 2 દરવાજા સમાય છે → 2 m + 2 m = 4 m!',
    },
    options: [
      { label: '40 cm', sub: { en: 'School bag size', hi: 'बस्ते जितना', gu: 'દફતર જેવડું' } },
      { label: 'About 4 m', sub: { en: '2 doorways tall', hi: '2 दरवाज़ों जितना', gu: '2 દરવાજા જેટલું' }, correct: true },
      { label: '400 m', sub: { en: '4 running tracks', hi: '4 मैदान जितना', gu: '4 મેદાન જેટલું' } },
    ],
  },
  {
    id: 'pole',
    title: { en: 'Electric Pole', hi: 'बिजली का खंभा', gu: 'વીજળીનો થાંભલો' },
    est: 'About 9 m',
    knownRef: {
      en: 'Known clue: A 1-storey house is about 4 m tall.',
      hi: 'जाना-पहचाना माप: एक मंज़िला घर लगभग 4 m ऊँचा होता है।',
      gu: 'જાણીતું માપ: એક માળનું ઘર આશરે 4 m ઊંચું હોય છે.',
    },
    howToCount: {
      en: 'About 2 houses stacked + wire arm → 4 m + 4 m + 1 m ≈ 9 m!',
      hi: 'लगभग 2 घर ऊपर-नीचे + ऊपर का हिस्सा → 4 + 4 + 1 ≈ 9 m!',
      gu: 'આશરે 2 ઘર ઉપર-નીચે + ઉપરનો ભાગ → 4 + 4 + 1 ≈ 9 m!',
    },
    options: [
      { label: '90 cm', sub: { en: 'Study desk height', hi: 'मेज़ जितना', gu: 'ટેબલ જેટલો' } },
      { label: 'About 9 m', sub: { en: 'Over 2 houses tall', hi: '2 घरों से ऊँचा', gu: '2 ઘરથી ઊંચો' }, correct: true },
      { label: '9 km', sub: { en: 'A whole town road', hi: 'पूरे शहर की सड़क', gu: 'આખા શહેરનો રસ્તો' } },
    ],
  },
  {
    id: 'building',
    title: { en: 'Tallest Building Nearby', hi: 'आस-पास की सबसे ऊँची इमारत', gu: 'આસપાસની સૌથી ઊંચી ઇમારત' },
    est: 'About 15 m',
    knownRef: {
      en: 'Known clue: 1 floor of a building is about 3 m high.',
      hi: 'जाना-पहचाना माप: इमारत की 1 मंज़िल लगभग 3 m ऊँची होती है।',
      gu: 'જાણીતું માપ: ઇમારતનો 1 માળ આશરે 3 m ઊંચો હોય છે.',
    },
    howToCount: {
      en: 'Count the 5 floors: 3 + 3 + 3 + 3 + 3 = 15 m!',
      hi: '5 मंज़िलें गिनें: 3 + 3 + 3 + 3 + 3 = 15 m!',
      gu: '5 માળ ગણો: 3 + 3 + 3 + 3 + 3 = 15 m!',
    },
    options: [
      { label: '150 cm', sub: { en: 'Student height', hi: 'बच्चे की लंबाई', gu: 'બાળકની ઊંચાઈ' } },
      { label: 'About 15 m', sub: { en: '5 floors × 3 m', hi: '5 मंज़िल × 3 m', gu: '5 માળ × 3 m' }, correct: true },
      { label: '15 km', sub: { en: 'Train distance', hi: 'ट्रेन की दूरी', gu: 'ટ્રેનનું અંતર' } },
    ],
  },
  {
    id: 'tree',
    title: { en: 'Tallest Tree Nearby', hi: 'आस-पास का सबसे ऊँचा पेड़', gu: 'આસપાસનું સૌથી ઊંચું ઝાડ' },
    est: 'About 15 m',
    knownRef: {
      en: 'Known clue: The nearby electric pole is 9 m tall.',
      hi: 'जाना-पहचाना माप: पास का बिजली का खंभा 9 m ऊँचा है।',
      gu: 'જાણીતું માપ: પાસેનો વીજળીનો થાંભલો 9 m ઊંચો છે.',
    },
    howToCount: {
      en: 'The tree rises ~6 m higher than the 9 m pole → 9 + 6 = 15 m!',
      hi: 'पेड़ खंभे (9 m) से ~6 m और ऊँचा है → 9 + 6 = 15 m!',
      gu: 'ઝાડ થાંભલા (9 m) કરતાં ~6 m વધુ ઊંચું છે → 9 + 6 = 15 m!',
    },
    options: [
      { label: '2 m', sub: { en: 'Classroom door', hi: 'दरवाज़े जितना', gu: 'દરવાજા જેટલું' } },
      { label: 'About 15 m', sub: { en: 'Taller than 9 m pole', hi: '9 m खंभे से ऊँचा', gu: '9 m થાંભલાથી ઊંચું' }, correct: true },
      { label: '500 m', sub: { en: 'Half a kilometre', hi: 'आधा किलोमीटर', gu: 'અડધો કિલોમીટર' } },
    ],
  },
  {
    id: 'pool',
    title: { en: 'Swimming Pool vs Deep Well', hi: 'स्विमिंग पूल बनाम गहरा कुआँ', gu: 'સ્વિમિંગ પૂલ વિરુદ્ધ ઊંડો કૂવો' },
    est: 'Pool ~2 m · Well ~20 m',
    knownRef: {
      en: 'Known clue: An adult standing is ~1.7 m tall; a well bucket rope is ~20 m.',
      hi: 'जाना-पहचाना माप: एक बड़ा व्यक्ति ~1.7 m लंबा है; कुएँ की रस्सी ~20 m!',
      gu: 'જાણીતું માપ: મોટી વ્યક્તિ ~1.7 m ઊંચી; કૂવાનું દોરડું ~20 m!',
    },
    howToCount: {
      en: 'A pool is a bit deeper than a person (~2 m), while a well needs a ~20 m rope!',
      hi: 'पूल इंसान से थोड़ा गहरा (~2 m) और कुआँ ~20 m गहरा होता है!',
      gu: 'પૂલ માણસ કરતાં થોડો ઊંડો (~2 m) અને કૂવો ~20 m ઊંડો હોય!',
    },
    options: [
      { label: 'Pool 20 cm · Well 2 m', sub: { en: 'Too shallow!', hi: 'बहुत उथला!', gu: 'બહુ છીછરું!' } },
      { label: 'Pool ~2 m · Well ~20 m', sub: { en: 'Sensible real depth!', hi: 'बिल्कुल सही गहराई!', gu: 'એકદમ સાચી ઊંડાઈ!' }, correct: true },
      { label: 'Pool 2 km · Well 20 km', sub: { en: 'Ocean deep!', hi: 'समुद्र जितना!', gu: 'દરિયા જેટલું!' } },
    ],
  },
];

/* -------------------------------------------------------------------------- */
/*  Rich Benchmark-Comparison Vector Scenes for Slides 2–6                    */
/* -------------------------------------------------------------------------- */
const EstimateBenchmarkScene: React.FC<{ id: EstItem['id']; revealed: boolean; lang: 'en' | 'hi' | 'gu' }> = ({ id, revealed, lang }) => {
  const tr = (en: string, hi: string, gu: string) =>
    lang === 'hi' ? hi : lang === 'gu' ? gu : en;

  if (id === 'house') {
    return (
      <svg viewBox="0 0 430 300" className="w-full max-w-[440px] h-auto select-none">
        <ellipse cx="210" cy="272" rx="185" ry="14" fill="#DCFCE7" />
        {/* House Body + Red Roof */}
        <rect x="64" y="136" width="210" height="134" rx="8" fill="#FEF3C7" stroke="#D97706" strokeWidth="3.5" />
        <polygon points="46,142 169,56 292,142" fill="#EF4444" stroke="#B91C1C" strokeWidth="3.5" strokeLinejoin="round" />
        {/* Doorway (2 m Reference) */}
        <rect x="142" y="190" width="46" height="80" rx="4" fill="#92400E" />
        <circle cx="179" cy="232" r="3.5" fill="#FDE047" />
        {/* Windows */}
        <rect x="86" y="164" width="38" height="36" rx="4" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2.5" />
        <rect x="214" y="164" width="38" height="36" rx="4" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2.5" />

        {/* Visual Stacked Doorway Comparison (2 m + 2 m = 4 m) */}
        <g transform="translate(312, 0)">
          {/* Bottom 2m block (Doorway height) */}
          <rect x="0" y="190" width="48" height="80" rx="5" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2.5" />
          <text x="24" y="234" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1D4ED8" style={{ fontVariantNumeric: 'tabular-nums' }}>
            2 m
          </text>
          {/* Top 2m ghost doorway block */}
          <rect x="0" y="110" width="48" height="78" rx="5" fill={revealed ? '#ECFDF5' : '#F8FAFC'} stroke={revealed ? '#059669' : '#64748B'} strokeWidth="2.5" strokeDasharray="5 4" />
          <text x="24" y="154" textAnchor="middle" fontSize="13" fontWeight="800" fill={revealed ? '#047857' : '#475569'} style={{ fontVariantNumeric: 'tabular-nums' }}>
            + 2 m
          </text>
          <text x="58" y="234" fontSize="11.5" fontWeight="700" fill="#1D4ED8">{tr('Door', 'दरवाज़ा', 'દરવાજો')}</text>
          <text x="58" y="154" fontSize="11.5" fontWeight="700" fill={revealed ? '#047857' : '#475569'}>{tr('Roof', 'छत', 'છાપરું')}</text>

          {/* Total Vertical Span */}
          <line x1="-12" y1="58" x2="54" y2="58" stroke="#0F172A" strokeWidth="2" strokeDasharray="4 4" />
          <text x="24" y="48" textAnchor="middle" fontSize="16" fontWeight="800" fill={revealed ? '#047857' : '#0F172A'} style={{ fontVariantNumeric: 'tabular-nums' }}>
            {revealed ? '≈ 4 m' : '?'}
          </text>
        </g>
      </svg>
    );
  }

  if (id === 'pole') {
    return (
      <svg viewBox="0 0 430 300" className="w-full max-w-[440px] h-auto select-none">
        <ellipse cx="215" cy="272" rx="185" ry="14" fill="#DCFCE7" />
        {/* Reference House 1 (Bottom 4m) */}
        <rect x="44" y="196" width="94" height="74" rx="5" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
        <polygon points="34,198 91,158 148,198" fill="#EF4444" stroke="#B91C1C" strokeWidth="2.5" />
        <text x="91" y="238" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#92400E" style={{ fontVariantNumeric: 'tabular-nums' }}>
          4 m
        </text>
        {/* Ghost Stacked House 2 (+4m) */}
        <rect x="44" y="106" width="94" height="52" rx="5" fill="#FEF3C7" fillOpacity="0.45" stroke="#D97706" strokeWidth="2" strokeDasharray="5 4" />
        <polygon points="34,108 91,72 148,108" fill="#FCA5A5" fillOpacity="0.45" stroke="#B91C1C" strokeWidth="2" strokeDasharray="5 4" />
        <text x="91" y="138" textAnchor="middle" fontSize="13" fontWeight="800" fill="#B45309" style={{ fontVariantNumeric: 'tabular-nums' }}>
          + 4 m
        </text>

        {/* Tall Electric Pole with Cross-Arms & Wires */}
        <rect x="234" y="34" width="16" height="236" rx="4" fill="#64748B" stroke="#334155" strokeWidth="2.5" />
        <rect x="196" y="56" width="92" height="9" rx="3" fill="#475569" />
        <rect x="204" y="88" width="76" height="8" rx="3" fill="#475569" />
        {/* Ceramic Insulators */}
        {[204, 242, 280].map((ix) => (
          <circle key={ix} cx={ix} cy="52" r="4" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.5" />
        ))}
        <path d="M 204 52 Q 165 68 125 56" fill="none" stroke="#334155" strokeWidth="2" />
        <path d="M 280 52 Q 320 68 360 56" fill="none" stroke="#334155" strokeWidth="2" />

        {/* Total Height Measurement Line */}
        <line x1="336" y1="36" x2="336" y2="270" stroke={revealed ? '#059669' : '#0F172A'} strokeWidth="3" strokeDasharray="6 4" />
        <text x="348" y="156" fontSize="17" fontWeight="800" fill={revealed ? '#047857' : '#0F172A'} style={{ fontVariantNumeric: 'tabular-nums' }}>
          {revealed ? '≈ 9 m' : '?'}
        </text>
      </svg>
    );
  }

  if (id === 'building') {
    return (
      <svg viewBox="0 0 430 300" className="w-full max-w-[440px] h-auto select-none">
        <ellipse cx="215" cy="274" rx="170" ry="13" fill="#CBD5E1" />
        {/* 5-Storey Apartment / Office Building */}
        <rect x="92" y="34" width="156" height="238" rx="8" fill="#E0F2FE" stroke="#0284C7" strokeWidth="3.5" />
        {[0, 1, 2, 3, 4].map((floor) => {
          const y = 46 + floor * 44;
          const floorNum = 5 - floor;
          return (
            <g key={floor} transform={`translate(0, ${y})`}>
              <rect x="110" y="0" width="32" height="26" rx="4" fill="#38BDF8" />
              <rect x="154" y="0" width="32" height="26" rx="4" fill="#38BDF8" />
              <rect x="198" y="0" width="32" height="26" rx="4" fill="#38BDF8" />
              <line x1="92" y1="36" x2="248" y2="36" stroke="#7DD3FC" strokeWidth="2" />
              {/* Per-Floor 3 m Tag */}
              <line x1="256" y1="14" x2="274" y2="14" stroke="#0284C7" strokeWidth="2" />
              <text x="282" y="19" fontSize="13.5" fontWeight="800" fill="#0369A1" style={{ fontVariantNumeric: 'tabular-nums' }}>
                {tr(`Floor ${floorNum}: +3 m`, `मंज़िल ${floorNum}: +3 m`, `માળ ${floorNum}: +3 m`)}
              </text>
            </g>
          );
        })}
        <text x="170" y="23" textAnchor="middle" fontSize="15.5" fontWeight="800" fill={revealed ? '#047857' : '#0F172A'} style={{ fontVariantNumeric: 'tabular-nums' }}>
          {revealed ? '5 × 3 m = 15 m' : '5 × 3 m = ?'}
        </text>
      </svg>
    );
  }

  if (id === 'tree') {
    return (
      <svg viewBox="0 0 430 300" className="w-full max-w-[440px] h-auto select-none">
        <ellipse cx="215" cy="272" rx="180" ry="14" fill="#DCFCE7" />
        {/* Reference Electric Pole (9 m) on Left */}
        <rect x="74" y="132" width="12" height="138" rx="3" fill="#64748B" stroke="#334155" strokeWidth="2" />
        <rect x="52" y="146" width="56" height="7" rx="2" fill="#475569" />
        <line x1="86" y1="132" x2="290" y2="132" stroke="#64748B" strokeWidth="2" strokeDasharray="5 4" />
        <text x="80" y="122" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#475569" style={{ fontVariantNumeric: 'tabular-nums' }}>
          {tr('Pole = 9 m', 'खंभा = 9 m', 'થાંભલો = 9 m')}
        </text>

        {/* Tall Banyan/Neem Tree */}
        <rect x="220" y="150" width="32" height="120" rx="6" fill="#78350F" />
        <g transform="translate(236, 152)">
          <motion.g animate={{ rotate: [-1.2, 1.2, -1.2] }} transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}>
            <circle cx="0" cy="-56" r="60" fill="#15803D" />
            <circle cx="-40" cy="-34" r="38" fill="#16A34A" />
            <circle cx="40" cy="-34" r="38" fill="#22C55E" />
          </motion.g>
        </g>

        {/* Extra height above pole */}
        <line x1="336" y1="36" x2="336" y2="270" stroke={revealed ? '#059669' : '#0F172A'} strokeWidth="3" strokeDasharray="6 4" />
        <text x="348" y="92" fontSize="13.5" fontWeight="800" fill="#15803D" style={{ fontVariantNumeric: 'tabular-nums' }}>+ 6 m</text>
        <text x="348" y="206" fontSize="13.5" fontWeight="800" fill="#475569" style={{ fontVariantNumeric: 'tabular-nums' }}>9 m</text>
        <text x="348" y="152" fontSize="16" fontWeight="800" fill={revealed ? '#047857' : '#0F172A'} style={{ fontVariantNumeric: 'tabular-nums' }}>
          {revealed ? '≈ 15 m' : '?'}
        </text>
      </svg>
    );
  }

  /* Pool vs Well Split Visual */
  return (
    <svg viewBox="0 0 430 300" className="w-full max-w-[440px] h-auto select-none">
      {/* Left: Swimming Pool (~2 m) */}
      <text x="100" y="34" textAnchor="middle" fontSize="14.5" fontWeight="800" fill="#0369A1">
        {tr('Swimming Pool', 'स्विमिंग पूल', 'સ્વિમિંગ પૂલ')}
      </text>
      <rect x="26" y="138" width="148" height="72" rx="8" fill="#E0F2FE" stroke="#0284C7" strokeWidth="3" />
      <rect x="30" y="150" width="140" height="56" rx="4" fill="#38BDF8" opacity="0.7" />
      {/* Person standing inside pool to show human scale (~1.7 m vs 2 m) */}
      <circle cx="96" cy="144" r="10" fill="#FDBA74" stroke="#9A3412" strokeWidth="2" />
      <rect x="88" y="156" width="16" height="46" rx="4" fill="#4F46E5" opacity="0.85" />
      <line x1="184" y1="138" x2="184" y2="210" stroke="#0369A1" strokeWidth="2.5" strokeDasharray="4 3" />
      <text x="100" y="236" textAnchor="middle" fontSize="15" fontWeight="800" fill={revealed ? '#047857' : '#0369A1'} style={{ fontVariantNumeric: 'tabular-nums' }}>
        {revealed ? '~2 m (person tall)' : '?'}
      </text>

      {/* Right: Deep Village Well (~20 m) */}
      <text x="325" y="34" textAnchor="middle" fontSize="14.5" fontWeight="800" fill="#334155">
        {tr('Deep Well', 'गहरा कुआँ', 'ઊંડો કૂવો')}
      </text>
      <rect x="264" y="64" width="122" height="202" rx="8" fill="#1E293B" />
      <rect x="264" y="228" width="122" height="38" rx="4" fill="#0EA5E9" />
      <rect x="252" y="52" width="146" height="18" rx="5" fill="#94A3B8" stroke="#475569" strokeWidth="2.5" />
      {/* Pulley Rope & Bucket */}
      <g transform="translate(325, 42)">
        <motion.g animate={{ y: [0, 12, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}>
          <line x1="0" y1="0" x2="0" y2="174" stroke="#F59E0B" strokeWidth="3.5" />
          <path d="M -14 174 L 14 174 L 10 192 L -10 192 Z" fill="#EA580C" />
        </motion.g>
      </g>
      <text x="325" y="286" textAnchor="middle" fontSize="15" fontWeight="800" fill={revealed ? '#047857' : '#0F172A'} style={{ fontVariantNumeric: 'tabular-nums' }}>
        {revealed ? '~20 m (long rope)' : '?'}
      </text>
    </svg>
  );
};

/* -------------------------------------------------------------------------- */
/*  Slide 7: Aligned Inches (0"-12") & Centimetres (0-30 cm) Dual Scale Ruler */
/* -------------------------------------------------------------------------- */
const AlignedInchCmRuler: React.FC<{
  inches: number;
  onSelectInch: (v: number) => void;
  lang: 'en' | 'hi' | 'gu';
}> = ({ inches, onSelectInch, lang }) => {
  const tr = (en: string, hi: string, gu: string) =>
    lang === 'hi' ? hi : lang === 'gu' ? gu : en;

  const startX = 48;
  const totalW = 824;
  // 12 inches = 30 cm exact alignment (1 inch ≈ 2.5 cm in NCERT school ruler)
  const pxPerInch = totalW / 12;
  const pxPerCm = totalW / 30;
  const activeW = inches * pxPerInch;
  const totalMm = inches * 25;
  const cmPart = Math.floor(totalMm / 10);
  const mmPart = totalMm % 10;

  return (
    <svg viewBox="0 0 920 225" className="w-full max-w-[980px] h-auto select-none">
      {/* Top Label */}
      <text x="48" y="28" fontSize="14.5" fontWeight="800" fill="#4338CA">
        {tr('INCHES (Top Edge: 0" to 12")', 'इंच (ऊपरी किनारा: 0" से 12")', 'ઇંચ (ઉપરની ધાર: 0" થી 12")')}
      </text>
      <text x="872" y="28" textAnchor="end" fontSize="14.5" fontWeight="800" fill="#047857" style={{ fontVariantNumeric: 'tabular-nums' }}>
        1 in = 2 cm 5 mm · 12 in = 1 ft = 30 cm
      </text>

      {/* Main Wooden / Acrylic Dual-Scale Ruler Body */}
      <rect x="30" y="42" width="860" height="114" rx="14" fill="#FEF08A" stroke="#CA8A04" strokeWidth="3" />

      {/* Highlight Span Covering Selected Inches & Aligned Centimetres */}
      <rect x={startX} y="44" width={activeW} height="110" fill="#4F46E5" opacity="0.16" />
      <line x1={startX + activeW} y1="36" x2={startX + activeW} y2="164" stroke="#E11D48" strokeWidth="3" />
      <circle cx={startX + activeW} cy="99" r="6" fill="#E11D48" stroke="#FFFFFF" strokeWidth="2" />

      {/* TOP EDGE: 0 to 12 INCHES (clickable zones) */}
      {Array.from({ length: 13 }).map((_, inch) => {
        const x = startX + inch * pxPerInch;
        const isSel = inch === inches;
        return (
          <g key={`in-${inch}`}>
            <line x1={x} y1="42" x2={x} y2="74" stroke="#0F172A" strokeWidth={inch === 0 || inch === 12 ? 3 : 2.2} />
            {inch < 12 && (
              <>
                <line x1={x + pxPerInch / 2} y1="42" x2={x + pxPerInch / 2} y2="62" stroke="#475569" strokeWidth="1.5" />
                <rect
                  x={x}
                  y="42"
                  width={pxPerInch}
                  height="52"
                  fill="transparent"
                  className="cursor-pointer"
                  onClick={() => onSelectInch(inch + 1)}
                />
              </>
            )}
            <text
              x={x}
              y="91"
              textAnchor="middle"
              fontSize={isSel ? 15 : 13}
              fontWeight="800"
              fill={isSel ? '#E11D48' : '#1E1B4B'}
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {inch}&quot;
            </text>
          </g>
        );
      })}

      {/* Center Dividing Hairline */}
      <line x1="36" y1="99" x2="884" y2="99" stroke="#CA8A04" strokeWidth="1.2" opacity="0.6" />

      {/* BOTTOM EDGE: 0 to 30 CENTIMETRES (aligned to exact pxPerCm) */}
      {Array.from({ length: 31 }).map((_, cm) => {
        const x = startX + cm * pxPerCm;
        const isMajor = cm % 5 === 0;
        const isMatch = cm * 10 === totalMm;
        return (
          <g key={`cm-${cm}`}>
            <line
              x1={x}
              y1={isMajor ? 124 : 136}
              x2={x}
              y2="156"
              stroke={isMatch ? '#E11D48' : '#0F172A'}
              strokeWidth={isMajor || isMatch ? 2.4 : 1.3}
            />
            {cm < 30 && (
              <line x1={x + pxPerCm / 2} y1="145" x2={x + pxPerCm / 2} y2="156" stroke="#64748B" strokeWidth="1" />
            )}
            {(isMajor || isMatch) && (
              <text
                x={x}
                y="118"
                textAnchor="middle"
                fontSize={isMatch ? 13.5 : 11.5}
                fontWeight="800"
                fill={isMatch ? '#E11D48' : '#065F46'}
                style={{ fontVariantNumeric: 'tabular-nums' }}
              >
                {cm}
              </text>
            )}
          </g>
        );
      })}

      {/* Bottom Legend & Alignment Equation */}
      <text x="48" y="176" fontSize="14" fontWeight="800" fill="#047857">
        {tr('CENTIMETRES (Bottom Edge: 0 cm to 30 cm)', 'सेंटीमीटर (निचला किनारा: 0 cm से 30 cm)', 'સેન્ટિમીટર (નીચેની ધાર: 0 cm થી 30 cm)')}
      </text>

      <text x="460" y="210" textAnchor="middle" fontSize="22" fontWeight="800" fill="#0F172A" style={{ fontVariantNumeric: 'tabular-nums' }}>
        {inches} {inches === 1 ? 'inch' : 'inches'}
        {inches === 12 ? ' (1 foot)' : ''} = {cmPart} cm {mmPart} mm
      </text>
    </svg>
  );
};

export const Page14: React.FC = () => {
  const { nextTopic, markCompleted } = useAppContext();
  const { tr, lang } = useI18n();

  const [currentSlide, setCurrentSlide] = useState(1);
  const [completedSlides, setCompletedSlides] = useState<number[]>([]);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [estPicks, setEstPicks] = useState<Record<string, string>>({});
  const [inches, setInches] = useState<number>(1);

  const curEst = currentSlide >= 2 && currentSlide <= 6 ? EST_ITEMS[currentSlide - 2] : null;
  const curEstPick = curEst ? estPicks[curEst.id] : undefined;
  const curEstCorrectOpt = curEst?.options.find((o) => o.correct)?.label;
  const curEstOk = Boolean(curEst && curEstPick === curEstCorrectOpt);

  const totalMm = inches * 25;
  const cmPart = Math.floor(totalMm / 10);
  const mmPart = totalMm % 10;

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
      setEstPicks({});
      setInches(1);
      setCompletedSlides([]);
    } else if (curEst) {
      setEstPicks((p) => {
        const next = { ...p };
        delete next[curEst.id];
        return next;
      });
      setCompletedSlides((p) => p.filter((s) => s !== currentSlide));
    } else if (currentSlide === 7) {
      setInches(1);
    }
  };

  const handleAction = () => {
    markDone(currentSlide);
    if (currentSlide < TOTAL_SLIDES) {
      selectSlide(currentSlide + 1);
    } else {
      markCompleted('page-14');
      nextTopic();
    }
  };

  const handlePrevious = () => {
    if (currentSlide > 1) selectSlide(currentSlide - 1);
  };

  const clueText =
    currentSlide === 7
      ? '1 inch = 2.5 cm = 25 mm · 12 inches = 1 foot = 30 cm'
      : curEst
        ? pick(lang, curEst.howToCount.en, curEst.howToCount.hi, curEst.howToCount.gu)
        : '';

  const answerText = curEst ? curEst.est : '1 inch = 2 cm 5 mm · 1 foot = 12 inches = 30 cm';

  const feedback =
    currentSlide === 1
      ? tr('First estimate heights and depths around you, then explore inches and feet on your ruler!', 'पहले आस-पास की ऊँचाई व गहराई का अनुमान लगाएँ, फिर स्केल पर इंच और फुट समझें!', 'પહેલાં ઊંચાઈ અને ઊંડાઈનો અંદાજ લગાવો, પછી ફૂટપટ્ટી પર ઇંચ અને ફૂટ સમજો!')
      : currentSlide === 7
        ? `${inches} ${inches === 1 ? 'inch' : 'inches'} = ${cmPart} cm ${mmPart} mm${inches === 12 ? ' (1 foot = 30 cm!)' : ''}`
        : curEst
          ? curEstOk
            ? pick(lang, curEst.howToCount.en, curEst.howToCount.hi, curEst.howToCount.gu)
            : curEstPick
              ? tr('Think about the comparison clue on the left and try the sensible size!', 'बाईं ओर के माप से तुलना करके सही आकार चुनें!', 'ડાબી બાજુના માપ સાથે સરખાવી સાચું માપ પસંદ કરો!')
              : pick(lang, curEst.knownRef.en, curEst.knownRef.hi, curEst.knownRef.gu)
          : '';

  const mascotMood =
    currentSlide === 1
      ? 'wave'
      : curEstOk || currentSlide === 7
        ? 'dance'
        : curEstPick && !curEstOk
          ? 'thinking'
          : 'curious';

  const feedbackTone =
    curEstOk
      ? 'success'
      : curEstPick && !curEstOk
        ? 'error'
        : 'neutral';

  const actionLabel =
    currentSlide === 1
      ? tr('Start Activity', 'गतिविधि शुरू करें', 'પ્રવૃત્તિ શરૂ કરો')
      : currentSlide < TOTAL_SLIDES
        ? tr('Next Slide', 'अगली स्लाइड', 'આગળની સ્લાઇડ')
        : tr('Next Page', 'अगला पृष्ठ', 'આગળનું પાનું');

  const topBarLabels =
    currentSlide === 7
      ? { section: 'Let Us Explore', part: 'Inches & Feet', sub: tr('Book pp. 68–69', 'पृष्ठ 68–69', 'પાનું 68–69') }
      : currentSlide >= 2
        ? { section: 'Let Us Estimate', part: 'Heights & Depths', sub: tr('Book p. 68', 'पृष्ठ 68', 'પાનું 68') }
        : { section: 'Let Us Estimate', part: 'Estimate & Explore', sub: tr('Book p. 68', 'पृष्ठ 68', 'પાનું 68') };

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
          imageSrc="/images/tallest-statues.jpg"
          imageAlt="Estimating tall structures, feet and inches"
          headline={tr('Let Us Estimate & Feet/Inches!', 'अनुमान लगाएँ और फुट व इंच!', 'અંદાજ લગાવો અને ફૂટ-ઇંચ!')}
          body={tr(
            'Learn the easy trick to estimate houses, poles, buildings, trees, and wells by comparing them with known objects, then explore inches and feet on your ruler!',
            'जानिए घर, खंभे, इमारत, पेड़ व कुएँ की ऊँचाई का अंदाज़ा आसान तुलना से कैसे लगाएँ, और स्केल पर इंच व फुट समझें!',
            'જાણીતી વસ્તુ સાથે સરખાવી ઘર, થાંભલો, ઇમારત, ઝાડ અને કૂવાનો અંદાજ લગાવતા શીખો, પછી ફૂટપટ્ટી પર ઇંચ-ફૂટ સમજો!'
          )}
          highlightNote="1 ft = 12 in = 30 cm"
        />
      )}

      {/* Slides 2..6: Easy Benchmark Comparison + Quick Sense Check */}
      {curEst && (
        <>
          <QuestionHeader>
            {tr(
              `Let Us Estimate (${currentSlide - 1}/5): About how tall or deep is a ${curEst.title.en}?`,
              `आइए अनुमान लगाएँ (${currentSlide - 1}/5): ${curEst.title.hi} की ऊँचाई या गहराई कितनी होगी?`,
              `ચાલો અંદાજ લગાવીએ (${currentSlide - 1}/5): ${curEst.title.gu} આશરે કેટલું ઊંચું કે ઊંડું હશે?`
            )}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex items-center justify-center px-6" data-no-tap="true">
            <div className="w-full max-w-[1060px] grid grid-cols-12 gap-8 items-center">
              <div className="col-span-6 flex items-center justify-center">
                <EstimateBenchmarkScene id={curEst.id} revealed={curEstOk || showAnswer} lang={lang} />
              </div>

              <div className="col-span-6 flex flex-col gap-4">
                <div className="space-y-1.5 border-b border-slate-200 pb-3">
                  <div className="text-xs font-semibold text-slate-500 tabular-nums">
                    {tr('Estimate', 'अनुमान', 'અંદાજ')} {currentSlide - 1} / 5 · {pick(lang, curEst.title.en, curEst.title.hi, curEst.title.gu)}
                  </div>
                  <div className="text-base font-bold text-indigo-800">
                    1) {pick(lang, curEst.knownRef.en, curEst.knownRef.hi, curEst.knownRef.gu)}
                  </div>
                  <div className="text-base font-semibold text-slate-700">
                    2) {curEstOk || showAnswer
                      ? pick(lang, curEst.howToCount.en, curEst.howToCount.hi, curEst.howToCount.gu)
                      : tr('Pick the estimate that matches this comparison:', 'इस तुलना से मेल खाने वाला सही अनुमान चुनें:', 'આ સરખામણી મુજબ સાચો અંદાજ પસંદ કરો:')}
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 tabular-nums">
                  {curEst.options.map((opt) => {
                    const isPicked = curEstPick === opt.label;
                    const isCorrect = Boolean(opt.correct);
                    let style = 'bg-white border-slate-200 text-slate-900 hover:border-blue-400 hover:bg-blue-50/40';
                    if (isPicked && isCorrect) style = 'bg-emerald-500 border-emerald-600 text-white';
                    else if (isPicked && !isCorrect) style = 'bg-rose-500 border-rose-600 text-white';

                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => {
                          setEstPicks((p) => ({ ...p, [curEst.id]: opt.label }));
                          if (isCorrect) markDone(currentSlide);
                        }}
                        className={`py-3.5 px-5 rounded-2xl border-2 font-bold text-lg cursor-pointer transition-colors flex items-center justify-between ${style}`}
                      >
                        <span>{opt.label}</span>
                        <span className={`text-sm font-semibold flex items-center gap-1.5 ${isPicked ? 'text-white/95' : 'text-slate-500'}`}>
                          {pick(lang, opt.sub.en, opt.sub.hi, opt.sub.gu)}
                          {isPicked && isCorrect && <Check size={18} />}
                          {isPicked && !isCorrect && <X size={18} />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Slide 7: Aligned Inches & cm Dual Classroom Ruler */}
      {currentSlide === 7 && (
        <>
          <QuestionHeader>
            {tr(
              'Let Us Explore: Tap any inch mark or slide below to see inches line up with cm and mm!',
              'आइए जानें: किसी इंच पर टैप करें या स्लाइड करें और देखें इंच, cm व mm से कैसे जुड़ता है!',
              'ચાલો જાણીએ: કોઈ પણ ઇંચ પર ટૅપ કરો અથવા સરકાવો અને ઇંચ, cm અને mm નો મેળ જુઓ!'
            )}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4 px-6" data-no-tap="true">
            <AlignedInchCmRuler
              inches={inches}
              onSelectInch={(v) => {
                setInches(v);
                markDone(7);
              }}
              lang={lang}
            />

            <div className="w-full max-w-2xl flex flex-col items-center gap-3 tabular-nums">
              <div className="flex items-center gap-5 border-b border-slate-200 pb-1">
                {[1, 2, 4, 6, 12].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setInches(preset);
                      markDone(7);
                    }}
                    className={`pb-1.5 text-sm font-bold border-b-2 cursor-pointer transition-colors ${
                      inches === preset
                        ? 'border-blue-600 text-blue-700'
                        : 'border-transparent text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {preset === 12 ? '12 in (1 ft)' : `${preset} in`}
                  </button>
                ))}
              </div>

              <input
                type="range"
                min={1}
                max={12}
                value={inches}
                onChange={(e) => {
                  setInches(Number(e.target.value));
                  markDone(7);
                }}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>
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
