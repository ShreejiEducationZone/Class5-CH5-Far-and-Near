import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Check, X } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { useI18n } from '../../i18n/useI18n';
import {
  BottomActionDock,
  LessonStage,
  LessonTopBar,
  OpenIntroCanvas,
  QuestionHeader,
  StepDots,
} from '../ui/LessonStage';

// Slide 1: Intro
// Slide 2: Q1 Multiplying Lengths (20 shirts × 1 m 80 cm) with Tailor Bolt & Shirt Workbench
// Slide 3: Q2 Cloth Cost Double Number Line (5 m = ₹100) with Open Architectural Number Line & Coins
// Slide 4: Q3 Anita's Sari Embroidery Thread & Cost with 10-Segment Silk Sari & Zari Spool
// Slide 5: Q4 Town Road Division (12 km 600 m ÷ 6 days) with 6-Day Road Construction Scene
const TOTAL_SLIDES = 5;

interface ClothSlot {
  key: string;
  topText: string;
  botText: string;
  missing: 'top' | 'bot';
  expected: string;
  options: string[];
  x: number;
}

const CLOTH_SLOTS: ClothSlot[] = [
  { key: 'c10', topText: '10 m', botText: '?', missing: 'bot', expected: '₹200', options: ['₹150', '₹200', '₹250', '₹300'], x: 280 },
  { key: 'c20', topText: '20 m', botText: '?', missing: 'bot', expected: '₹400', options: ['₹300', '₹400', '₹500', '₹600'], x: 460 },
  { key: 'c40', topText: '40 m', botText: '?', missing: 'bot', expected: '₹800', options: ['₹600', '₹800', '₹1,000', '₹1,200'], x: 640 },
  { key: 'm2000', topText: '?', botText: '₹2,000', missing: 'top', expected: '100 m', options: ['80 m', '100 m', '120 m', '200 m'], x: 820 },
];

const SARI_OPTIONS = ['10 m · ₹500', '5 m · ₹250', '10 m · ₹250', '20 m · ₹1,000'];
const ROAD_OPTIONS = ['2 km 100 m', '2 km 600 m', '1 km 200 m', '2 km 10 m'];

/* -------------------------------------------------------------------------- */
/*  Slide 2: Tailor's Collared Shirt + Cloth Bolt Split Scene                 */
/* -------------------------------------------------------------------------- */
const TailorShirtRollScene: React.FC<{ solved: boolean; lang: 'en' | 'hi' | 'gu' }> = ({ solved, lang }) => {
  const tr = (en: string, hi: string, gu: string) =>
    lang === 'hi' ? hi : lang === 'gu' ? gu : en;

  return (
    <svg viewBox="0 0 490 270" className="w-full max-w-[490px] h-auto select-none">
      <defs>
        <linearGradient id="shirtBlue" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#4338CA" />
        </linearGradient>
        <linearGradient id="boltCyan" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#0284C7" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
      </defs>

      {/* Detailed Collared Shirt */}
      <g transform="translate(48, 12)">
        <path
          d="M 44 20 L 74 6 L 98 22 L 122 6 L 152 20 L 178 62 L 150 76 L 142 56 L 142 138 L 54 138 L 54 56 L 46 76 L 18 62 Z"
          fill="url(#shirtBlue)"
          stroke="#1E1B4B"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Crisp White Collar & Pocket */}
        <path d="M 74 6 L 98 34 L 122 6 L 112 24 L 98 34 L 84 24 Z" fill="#EEF2FF" stroke="#1E1B4B" strokeWidth="2" strokeLinejoin="round" />
        <path d="M 110 56 L 130 56 L 130 78 Q 120 84 110 78 Z" fill="#818CF8" stroke="#1E1B4B" strokeWidth="1.5" />
        {[52, 74, 96, 118].map((by) => (
          <circle key={by} cx="98" cy={by} r="3" fill="#E0E7FF" />
        ))}
        {/* Yellow Tailor Tape Measure Draped Over Shoulder */}
        <path d="M 70 16 Q 66 64 70 108" fill="none" stroke="#FBBF24" strokeWidth="6" strokeLinecap="round" />
        <line x1="68" y1="28" x2="72" y2="28" stroke="#78350F" strokeWidth="1.5" />
        <line x1="68" y1="48" x2="72" y2="48" stroke="#78350F" strokeWidth="1.5" />
        <line x1="68" y1="68" x2="72" y2="68" stroke="#78350F" strokeWidth="1.5" />
        <line x1="68" y1="88" x2="72" y2="88" stroke="#78350F" strokeWidth="1.5" />
        <text x="98" y="158" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#312E81" style={{ fontVariantNumeric: 'tabular-nums' }}>
          1 {tr('Shirt', 'शर्ट', 'શર્ટ')} = 1 m 80 cm
        </text>
      </g>

      {/* Arrow + Multiplier */}
      <path d="M 244 82 L 296 82" stroke="#D97706" strokeWidth="3" strokeDasharray="5 4" />
      <polygon points="296,76 308,82 296,88" fill="#D97706" />

      <g transform="translate(322, 34)">
        <circle cx="52" cy="52" r="46" fill="#FEF3C7" stroke="#D97706" strokeWidth="3" />
        <text x="52" y="48" textAnchor="middle" fontSize="26" fontWeight="800" fill="#92400E" style={{ fontVariantNumeric: 'tabular-nums' }}>
          × 20
        </text>
        <text x="52" y="70" textAnchor="middle" fontSize="13" fontWeight="700" fill="#B45309">
          {tr('Shirts', 'शर्ट', 'શર્ટ')}
        </text>
      </g>

      {/* Cloth Roll Unrolling at Bottom into m & cm Parts */}
      <g transform="translate(30, 184)">
        {/* Roll End Cylinder */}
        <ellipse cx="14" cy="24" rx="14" ry="24" fill="#0369A1" stroke="#0C4A6E" strokeWidth="2" />
        <ellipse cx="14" cy="24" rx="6" ry="11" fill="#BAE6FD" />

        {/* Part 1: 20 × 1 m */}
        <rect x="26" y="4" width="218" height="40" rx="6" fill="url(#boltCyan)" stroke="#0369A1" strokeWidth="2" />
        <text x="135" y="29" textAnchor="middle" fontSize="14.5" fontWeight="800" fill="#FFFFFF" style={{ fontVariantNumeric: 'tabular-nums' }}>
          {solved ? '20 × 1 m = 20 m' : '20 × 1 m = ?'}
        </text>

        {/* Part 2: 20 × 80 cm */}
        <rect x="248" y="4" width="180" height="40" rx="6" fill="#F59E0B" stroke="#B45309" strokeWidth="2" />
        <text x="338" y="29" textAnchor="middle" fontSize="14" fontWeight="800" fill="#FFFFFF" style={{ fontVariantNumeric: 'tabular-nums' }}>
          {solved ? '1,600 cm = 16 m' : '20 × 80 cm = ?'}
        </text>

        <text x="228" y="70" textAnchor="middle" fontSize="15.5" fontWeight="800" fill={solved ? '#047857' : '#0F172A'} style={{ fontVariantNumeric: 'tabular-nums' }}>
          {solved ? '20 m + 16 m = 36 m total!' : '20 × (1 m 80 cm) = ? m'}
        </text>
      </g>
    </svg>
  );
};

/* -------------------------------------------------------------------------- */
/*  Slide 3: Open Textile Cloth & Coin Double Number Line                     */
/* -------------------------------------------------------------------------- */
const ClothDoubleNumberLine: React.FC<{
  slotIdx: number;
  clothPicks: Record<string, string>;
  onSelectSlot: (idx: number) => void;
  lang: 'en' | 'hi' | 'gu';
}> = ({ slotIdx, clothPicks, onSelectSlot, lang }) => {
  const tr = (en: string, hi: string, gu: string) =>
    lang === 'hi' ? hi : lang === 'gu' ? gu : en;

  return (
    <svg viewBox="0 0 920 220" className="w-full max-w-[980px] h-auto select-none">
      {/* Curved Multiplier Jump Arcs Overhead */}
      <path d="M 110 72 Q 195 28 280 72" fill="none" stroke="#0D9488" strokeWidth="2.5" strokeDasharray="5 4" />
      <text x="195" y="42" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#0F766E">× 2</text>

      <path d="M 280 72 Q 370 28 460 72" fill="none" stroke="#0D9488" strokeWidth="2.5" strokeDasharray="5 4" />
      <text x="370" y="42" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#0F766E">× 2</text>

      <path d="M 460 72 Q 550 28 640 72" fill="none" stroke="#0D9488" strokeWidth="2.5" strokeDasharray="5 4" />
      <text x="550" y="42" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#0F766E">× 2</text>

      <path d="M 110 166 Q 465 215 820 166" fill="none" stroke="#D97706" strokeWidth="2" strokeDasharray="5 4" />
      <text x="465" y="210" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#B45309" style={{ fontVariantNumeric: 'tabular-nums' }}>
        {tr('Rule: 1 m = ₹20  (Length × 20 = Rupees · Rupees ÷ 20 = Length)', 'नियम: 1 m = ₹20  (लंबाई × 20 = रुपये · रुपये ÷ 20 = लंबाई)', 'નિયમ: 1 m = ₹20  (લંબાઈ × 20 = રૂપિયા · રૂપિયા ÷ 20 = લંબાઈ)')}
      </text>

      {/* Left Legend Icons (Fabric Bolt + Gold Coin) */}
      <g transform="translate(24, 72)">
        <rect x="0" y="0" width="32" height="22" rx="6" fill="#0D9488" />
        <line x1="8" y1="0" x2="8" y2="22" stroke="#99F6E4" strokeWidth="2" />
        <line x1="20" y1="0" x2="20" y2="22" stroke="#99F6E4" strokeWidth="2" />
        <text x="16" y="36" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#0F766E">{tr('Cloth', 'कपड़ा', 'કાપડ')}</text>
      </g>

      <g transform="translate(24, 134)">
        <circle cx="16" cy="14" r="13" fill="#FBBF24" stroke="#B45309" strokeWidth="2" />
        <text x="16" y="19" textAnchor="middle" fontSize="14" fontWeight="800" fill="#78350F">₹</text>
        <text x="16" y="40" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#92400E">{tr('Cost', 'कीमत', 'કિંમત')}</text>
      </g>

      {/* Main Double Axis Spine */}
      <line x1="85" y1="86" x2="865" y2="86" stroke="#0F766E" strokeWidth="4" strokeLinecap="round" />
      <line x1="85" y1="148" x2="865" y2="148" stroke="#D97706" strokeWidth="4" strokeLinecap="round" />

      {/* Reference Node: 5 m / ₹100 */}
      <g transform="translate(110, 0)">
        <line x1="0" y1="86" x2="0" y2="148" stroke="#94A3B8" strokeWidth="2.5" strokeDasharray="3 3" />
        <rect x="-34" y="68" width="68" height="34" rx="10" fill="#0F766E" />
        <text x="0" y="90" textAnchor="middle" fontSize="16" fontWeight="800" fill="#FFFFFF" style={{ fontVariantNumeric: 'tabular-nums' }}>5 m</text>
        <rect x="-34" y="132" width="68" height="34" rx="10" fill="#D97706" />
        <text x="0" y="154" textAnchor="middle" fontSize="16" fontWeight="800" fill="#FFFFFF" style={{ fontVariantNumeric: 'tabular-nums' }}>₹100</text>
      </g>

      {/* Interactive Missing Nodes */}
      {CLOTH_SLOTS.map((slot, idx) => {
        const solved = clothPicks[slot.key] === slot.expected;
        const active = idx === slotIdx;
        const topVal = slot.missing === 'top' ? (solved ? slot.expected : '? m') : slot.topText;
        const botVal = slot.missing === 'bot' ? (solved ? slot.expected : '? ₹') : slot.botText;

        return (
          <g
            key={slot.key}
            transform={`translate(${slot.x}, 0)`}
            className="cursor-pointer"
            onClick={() => onSelectSlot(idx)}
          >
            <line
              x1="0"
              y1="86"
              x2="0"
              y2="148"
              stroke={active ? '#4F46E5' : solved ? '#059669' : '#CBD5E1'}
              strokeWidth={active ? 3.5 : 2.5}
              strokeDasharray={active ? undefined : '3 3'}
            />

            {/* Top (Length) Pill Node */}
            <rect
              x="-44"
              y="68"
              width="88"
              height="34"
              rx="10"
              fill={
                slot.missing === 'top'
                  ? solved
                    ? '#10B981'
                    : active
                      ? '#EEF2FF'
                      : '#FFFFFF'
                  : '#F0FDFA'
              }
              stroke={active ? '#4F46E5' : solved ? '#059669' : '#0D9488'}
              strokeWidth={active ? 3 : 2}
            />
            <text
              x="0"
              y="90"
              textAnchor="middle"
              fontSize="16"
              fontWeight="800"
              fill={slot.missing === 'top' && solved ? '#FFFFFF' : slot.missing === 'top' && active ? '#4338CA' : '#0F172A'}
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {topVal}
            </text>

            {/* Bottom (Rupees) Pill Node */}
            <rect
              x="-46"
              y="132"
              width="92"
              height="34"
              rx="10"
              fill={
                slot.missing === 'bot'
                  ? solved
                    ? '#10B981'
                    : active
                      ? '#EEF2FF'
                      : '#FFFFFF'
                  : '#FFFBEB'
              }
              stroke={active ? '#4F46E5' : solved ? '#059669' : '#D97706'}
              strokeWidth={active ? 3 : 2}
            />
            <text
              x="0"
              y="154"
              textAnchor="middle"
              fontSize="16"
              fontWeight="800"
              fill={slot.missing === 'bot' && solved ? '#FFFFFF' : slot.missing === 'bot' && active ? '#4338CA' : '#0F172A'}
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {botVal}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

/* -------------------------------------------------------------------------- */
/*  Slide 4: Anita's Artisanal Silk Sari & Golden Zari Thread Spool Scene     */
/* -------------------------------------------------------------------------- */
const AnitaSariScene: React.FC<{ solved: boolean; lang: 'en' | 'hi' | 'gu' }> = ({ solved, lang }) => {
  const tr = (en: string, hi: string, gu: string) =>
    lang === 'hi' ? hi : lang === 'gu' ? gu : en;

  return (
    <svg viewBox="0 0 490 265" className="w-full max-w-[490px] h-auto select-none">
      <defs>
        <linearGradient id="sariSilk" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#BE185D" />
          <stop offset="50%" stopColor="#DB2777" />
          <stop offset="100%" stopColor="#EC4899" />
        </linearGradient>
        <linearGradient id="zariGold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FCD34D" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>

      {/* Top Span: 5 m = 500 cm Sari */}
      <path d="M 24 38 L 24 28 L 464 28 L 464 38" fill="none" stroke="#9D174D" strokeWidth="2" />
      <text x="244" y="20" textAnchor="middle" fontSize="15.5" fontWeight="800" fill="#831843" style={{ fontVariantNumeric: 'tabular-nums' }}>
        {tr('Sari Length: 5 m = 500 cm (10 parts of 50 cm)', 'साड़ी की लंबाई: 5 m = 500 cm (50 cm के 10 हिस्से)', 'સાડીની લંબાઈ: 5 m = 500 cm (50 cm ના 10 ભાગ)')}
      </text>

      {/* Silk Sari Body with Zari Border */}
      <rect x="24" y="46" width="440" height="72" rx="10" fill="url(#sariSilk)" stroke="#831843" strokeWidth="2.5" />
      <rect x="24" y="100" width="440" height="18" rx="4" fill="#FDE68A" stroke="#D97706" strokeWidth="1.5" />

      {/* 10 Equal 50 cm Embroidery Segments */}
      {Array.from({ length: 10 }).map((_, i) => {
        const sx = 24 + i * 44;
        return (
          <g key={i}>
            {i > 0 && <line x1={sx} y1="46" x2={sx} y2="118" stroke="#FBCFE8" strokeWidth="1.5" strokeDasharray="3 3" />}
            {/* Delicate Embroidery Loop Motif */}
            <path
              d={`M ${sx + 8} 109 Q ${sx + 22} 98 ${sx + 36} 109`}
              fill="none"
              stroke={solved ? '#047857' : '#B45309'}
              strokeWidth="2.5"
            />
            <circle cx={sx + 22} cy="72" r="5" fill="#FDE047" opacity="0.9" />
            <text x={sx + 22} y="135" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#831843" style={{ fontVariantNumeric: 'tabular-nums' }}>
              50cm
            </text>
          </g>
        );
      })}

      {/* Connecting Thread Line from Sari Segment to Golden Zari Spool */}
      <path d="M 46 118 Q 75 182 152 192" fill="none" stroke="#D97706" strokeWidth="2.5" strokeDasharray="4 3" />

      {/* Wooden & Gold Zari Thread Spool + Needle */}
      <g transform="translate(154, 160)">
        <rect x="0" y="6" width="16" height="58" rx="5" fill="#78350F" />
        <rect x="16" y="12" width="140" height="46" rx="4" fill="url(#zariGold)" stroke="#92400E" strokeWidth="2" />
        {[22, 34, 46].map((ry) => (
          <line key={ry} x1="20" y1={ry} x2="152" y2={ry} stroke="#FEF3C7" strokeWidth="1.5" opacity="0.65" />
        ))}
        <rect x="156" y="6" width="16" height="58" rx="5" fill="#78350F" />
        <text x="86" y="40" textAnchor="middle" fontSize="14.5" fontWeight="800" fill="#451A03" style={{ fontVariantNumeric: 'tabular-nums' }}>
          {solved ? '10 m × ₹50 = ₹500' : '1 m = ₹50'}
        </text>
      </g>

      {/* Steel Sewing Needle Beside Spool */}
      <g transform="translate(352, 168)">
        <line x1="0" y1="36" x2="72" y2="8" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
        <ellipse cx="64" cy="11" rx="4" ry="2" transform="rotate(-21 64 11)" fill="#FFFFFF" stroke="#475569" strokeWidth="1.2" />
        <text x="40" y="54" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#92400E" style={{ fontVariantNumeric: 'tabular-nums' }}>
          50 cm → 1 m
        </text>
      </g>
    </svg>
  );
};

/* -------------------------------------------------------------------------- */
/*  Slide 5: Town Road Construction 6-Day Division Scene                      */
/* -------------------------------------------------------------------------- */
const TownRoadDivisionScene: React.FC<{ solved: boolean; lang: 'en' | 'hi' | 'gu' }> = ({ solved, lang }) => {
  const tr = (en: string, hi: string, gu: string) =>
    lang === 'hi' ? hi : lang === 'gu' ? gu : en;

  return (
    <svg viewBox="0 0 880 185" className="w-full max-w-[980px] h-auto select-none">
      {/* Total Span Bracket */}
      <path d="M 46 36 L 46 26 L 834 26 L 834 36" fill="none" stroke="#334155" strokeWidth="2" />
      <text x="440" y="19" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0F172A" style={{ fontVariantNumeric: 'tabular-nums' }}>
        {tr('Total Town Road = 12 km 600 m (divided equally across 6 days)', 'कुल शहर की सड़क = 12 km 600 m (6 बराबर दिनों में बाँटी गई)', 'કુલ શહેરનો રસ્તો = 12 km 600 m (6 સરખા દિવસમાં વહેંચાયો)')}
      </text>

      {/* Stylized Roadside Trees */}
      {[75, 220, 390, 560, 725, 815].map((tx) => (
        <g key={tx} transform={`translate(${tx}, 74)`}>
          <rect x="-3" y="14" width="6" height="14" fill="#78350F" />
          <circle cx="0" cy="8" r="14" fill="#22C55E" />
          <circle cx="-6" cy="11" r="10" fill="#16A34A" />
        </g>
      ))}

      {/* Road Roller Moving Left-to-Right */}
      <motion.g
        animate={{ x: [0, 70, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <g transform="translate(88, 66)">
          <rect x="14" y="6" width="28" height="22" rx="4" fill="#F59E0B" stroke="#92400E" strokeWidth="2" />
          <rect x="20" y="10" width="12" height="9" rx="2" fill="#E0F2FE" />
          <circle cx="10" cy="28" r="10" fill="#334155" stroke="#0F172A" strokeWidth="2" />
          <circle cx="42" cy="28" r="8" fill="#1E293B" />
        </g>
      </motion.g>

      {/* 6 Equal Highway Day Segments */}
      {Array.from({ length: 6 }).map((_, i) => {
        const segW = 124;
        const x = 46 + i * 132;
        return (
          <g key={i} transform={`translate(${x}, 102)`}>
            <rect
              x="0"
              y="0"
              width={segW}
              height="40"
              rx="8"
              fill={solved ? '#059669' : '#475569'}
              stroke={solved ? '#064E3B' : '#334155'}
              strokeWidth="2"
            />
            <line x1="12" y1="20" x2={segW - 12} y2="20" stroke="#F8FAFC" strokeWidth="2.5" strokeDasharray="10 8" />
            <text x={segW / 2} y="-8" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#334155">
              {tr(`Day ${i + 1}`, `दिन ${i + 1}`, `દિવસ ${i + 1}`)}
            </text>
            <text x={segW / 2} y="62" textAnchor="middle" fontSize="13.5" fontWeight="800" fill={solved ? '#047857' : '#B45309'} style={{ fontVariantNumeric: 'tabular-nums' }}>
              {solved ? '2 km 100 m' : '?'}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export const Page13: React.FC = () => {
  const { nextTopic, markCompleted } = useAppContext();
  const { tr, lang } = useI18n();

  const [currentSlide, setCurrentSlide] = useState(1);
  const [completedSlides, setCompletedSlides] = useState<number[]>([]);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const [shirtPick, setShirtPick] = useState<string | null>(null);
  const [shirtMethod, setShirtMethod] = useState<'break' | 'cm'>('break');
  const [slotIdx, setSlotIdx] = useState(0);
  const [clothPicks, setClothPicks] = useState<Record<string, string>>({});
  const [sariPick, setSariPick] = useState<string | null>(null);
  const [roadPick, setRoadPick] = useState<string | null>(null);

  const shirtOk = shirtPick === '36 m';
  const activeSlot = CLOTH_SLOTS[slotIdx];
  const activeSlotPick = clothPicks[activeSlot.key];
  const activeSlotOk = activeSlotPick === activeSlot.expected;
  const s2Ok = CLOTH_SLOTS.every((s) => clothPicks[s.key] === s.expected);
  const s3Ok = sariPick === '10 m · ₹500';
  const s4Ok = roadPick === '2 km 100 m';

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
      setShirtPick(null);
      setShirtMethod('break');
      setSlotIdx(0);
      setClothPicks({});
      setSariPick(null);
      setRoadPick(null);
      setCompletedSlides([]);
    } else if (currentSlide === 2) {
      setShirtPick(null);
      setCompletedSlides((p) => p.filter((s) => s !== 2));
    } else if (currentSlide === 3) {
      setSlotIdx(0);
      setClothPicks({});
      setCompletedSlides((p) => p.filter((s) => s !== 3));
    } else if (currentSlide === 4) {
      setSariPick(null);
      setCompletedSlides((p) => p.filter((s) => s !== 4));
    } else if (currentSlide === 5) {
      setRoadPick(null);
      setCompletedSlides((p) => p.filter((s) => s !== 5));
    }
  };

  const handleAction = () => {
    if (currentSlide === 1) {
      markDone(1);
      selectSlide(2);
    } else if (currentSlide === 2) {
      markDone(2);
      selectSlide(3);
    } else if (currentSlide === 3) {
      if (slotIdx < CLOTH_SLOTS.length - 1) setSlotIdx((i) => i + 1);
      else {
        markDone(3);
        selectSlide(4);
      }
    } else if (currentSlide === 4) {
      markDone(4);
      selectSlide(5);
    } else {
      markDone(5);
      markCompleted('page-13');
      nextTopic();
    }
  };

  const handlePrevious = () => {
    if (currentSlide === 3 && slotIdx > 0) {
      setSlotIdx((i) => i - 1);
      return;
    }
    if (currentSlide > 1) selectSlide(currentSlide - 1);
  };

  const clueText =
    currentSlide === 2
      ? tr('20 × 1 m = 20 m, 20 × 80 cm = 1,600 cm = 16 m.', '20 × 1 m = 20 m, 20 × 80 cm = 1,600 cm = 16 m.', '20 × 1 m = 20 m, 20 × 80 cm = 1,600 cm = 16 m.')
      : currentSlide === 3
        ? tr('5 m = ₹100 means 1 m = ₹20. Multiply length by ₹20, or divide rupees by 20.', '5 m = ₹100 यानी 1 m = ₹20। लंबाई को ₹20 से गुणा करें या रुपयों को 20 से भाग दें।', '5 m = ₹100 એટલે 1 m = ₹20. લંબાઈને ₹20 વડે ગુણો અથવા રૂપિયાને 20 વડે ભાગો.')
        : currentSlide === 4
          ? tr('5 m = 500 cm. 500 ÷ 50 = 10 → 10 m thread × ₹50 = ₹500.', '5 m = 500 cm = 10 × 50 cm → 10 m धागा × ₹50 = ₹500.', '5 m = 500 cm = 10 × 50 cm → 10 m દોરો × ₹50 = ₹500.')
          : tr('12 km ÷ 6 = 2 km, and 600 m ÷ 6 = 100 m.', '12 km ÷ 6 = 2 km, और 600 m ÷ 6 = 100 m।', '12 km ÷ 6 = 2 km, અને 600 m ÷ 6 = 100 m.');

  const answerText =
    currentSlide === 2
      ? '36 m'
      : currentSlide === 3
        ? '10 m = ₹200 · 20 m = ₹400 · 40 m = ₹800 · 100 m = ₹2,000'
        : currentSlide === 4
          ? '10 m thread · ₹500'
          : '2 km 100 m per day';

  const feedback =
    currentSlide === 1
      ? tr('Multiply shirt cloth, scale cloth costs, find embroidery thread length, and divide road distance across 6 days!', '20 शर्ट का कपड़ा गुणा करें, कीमत निकालें, धागे की लंबाई गिनें और 6 दिनों की सड़क बाँटें!', '20 શર્ટનું કાપડ ગુણો, કિંમત ગણો, દોરાની લંબાઈ શોધો અને 6 દિવસમાં રસ્તો વહેંચો!')
      : currentSlide === 2
        ? shirtOk
          ? '20 × 1 m 80 cm = 20 m + 16 m = 36 m!'
          : shirtPick
            ? tr('Remember: 20 × 80 cm = 1,600 cm = 16 m!', 'याद रखें: 20 × 80 cm = 1,600 cm = 16 m!', 'યાદ રાખો: 20 × 80 cm = 1,600 cm = 16 m!')
            : tr('Break 1 m 80 cm into m and cm, multiply by 20, then combine.', '1 m 80 cm को 20 से गुणा करके जोड़ें।', '1 m 80 cm ને 20 વડે ગુણીને ઉમેરો.')
        : currentSlide === 3
          ? s2Ok
            ? '1 m = ₹20 → 10 m = ₹200, 20 m = ₹400, 40 m = ₹800, 100 m = ₹2,000!'
            : activeSlotOk
              ? `${activeSlot.topText === '?' ? activeSlot.expected : activeSlot.topText} = ${activeSlot.botText === '?' ? activeSlot.expected : activeSlot.botText}`
              : activeSlotPick
                ? tr('Use 1 m = ₹20 and try another option.', '1 m = ₹20 का उपयोग करें और दूसरा विकल्प चुनें।', '1 m = ₹20 નો ઉપયોગ કરી બીજો વિકલ્પ પસંદ કરો.')
                : tr('Tap any node on the cloth line and pick the matching value.', 'रेखा पर किसी भी बिंदु पर टैप करके सही मान चुनें।', 'રેખા પર કોઈ પણ બિંદુ પર ટૅપ કરી સાચું મૂલ્ય પસંદ કરો.')
          : currentSlide === 4
            ? s3Ok
              ? '5 m = 10 × 50 cm → 10 m thread × ₹50 = ₹500!'
              : sariPick
                ? tr('First find how many 50 cm sections make 5 m (500 cm).', 'पहले देखें 5 m (500 cm) में 50 cm के कितने हिस्से हैं।', 'પહેલાં જુઓ 5 m (500 cm) માં 50 cm ના કેટલા ભાગ થાય.')
                : tr('Pick the thread length and total cost for the 5 m sari.', '5 m साड़ी के लिए धागे की लंबाई और कुल कीमत चुनें।', '5 m સાડી માટે દોરાની લંબાઈ અને કુલ કિંમત પસંદ કરો.')
            : s4Ok
              ? '12 km 600 m ÷ 6 = 2 km 100 m per day!'
              : roadPick
                ? tr('Divide 12 km by 6 and 600 m by 6 separately.', '12 km और 600 m दोनों को 6 से अलग-अलग भाग दें।', '12 km અને 600 m બંનેને 6 વડે અલગ અગળ ભાગો.')
                : tr('Pick the length of road laid each day.', 'हर दिन बनी सड़क की लंबाई चुनें।', 'દરરોજ બનેલા રસ્તાની લંબાઈ પસંદ કરો.');

  const mascotMood =
    currentSlide === 1
      ? 'wave'
      : (currentSlide === 2 && shirtOk) ||
          (currentSlide === 3 && (activeSlotOk || s2Ok)) ||
          (currentSlide === 4 && s3Ok) ||
          (currentSlide === 5 && s4Ok)
        ? 'dance'
        : (currentSlide === 2 && shirtPick && !shirtOk) ||
            (currentSlide === 3 && activeSlotPick && !activeSlotOk) ||
            (currentSlide === 4 && sariPick && !s3Ok) ||
            (currentSlide === 5 && roadPick && !s4Ok)
          ? 'thinking'
          : 'curious';

  const feedbackTone =
    (currentSlide === 2 && shirtOk) ||
    (currentSlide === 3 && activeSlotOk) ||
    (currentSlide === 4 && s3Ok) ||
    (currentSlide === 5 && s4Ok)
      ? 'success'
      : (currentSlide === 2 && shirtPick && !shirtOk) ||
          (currentSlide === 3 && activeSlotPick && !activeSlotOk) ||
          (currentSlide === 4 && sariPick && !s3Ok) ||
          (currentSlide === 5 && roadPick && !s4Ok)
        ? 'error'
        : 'neutral';

  const actionLabel =
    currentSlide === 1
      ? tr('Start Activity', 'गतिविधि शुरू करें', 'પ્રવૃત્તિ શરૂ કરો')
      : currentSlide === 3 && slotIdx < CLOTH_SLOTS.length - 1
        ? tr('Next Step', 'अगला चरण', 'આગળનું પગલું')
        : currentSlide < TOTAL_SLIDES
          ? tr('Next Slide', 'अगली स्लाइड', 'આગળની સ્લાઇડ')
          : tr('Next Page', 'अगला पृष्ठ', 'આગળનું પાનું');

  return (
    <LessonStage>
      <LessonTopBar
        sectionLabel="Multiplying & Dividing"
        partLabel="Q1–Q4"
        subtitle={tr('Book pp. 66–67', 'पृष्ठ 66–67', 'પાનું 66–67')}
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
          imageAlt="Multiplying and dividing lengths"
          headline={tr('Multiplying & Dividing Lengths!', 'लंबाई का गुणा और भाग!', 'લંબાઈનો ગુણાકાર અને ભાગાકાર!')}
          body={tr(
            'Calculate cloth for 20 shirts, scale bag cloth costs, find Anita’s embroidery thread, and divide a 12 km 600 m road across 6 days!',
            '20 शर्ट का कपड़ा गिनें, कपड़े की कीमत निकालें, अनीता का धागा गिनें और 6 दिनों में बनी सड़क का भाग करें!',
            '20 શર્ટનું કાપડ ગણો, કાપડની કિંમત, અનિતાની સાડીનો દોરો શોધો અને 6 દિવસમાં રસ્તો વહેંચો!'
          )}
          highlightNote="× 20 · 1 m = ₹20 · ÷ 6"
        />
      )}

      {/* Slide 2: Q1 Shirts Cloth */}
      {currentSlide === 2 && (
        <>
          <QuestionHeader>
            {tr(
              'Q1. 1 shirt needs 1 m 80 cm cloth. How much cloth is needed for 20 shirts?',
              'प्र.1 1 शर्ट के लिए 1 m 80 cm कपड़ा लगता है। 20 शर्ट के लिए कितना कपड़ा लगेगा?',
              'પ્ર.1 1 શર્ટ માટે 1 m 80 cm કાપડ જોઈએ. 20 શર્ટ માટે કેટલું કાપડ જોઈએ?'
            )}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex items-center justify-center px-6" data-no-tap="true">
            <div className="w-full max-w-[1060px] grid grid-cols-12 gap-8 items-center">
              <div className="col-span-6 flex items-center justify-center">
                <TailorShirtRollScene solved={shirtOk} lang={lang} />
              </div>

              <div className="col-span-6 flex flex-col gap-5 tabular-nums">
                {/* Interactive Method Explainer Tabs (Underlined, Zero Card Boxes) */}
                <div className="space-y-2">
                  <div className="flex items-center gap-5 border-b border-slate-200 pb-1">
                    <button
                      type="button"
                      onClick={() => setShirtMethod('break')}
                      className={`pb-1.5 text-xs font-bold border-b-2 cursor-pointer transition-colors ${
                        shirtMethod === 'break' ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      {tr('Method 1: Break m & cm', 'तरीका 1: m व cm तोड़ें', 'રીત 1: m અને cm છૂટા પાડો')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShirtMethod('cm')}
                      className={`pb-1.5 text-xs font-bold border-b-2 cursor-pointer transition-colors ${
                        shirtMethod === 'cm' ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      {tr('Method 2: Convert to cm', 'तरीका 2: cm में बदलें', 'રીત 2: cm માં ફેરવો')}
                    </button>
                  </div>

                  <p className="text-sm font-semibold text-slate-700 leading-relaxed">
                    {shirtMethod === 'break'
                      ? shirtOk || showAnswer
                        ? '20 × 1 m = 20 m · 20 × 80 cm = 1,600 cm = 16 m → 20 + 16 = 36 m'
                        : tr('Multiply 20 × 1 m and 20 × 80 cm, convert cm to m, then add both.', '20 × 1 m और 20 × 80 cm गुणा करें, cm को m में बदलकर जोड़ें।', '20 × 1 m અને 20 × 80 cm ગુણો, cm ને m માં ફેરવી ઉમેરો.')
                      : shirtOk || showAnswer
                        ? '1 m 80 cm = 180 cm · 20 × 180 cm = 3,600 cm = 36 m'
                        : tr('Convert 1 m 80 cm to cm first, multiply by 20, then convert back to m.', 'पहले 1 m 80 cm को cm में बदलें, 20 से गुणा कर वापस m में बदलें।', 'પહેલાં 1 m 80 cm ને cm માં ફેરવો, 20 વડે ગુણીને m માં ફેરવો.')}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  {['20 m 80 cm', '36 m', '26 m', '3,600 m'].map((opt) => {
                    const isPicked = shirtPick === opt;
                    const isCorrect = opt === '36 m';
                    let style = 'bg-white border-slate-200 text-slate-900 hover:border-blue-400 hover:bg-blue-50/50';
                    if (isPicked && isCorrect) style = 'bg-emerald-500 border-emerald-600 text-white';
                    else if (isPicked && !isCorrect) style = 'bg-rose-500 border-rose-600 text-white';

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setShirtPick(opt);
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

      {/* Slide 3: Q2 Open Cloth Cost Double Number Line */}
      {currentSlide === 3 && (
        <>
          <QuestionHeader>
            {tr(
              'Q2. 5 m cloth costs ₹100 (1 m = ₹20). Complete the double number line!',
              'प्र.2 5 m कपड़ा = ₹100 (1 m = ₹20)। संख्या रेखा पूरी करें!',
              'પ્ર.2 5 m કાપડ = ₹100 (1 m = ₹20). સંખ્યા રેખા પૂર્ણ કરો!'
            )}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-3 px-6" data-no-tap="true">
            <ClothDoubleNumberLine
              slotIdx={slotIdx}
              clothPicks={clothPicks}
              onSelectSlot={setSlotIdx}
              lang={lang}
            />

            <div className="w-full max-w-2xl flex flex-col items-center gap-2.5 tabular-nums">
              <div className="text-xl font-bold text-slate-900">
                {activeSlot.missing === 'bot' ? `${activeSlot.topText} = ?` : `${activeSlot.botText} = ?`}
              </div>
              <div className="w-full grid grid-cols-4 gap-3">
                {activeSlot.options.map((opt) => {
                  const isPicked = clothPicks[activeSlot.key] === opt;
                  const isCorrect = opt === activeSlot.expected;
                  let style = 'bg-white border-slate-200 text-slate-900 hover:border-blue-400 hover:bg-blue-50/50';
                  if (isPicked && isCorrect) style = 'bg-emerald-500 border-emerald-600 text-white';
                  else if (isPicked && !isCorrect) style = 'bg-rose-500 border-rose-600 text-white';
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setClothPicks((p) => {
                          const next = { ...p, [activeSlot.key]: opt };
                          if (CLOTH_SLOTS.every((s) => next[s.key] === s.expected)) markDone(3);
                          return next;
                        });
                      }}
                      className={`py-3.5 px-4 rounded-2xl border-2 font-bold text-lg cursor-pointer transition-colors flex items-center justify-center gap-1.5 ${style}`}
                    >
                      <span>{opt}</span>
                      {isPicked && isCorrect && <Check size={18} />}
                      {isPicked && !isCorrect && <X size={18} />}
                    </button>
                  );
                })}
              </div>
            </div>

            <StepDots total={CLOTH_SLOTS.length} current={slotIdx} onSelect={setSlotIdx} />
          </div>
        </>
      )}

      {/* Slide 4: Q3 Anita's Sari Embroidery */}
      {currentSlide === 4 && (
        <>
          <QuestionHeader>
            {tr(
              'Q3. Anita’s Sari Embroidery: 1 m thread is needed for 50 cm of sari. How much thread and cost (at ₹50/m) for a 5 m sari?',
              'प्र.3 अनीता की साड़ी की कढ़ाई: 50 cm साड़ी के लिए 1 m धागा लगता है। 5 m साड़ी के लिए कितना धागा और ₹50/m से कितनी कीमत?',
              'પ્ર.3 અનિતાની સાડીનું ભરતકામ: 50 cm સાડી માટે 1 m દોરો જોઈએ. 5 m સાડી માટે કેટલો દોરો અને ₹50/m મુજબ કેટલી કિંમત?'
            )}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex items-center justify-center px-6" data-no-tap="true">
            <div className="w-full max-w-[1060px] grid grid-cols-12 gap-8 items-center">
              <div className="col-span-6 flex items-center justify-center">
                <AnitaSariScene solved={s3Ok} lang={lang} />
              </div>

              <div className="col-span-6 flex flex-col gap-5 tabular-nums">
                <div className="space-y-1.5 text-sm font-semibold text-slate-700 border-b border-slate-200 pb-3">
                  <div>1) 5 m = 500 cm = <span className="text-pink-700 font-bold">10 × 50 cm</span></div>
                  <div>2) {tr('Each 50 cm needs 1 m thread → 10 × 1 m =', 'हर 50 cm में 1 m धागा → 10 × 1 m =', 'દરેક 50 cm માટે 1 m દોરો → 10 × 1 m =')} <span className="text-amber-700 font-bold">{s3Ok ? '10 m' : '? m'}</span></div>
                  <div>3) {tr('Cost at ₹50/m →', '₹50/m की दर से कीमत →', '₹50/m લેખે કિંમત →')} <span className="text-emerald-700 font-bold">{s3Ok ? '₹500' : '? ₹'}</span></div>
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  {SARI_OPTIONS.map((opt) => {
                    const isPicked = sariPick === opt;
                    const isCorrect = opt === '10 m · ₹500';
                    let style = 'bg-white border-slate-200 text-slate-900 hover:border-blue-400 hover:bg-blue-50/50';
                    if (isPicked && isCorrect) style = 'bg-emerald-500 border-emerald-600 text-white';
                    else if (isPicked && !isCorrect) style = 'bg-rose-500 border-rose-600 text-white';

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setSariPick(opt);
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

      {/* Slide 5: Q4 Town Road Division */}
      {currentSlide === 5 && (
        <>
          <QuestionHeader>
            {tr(
              'Q4. Town Road Division: A 12 km 600 m road is laid equally in 6 days. How much road is laid each day?',
              'प्र.4 शहर की सड़क: 12 km 600 m लंबी सड़क 6 दिनों में बराबर बनाई गई। हर दिन कितनी सड़क बनी?',
              'પ્ર.4 શહેરનો રસ્તો: 12 km 600 m લાંબો રસ્તો 6 દિવસમાં સરખો બનાવ્યો. દરરોજ કેટલો રસ્તો બન્યો?'
            )}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4 px-6" data-no-tap="true">
            <TownRoadDivisionScene solved={s4Ok} lang={lang} />

            <div className="w-full max-w-[920px] grid grid-cols-12 gap-6 items-center tabular-nums">
              {/* Open Split Division Hint */}
              <div className="col-span-5 flex flex-col gap-1.5 text-sm font-semibold text-slate-700">
                <div>12 km ÷ 6 = <span className="font-bold text-indigo-700">{s4Ok ? '2 km' : '? km'}</span></div>
                <div>600 m ÷ 6 = <span className="font-bold text-amber-700">{s4Ok ? '100 m' : '? m'}</span></div>
              </div>

              <div className="col-span-7 grid grid-cols-2 gap-3.5">
                {ROAD_OPTIONS.map((opt) => {
                  const isPicked = roadPick === opt;
                  const isCorrect = opt === '2 km 100 m';
                  let style = 'bg-white border-slate-200 text-slate-900 hover:border-blue-400 hover:bg-blue-50/50';
                  if (isPicked && isCorrect) style = 'bg-emerald-500 border-emerald-600 text-white';
                  else if (isPicked && !isCorrect) style = 'bg-rose-500 border-rose-600 text-white';

                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setRoadPick(opt);
                        if (isCorrect) {
                          markDone(5);
                          markCompleted('page-13');
                        }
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
