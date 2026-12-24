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
// Slide 2: Double Number Line 1(a) cm <-> mm (x10)
// Slide 3: Double Number Line 1(b) m <-> cm (x100)
// Slide 4: Double Number Line 1(c) km <-> m (x1000)
// Slide 5: Let Us Do Q2 (a)-(g)
// Slide 6: Let Us Do Q2 (h)-(n)
const TOTAL_SLIDES = 6;

interface DnlNode {
  key?: string;
  topText: string;
  botText: string;
  missing?: 'top' | 'bot';
  expectedText?: string;
  options?: string[];
}

const DNL_1A: DnlNode[] = [
  { topText: '1 cm', botText: '10 mm' },
  { key: 'a1', topText: '7 cm', botText: '? mm', missing: 'bot', expectedText: '70 mm', options: ['70 mm', '700 mm', '17 mm', '7 mm'] },
  { key: 'a2', topText: '15 cm', botText: '? mm', missing: 'bot', expectedText: '150 mm', options: ['15 mm', '150 mm', '1,500 mm', '25 mm'] },
  { key: 'a3', topText: '? cm', botText: '250 mm', missing: 'top', expectedText: '25 cm', options: ['2.5 cm', '25 cm', '250 cm', '2,500 cm'] },
  { key: 'a4', topText: '? cm', botText: '320 mm', missing: 'top', expectedText: '32 cm', options: ['32 cm', '320 cm', '3,200 cm', '30 cm'] },
  { key: 'a5', topText: '? cm', botText: '450 mm', missing: 'top', expectedText: '45 cm', options: ['450 cm', '45 cm', '40 cm', '54 cm'] },
  { key: 'a6', topText: '50 cm', botText: '? mm', missing: 'bot', expectedText: '500 mm', options: ['5 mm', '50 mm', '500 mm', '5,000 mm'] },
];

const DNL_1B: DnlNode[] = [
  { topText: '1 m', botText: '100 cm' },
  { key: 'b1', topText: '4 m', botText: '? cm', missing: 'bot', expectedText: '400 cm', options: ['40 cm', '400 cm', '4,000 cm', '140 cm'] },
  { key: 'b2', topText: '10 m', botText: '? cm', missing: 'bot', expectedText: '1,000 cm', options: ['100 cm', '1,000 cm', '10,000 cm', '110 cm'] },
  { key: 'b3', topText: '? m', botText: '1,200 cm', missing: 'top', expectedText: '12 m', options: ['120 m', '12 m', '1,200 m', '21 m'] },
  { key: 'b4', topText: '? m', botText: '1,400 cm', missing: 'top', expectedText: '14 m', options: ['14 m', '140 m', '1,400 m', '41 m'] },
  { key: 'b5', topText: '? m', botText: '1,700 cm', missing: 'top', expectedText: '17 m', options: ['170 m', '17 m', '71 m', '1,700 m'] },
  { key: 'b6', topText: '21 m', botText: '? cm', missing: 'bot', expectedText: '2,100 cm', options: ['210 cm', '2,100 cm', '21,000 cm', '120 cm'] },
];

const DNL_1C: DnlNode[] = [
  { topText: '1 km', botText: '1,000 m' },
  { key: 'c1', topText: '9 km', botText: '? m', missing: 'bot', expectedText: '9,000 m', options: ['90 m', '900 m', '9,000 m', '90,000 m'] },
  { key: 'c2', topText: '25 km', botText: '? m', missing: 'bot', expectedText: '25,000 m', options: ['250 m', '2,500 m', '25,000 m', '250,000 m'] },
  { key: 'c3', topText: '? km', botText: '41,000 m', missing: 'top', expectedText: '41 km', options: ['41 km', '410 km', '4,100 km', '14 km'] },
  { key: 'c4', topText: '? km', botText: '55,000 m', missing: 'top', expectedText: '55 km', options: ['550 km', '55 km', '5,500 km', '50 km'] },
  { key: 'c5', topText: '? km', botText: '67,000 m', missing: 'top', expectedText: '67 km', options: ['67 km', '670 km', '76 km', '6,700 km'] },
  { key: 'c6', topText: '82 km', botText: '? m', missing: 'bot', expectedText: '82,000 m', options: ['820 m', '8,200 m', '82,000 m', '820,000 m'] },
];

interface Q2Item {
  id: string;
  label: string;
  correct: string;
  options: string[];
  rule: string;
  partA: string;
  partB: string;
  ratioA: number; // proportional width 0..1
}

const Q2_ITEMS: Q2Item[] = [
  { id: '2a', label: '4 cm 5 mm =', correct: '45 mm', options: ['45 mm', '405 mm', '9 mm', '450 mm'], rule: '1 cm = 10 mm', partA: '40 mm', partB: '+ 5 mm', ratioA: 0.72 },
  { id: '2b', label: '89 mm =', correct: '8 cm 9 mm', options: ['8 cm 9 mm', '89 cm', '80 cm 9 mm', '9 cm 8 mm'], rule: '10 mm = 1 cm', partA: '80 mm → 8 cm', partB: '9 mm', ratioA: 0.78 },
  { id: '2c', label: '234 cm =', correct: '2,340 mm', options: ['23.4 mm', '2,340 mm', '234 mm', '23,400 mm'], rule: '1 cm = 10 mm', partA: '234 × 10', partB: '2,340 mm', ratioA: 0.55 },
  { id: '2d', label: '514 mm =', correct: '51 cm 4 mm', options: ['5 cm 14 mm', '51 cm 4 mm', '510 cm 4 mm', '51 cm 40 mm'], rule: '10 mm = 1 cm', partA: '510 mm → 51 cm', partB: '4 mm', ratioA: 0.8 },
  { id: '2e', label: '6 m 34 cm =', correct: '634 cm', options: ['634 cm', '6,034 cm', '63.4 cm', '643 cm'], rule: '1 m = 100 cm', partA: '600 cm', partB: '+ 34 cm', ratioA: 0.75 },
  { id: '2f', label: '20 m 12 cm =', correct: '2,012 cm', options: ['212 cm', '2,012 cm', '20,012 cm', '2,120 cm'], rule: '1 m = 100 cm', partA: '2,000 cm', partB: '+ 12 cm', ratioA: 0.82 },
  { id: '2g', label: '397 m =', correct: '39,700 cm', options: ['3,970 cm', '39,700 cm', '397 cm', '397,000 cm'], rule: '1 m = 100 cm', partA: '397 × 100', partB: '39,700 cm', ratioA: 0.55 },
];

const Q2_MORE: Q2Item[] = [
  { id: '2h', label: '5,792 cm =', correct: '57 m 92 cm', options: ['57 m 92 cm', '5 m 792 cm', '579 m 2 cm', '57 m 29 cm'], rule: '100 cm = 1 m', partA: '5,700 cm → 57 m', partB: '92 cm', ratioA: 0.78 },
  { id: '2i', label: '9,108 cm =', correct: '91 m 8 cm', options: ['91 m 80 cm', '91 m 8 cm', '9 m 108 cm', '910 m 8 cm'], rule: '100 cm = 1 m', partA: '9,100 cm → 91 m', partB: '8 cm', ratioA: 0.82 },
  { id: '2j', label: '34 km =', correct: '34,000 m', options: ['340 m', '3,400 m', '34,000 m', '3,004 m'], rule: '1 km = 1,000 m', partA: '34 × 1,000', partB: '34,000 m', ratioA: 0.52 },
  { id: '2k', label: '6,870 m =', correct: '6 km 870 m', options: ['6 km 870 m', '68 km 70 m', '6 km 87 m', '60 km 870 m'], rule: '1,000 m = 1 km', partA: '6,000 m → 6 km', partB: '870 m', ratioA: 0.7 },
  { id: '2l', label: '10,552 m =', correct: '10 km 552 m', options: ['1 km 552 m', '10 km 552 m', '105 km 52 m', '10 km 55 m'], rule: '1,000 m = 1 km', partA: '10,000 m → 10 km', partB: '552 m', ratioA: 0.74 },
  { id: '2m', label: '29 km 30 m =', correct: '29,030 m', options: ['29,300 m', '2,930 m', '29,030 m', '29,003 m'], rule: '1 km = 1,000 m', partA: '29,000 m', partB: '+ 30 m', ratioA: 0.8 },
  { id: '2n', label: '32 km 359 m =', correct: '32,359 m', options: ['32,359 m', '3,259 m', '320,359 m', '32,590 m'], rule: '1 km = 1,000 m', partA: '32,000 m', partB: '+ 359 m', ratioA: 0.76 },
];

/** Open, Architectural SVG Double Number Line with Multiplier / Divisor Bridge */
const DoubleNumberLineVisual: React.FC<{
  nodes: DnlNode[];
  activeIdx: number;
  picks: Record<string, string>;
  factorText: string;
  divideText: string;
  topUnit: string;
  botUnit: string;
  accentColor: string;
  onSelectIdx: (idx: number) => void;
}> = ({
  nodes,
  activeIdx,
  picks,
  factorText,
  divideText,
  topUnit,
  botUnit,
  accentColor,
  onSelectIdx,
}) => {
  const startX = 115;
  const endX = 915;
  const stepX = (endX - startX) / (nodes.length - 1);
  const topY = 72;
  const botY = 148;

  return (
    <svg viewBox="0 0 980 218" className="w-full max-w-[1060px] h-auto select-none">
      {/* Unit Labels at Left Margin */}
      <text x="18" y={topY + 5} fontSize="14" fontWeight="800" fill="#4338CA">
        {topUnit}
      </text>
      <text x="18" y={botY + 5} fontSize="14" fontWeight="800" fill="#047857">
        {botUnit}
      </text>

      {/* Conversion Multiplier Loop between Node 0 Top & Bottom */}
      <path
        d={`M ${startX - 18} ${topY + 12} C ${startX - 54} ${(topY + botY) / 2}, ${startX - 54} ${(topY + botY) / 2}, ${startX - 18} ${botY - 12}`}
        fill="none"
        stroke={accentColor}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <polygon points={`${startX - 14},${botY - 10} ${startX - 24},${botY - 16} ${startX - 21},${botY - 7}`} fill={accentColor} />
      <text x={startX - 54} y={(topY + botY) / 2 + 4} textAnchor="end" fontSize="13" fontWeight="800" fill={accentColor} style={{ fontVariantNumeric: 'tabular-nums' }}>
        {factorText}
      </text>

      {/* Parallel Upper & Lower Rails */}
      <line x1={startX - 16} y1={topY} x2={endX + 26} y2={topY} stroke="#6366F1" strokeWidth="4" strokeLinecap="round" />
      <polygon points={`${endX + 34},${topY} ${endX + 22},${topY - 6} ${endX + 22},${topY + 6}`} fill="#6366F1" />

      <line x1={startX - 16} y1={botY} x2={endX + 26} y2={botY} stroke="#10B981" strokeWidth="4" strokeLinecap="round" />
      <polygon points={`${endX + 34},${botY} ${endX + 22},${botY - 6} ${endX + 22},${botY + 6}`} fill="#10B981" />

      {/* Vertical Alignment Ticks & Interactive Nodes */}
      {nodes.map((node, idx) => {
        const x = startX + idx * stepX;
        const isBlank = Boolean(node.key);
        const isSel = idx === activeIdx;
        const solved = Boolean(node.key && picks[node.key] === node.expectedText);
        const topDisplay = node.missing === 'top' ? (solved ? node.expectedText : node.topText) : node.topText;
        const botDisplay = node.missing === 'bot' ? (solved ? node.expectedText : node.botText) : node.botText;

        const topFill =
          node.missing === 'top'
            ? solved
              ? '#059669'
              : isSel
                ? '#2563EB'
                : '#FFFFFF'
            : '#EEF2FF';
        const topStroke =
          node.missing === 'top'
            ? solved
              ? '#047857'
              : isSel
                ? '#1D4ED8'
                : '#6366F1'
            : '#A5B4FC';
        const topTextFill =
          node.missing === 'top' ? (solved || isSel ? '#FFFFFF' : '#3730A3') : '#1E1B4B';

        const botFill =
          node.missing === 'bot'
            ? solved
              ? '#059669'
              : isSel
                ? '#2563EB'
                : '#FFFFFF'
            : '#ECFDF5';
        const botStroke =
          node.missing === 'bot'
            ? solved
              ? '#047857'
              : isSel
                ? '#1D4ED8'
                : '#10B981'
            : '#6EE7B7';
        const botTextFill =
          node.missing === 'bot' ? (solved || isSel ? '#FFFFFF' : '#065F46') : '#064E3B';

        return (
          <g
            key={idx}
            transform={`translate(${x}, 0)`}
            onClick={() => isBlank && onSelectIdx(idx)}
            className={isBlank ? 'cursor-pointer' : 'cursor-default'}
          >
            {/* Active Column Subtle Highlight */}
            {isSel && (
              <rect
                x="-46"
                y="12"
                width="92"
                height="194"
                rx="14"
                fill="rgba(37, 99, 235, 0.08)"
                stroke="#93C5FD"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
            )}

            {/* Vertical Connector Between Both Number Lines */}
            <line
              x1="0"
              y1={topY}
              x2="0"
              y2={botY}
              stroke={isSel ? '#2563EB' : solved ? '#10B981' : '#CBD5E1'}
              strokeWidth={isSel ? '2.5' : '1.8'}
              strokeDasharray="4 4"
            />

            {/* Rail Dots */}
            <circle cx="0" cy={topY} r="5.5" fill={isSel ? '#2563EB' : '#6366F1'} stroke="#FFFFFF" strokeWidth="2" />
            <circle cx="0" cy={botY} r="5.5" fill={isSel ? '#2563EB' : '#10B981'} stroke="#FFFFFF" strokeWidth="2" />

            {/* Top Value Plate */}
            <rect x="-44" y="20" width="88" height="34" rx="10" fill={topFill} stroke={topStroke} strokeWidth="2" />
            <text
              x="0"
              y="42"
              textAnchor="middle"
              fontSize="14.5"
              fontWeight="800"
              fill={topTextFill}
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {topDisplay}
            </text>

            {/* Bottom Value Plate */}
            <rect x="-44" y="166" width="88" height="34" rx="10" fill={botFill} stroke={botStroke} strokeWidth="2" />
            <text
              x="0"
              y="188"
              textAnchor="middle"
              fontSize="14.5"
              fontWeight="800"
              fill={botTextFill}
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {botDisplay}
            </text>
          </g>
        );
      })}

      {/* Reverse Divisor Hint Footer */}
      <text x="515" y="114" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#64748B" style={{ fontVariantNumeric: 'tabular-nums' }}>
        {factorText} ↓ · {divideText} ↑
      </text>
    </svg>
  );
};

/** Proportional Bar Split Diagram for Slide 5 (Replaces tiny box tree) */
const UnitBarSplitVisual: React.FC<{
  item: Q2Item;
  revealed: boolean;
}> = ({ item, revealed }) => {
  const totalW = 420;
  const partAW = Math.round(totalW * item.ratioA);
  const partBW = totalW - partAW - 8;

  return (
    <svg viewBox="0 0 460 220" className="w-full max-w-[460px] h-auto select-none">
      {/* Main Whole Length Bar */}
      <text x="230" y="34" textAnchor="middle" fontSize="26" fontWeight="800" fill="#1E293B" style={{ fontVariantNumeric: 'tabular-nums' }}>
        {item.label.replace(' =', '')}
      </text>

      {/* Bracket Connecting Whole Bar to Split Pieces */}
      <rect x="20" y="50" width={totalW} height="34" rx="10" fill="#E0E7FF" stroke="#6366F1" strokeWidth="2" />
      <text x="230" y="73" textAnchor="middle" fontSize="14" fontWeight="700" fill="#3730A3" style={{ fontVariantNumeric: 'tabular-nums' }}>
        Rule: {item.rule}
      </text>

      {/* Downward Split Arrows */}
      <path d="M 140 88 L 140 112" stroke="#6366F1" strokeWidth="2.5" strokeDasharray="4 3" />
      <path d="M 355 88 L 355 112" stroke="#D97706" strokeWidth="2.5" strokeDasharray="4 3" />

      {/* Left Proportional Segment */}
      <motion.g initial={{ opacity: 0.85 }} animate={{ opacity: 1 }}>
        <rect x="20" y="116" width={partAW} height="48" rx="12" fill="#4F46E5" />
        <text
          x={20 + partAW / 2}
          y="146"
          textAnchor="middle"
          fontSize="16"
          fontWeight="800"
          fill="#FFFFFF"
          style={{ fontVariantNumeric: 'tabular-nums' }}
        >
          {revealed ? item.partA : '?'}
        </text>
      </motion.g>

      {/* Right Proportional Segment */}
      <motion.g initial={{ opacity: 0.85 }} animate={{ opacity: 1 }}>
        <rect x={28 + partAW} y="116" width={partBW} height="48" rx="12" fill="#F59E0B" />
        <text
          x={28 + partAW + partBW / 2}
          y="146"
          textAnchor="middle"
          fontSize="15"
          fontWeight="800"
          fill="#FFFFFF"
          style={{ fontVariantNumeric: 'tabular-nums' }}
        >
          {revealed ? item.partB : '?'}
        </text>
      </motion.g>

      {/* Result Summary Below */}
      <text x="230" y="198" textAnchor="middle" fontSize="15" fontWeight="700" fill={revealed ? '#047857' : '#64748B'} style={{ fontVariantNumeric: 'tabular-nums' }}>
        {revealed ? `= ${item.correct}` : 'Example: 89 mm = 80 mm + 9 mm = 8 cm 9 mm'}
      </text>
    </svg>
  );
};

export const Page9: React.FC = () => {
  const { nextTopic, markCompleted } = useAppContext();
  const { tr } = useI18n();

  const [currentSlide, setCurrentSlide] = useState(1);
  const [completedSlides, setCompletedSlides] = useState<number[]>([]);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const [activeSlotIdx, setActiveSlotIdx] = useState<number>(1);
  const [dnlPicks, setDnlPicks] = useState<Record<string, string>>({});
  const [q2Idx, setQ2Idx] = useState(0);
  const [q2MoreIdx, setQ2MoreIdx] = useState(0);
  const [q2Picks, setQ2Picks] = useState<Record<string, string>>({});

  const curNodes = currentSlide === 2 ? DNL_1A : currentSlide === 3 ? DNL_1B : DNL_1C;
  const activeNode = curNodes[activeSlotIdx] ?? curNodes[1];

  const isNodeCorrect = (n: DnlNode) => !!n.key && dnlPicks[n.key] === n.expectedText;
  const activeNodePick = activeNode.key ? dnlPicks[activeNode.key] : undefined;
  const activeNodeOk = activeNode.key ? dnlPicks[activeNode.key] === activeNode.expectedText : false;
  const allCurrentDnlOk = curNodes.filter((n) => n.key).every((n) => isNodeCorrect(n));

  const curQ2 = currentSlide === 6 ? Q2_MORE[q2MoreIdx] : Q2_ITEMS[q2Idx];
  const curQ2Pick = q2Picks[curQ2.id];
  const curQ2Ok = curQ2Pick === curQ2.correct;
  const allQ2Ok = Q2_ITEMS.every((item) => q2Picks[item.id] === item.correct);
  const allQ2MoreOk = Q2_MORE.every((item) => q2Picks[item.id] === item.correct);

  const markDone = (s: number) => setCompletedSlides((p) => (p.includes(s) ? p : [...p, s]));

  const selectSlide = (s: number) => {
    setCurrentSlide(s);
    setShowClue(false);
    setShowAnswer(false);
    if (s >= 2 && s <= 4) setActiveSlotIdx(1);
  };

  const handleReset = () => {
    setShowClue(false);
    setShowAnswer(false);
    if (currentSlide === 1) {
      setActiveSlotIdx(1);
      setDnlPicks({});
      setQ2Idx(0);
      setQ2MoreIdx(0);
      setQ2Picks({});
      setCompletedSlides([]);
    } else if (currentSlide >= 2 && currentSlide <= 4) {
      const keys = curNodes.map((n) => n.key).filter(Boolean) as string[];
      setDnlPicks((prev) => {
        const next = { ...prev };
        keys.forEach((k) => delete next[k]);
        return next;
      });
      setActiveSlotIdx(1);
      setCompletedSlides((p) => p.filter((s) => s !== currentSlide));
    } else if (currentSlide === 5) {
      setQ2Idx(0);
      setQ2Picks((prev) => {
        const next = { ...prev };
        Q2_ITEMS.forEach((it) => delete next[it.id]);
        return next;
      });
      setCompletedSlides((p) => p.filter((s) => s !== 5));
    } else if (currentSlide === 6) {
      setQ2MoreIdx(0);
      setQ2Picks((prev) => {
        const next = { ...prev };
        Q2_MORE.forEach((it) => delete next[it.id]);
        return next;
      });
      setCompletedSlides((p) => p.filter((s) => s !== 6));
    }
  };

  const handleAction = () => {
    if (currentSlide === 1) {
      markDone(1);
      selectSlide(2);
    } else if (currentSlide >= 2 && currentSlide <= 4) {
      if (activeSlotIdx < curNodes.length - 1) {
        setActiveSlotIdx((i) => i + 1);
      } else {
        markDone(currentSlide);
        selectSlide(currentSlide + 1);
      }
    } else if (currentSlide === 5) {
      if (q2Idx < Q2_ITEMS.length - 1) {
        setQ2Idx((i) => i + 1);
      } else {
        markDone(5);
        selectSlide(6);
      }
    } else if (q2MoreIdx < Q2_MORE.length - 1) {
      setQ2MoreIdx((i) => i + 1);
    } else {
      markDone(6);
      markCompleted('page-9');
      nextTopic();
    }
  };

  const handlePrevious = () => {
    if (currentSlide >= 2 && currentSlide <= 4 && activeSlotIdx > 1) {
      setActiveSlotIdx((i) => i - 1);
      return;
    }
    if (currentSlide === 5 && q2Idx > 0) {
      setQ2Idx((i) => i - 1);
      return;
    }
    if (currentSlide === 6 && q2MoreIdx > 0) {
      setQ2MoreIdx((i) => i - 1);
      return;
    }
    if (currentSlide > 1) selectSlide(currentSlide - 1);
  };

  const clueText =
    currentSlide === 2
      ? '1 cm = 10 mm → multiply by 10 or divide by 10'
      : currentSlide === 3
        ? '1 m = 100 cm → multiply by 100 or divide by 100'
        : currentSlide === 4
          ? '1 km = 1,000 m → multiply by 1,000 or divide by 1,000'
          : currentSlide === 5
            ? '89 mm = 80 mm + 9 mm = 8 cm 9 mm'
            : tr('100 cm = 1 m (last 2 digits are cm). 1,000 m = 1 km (last 3 digits are m).', '100 cm = 1 m (आखिरी 2 अंक cm)। 1,000 m = 1 km (आखिरी 3 अंक m)।', '100 cm = 1 m (છેલ્લા 2 અંક cm). 1,000 m = 1 km (છેલ્લા 3 અંક m).');

  const answerText =
    currentSlide === 2
      ? '70 mm, 150 mm, 25 cm, 32 cm, 45 cm, 500 mm'
      : currentSlide === 3
        ? '400 cm, 1,000 cm, 12 m, 14 m, 17 m, 2,100 cm'
        : currentSlide === 4
          ? '9,000 m, 25,000 m, 41 km, 55 km, 67 km, 82,000 m'
          : `${curQ2.label} ${curQ2.correct}`;

  const feedback =
    currentSlide === 1
      ? tr('Use ×10, ×100, and ×1,000 double number lines to jump between units!', '×10, ×100 और ×1,000 से इकाइयों के बीच बदलना सीखें!', '×10, ×100 અને ×1,000 થી એકમો વચ્ચે ફેરફાર શીખો!')
      : currentSlide >= 2 && currentSlide <= 4
        ? allCurrentDnlOk
          ? tr('All blanks on this double number line are complete!', 'इस दोहरी संख्या रेखा के सभी खाली स्थान पूरे हो गए!', 'આ બેવડી સંખ્યા રેખાની બધી ખાલી જગ્યાઓ પૂર્ણ થઈ!')
          : activeNodeOk
            ? `${activeNode.missing === 'bot' ? `${activeNode.topText} = ${activeNode.expectedText}` : `${activeNode.expectedText} = ${activeNode.botText}`}`
            : activeNodePick
              ? tr('Check the conversion rule above and try another option.', 'ऊपर दिया गया नियम देखें और दूसरा विकल्प चुनें।', 'ઉપરનો નિયમ જોઈ બીજો વિકલ્પ પસંદ કરો.')
              : tr('Tap any blank on the line, then pick the matching conversion.', 'रेखा पर कोई खाली स्थान चुनें, फिर सही मान पर टैप करें।', 'રેખા પર ખાલી જગ્યા પસંદ કરી સાચું માપ ચૂંટો.')
        : curQ2Ok
          ? `${curQ2.label} ${curQ2.correct}`
          : curQ2Pick
            ? tr('Look at the split bar on the left and try again.', 'बाईं तरफ़ का विभाजन देखकर फिर प्रयास करें।', 'ડાબી બાજુનો ભાગ જોઈ ફરી પ્રયાસ કરો.')
            : tr('Pick the matching unit conversion for this question.', 'इस प्रश्न के लिए सही इकाई रूपांतरण चुनें।', 'આ પ્રશ્ન માટે સાચું એકમ રૂપાંતર પસંદ કરો.');

  const mascotMood =
    currentSlide === 1
      ? 'wave'
      : (currentSlide >= 2 && currentSlide <= 4 && (activeNodeOk || allCurrentDnlOk)) ||
          (currentSlide === 5 && (curQ2Ok || allQ2Ok)) ||
          (currentSlide === 6 && (curQ2Ok || allQ2MoreOk))
        ? 'dance'
        : (currentSlide >= 2 && currentSlide <= 4 && activeNodePick) ||
            ((currentSlide === 5 || currentSlide === 6) && curQ2Pick)
          ? 'thinking'
          : 'curious';

  const feedbackTone =
    (currentSlide >= 2 && currentSlide <= 4 && activeNodeOk) ||
    ((currentSlide === 5 || currentSlide === 6) && curQ2Ok)
      ? 'success'
      : (currentSlide >= 2 && currentSlide <= 4 && activeNodePick && !activeNodeOk) ||
          ((currentSlide === 5 || currentSlide === 6) && curQ2Pick && !curQ2Ok)
        ? 'error'
        : 'neutral';

  const hasSubNext =
    (currentSlide >= 2 && currentSlide <= 4 && activeSlotIdx < curNodes.length - 1) ||
    (currentSlide === 5 && q2Idx < Q2_ITEMS.length - 1) ||
    (currentSlide === 6 && q2MoreIdx < Q2_MORE.length - 1);

  const actionLabel =
    currentSlide === 1
      ? tr('Start Activity', 'गतिविधि शुरू करें', 'પ્રવૃત્તિ શરૂ કરો')
      : hasSubNext
        ? tr('Next Step', 'अगला चरण', 'આગળનું પગલું')
        : currentSlide < TOTAL_SLIDES
          ? tr('Next Slide', 'अगली स्लाइड', 'આગળની સ્લાઇડ')
          : tr('Next Page', 'अगला पृष्ठ', 'આગળનું પાનું');

  const dnlQuestionText =
    currentSlide === 2
      ? tr('1 (a) Complete the Double Number Line: cm ↔ mm (1 cm = 10 mm)', '1 (a) दोहरी संख्या रेखा पूरी करें: cm ↔ mm (1 cm = 10 mm)', '1 (a) બેવડી સંખ્યા રેખા પૂર્ણ કરો: cm ↔ mm (1 cm = 10 mm)')
      : currentSlide === 3
        ? tr('1 (b) Complete the Double Number Line: m ↔ cm (1 m = 100 cm)', '1 (b) दोहरी संख्या रेखा पूरी करें: m ↔ cm (1 m = 100 cm)', '1 (b) બેવડી સંખ્યા રેખા પૂર્ણ કરો: m ↔ cm (1 m = 100 cm)')
        : tr('1 (c) Complete the Double Number Line: km ↔ m (1 km = 1,000 m)', '1 (c) दोहरी संख्या रेखा पूरी करें: km ↔ m (1 km = 1,000 m)', '1 (c) બેવડી સંખ્યા રેખા પૂર્ણ કરો: km ↔ m (1 km = 1,000 m)');

  const dnlMeta =
    currentSlide === 2
      ? { factor: '× 10', div: '÷ 10', topU: 'cm', botU: 'mm', accent: '#D97706' }
      : currentSlide === 3
        ? { factor: '× 100', div: '÷ 100', topU: 'm', botU: 'cm', accent: '#0284C7' }
        : { factor: '× 1,000', div: '÷ 1,000', topU: 'km', botU: 'm', accent: '#059669' };

  const topBarLabels =
    currentSlide >= 2 && currentSlide <= 4
      ? { section: 'Let Us Do', part: 'Double Number Lines (Q1)', sub: tr('Book p. 63', 'पृष्ठ 63', 'પાનું 63') }
      : currentSlide >= 5
        ? { section: 'Let Us Do', part: 'Unit Conversions (Q2)', sub: tr('Book pp. 63–64', 'पृष्ठ 63–64', 'પાનું 63–64') }
        : { section: 'Let Us Do', part: 'Double Number Lines & Q2', sub: tr('Book p. 63', 'पृष्ठ 63', 'પાનું 63') };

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
          imageSrc="/images/long-distance-tools.jpg"
          imageAlt="Double number lines and unit conversions"
          headline={tr('Double Number Lines!', 'दोहरी संख्या रेखा!', 'બેવડી સંખ્યા રેખા!')}
          body={tr(
            'Jump smoothly between mm, cm, m, and km using ×10, ×100, and ×1,000 double number lines!',
            '×10, ×100 और ×1,000 की मदद से mm, cm, m और km के बीच आसानी से बदलना सीखें!',
            '×10, ×100 અને ×1,000 ની મદદથી mm, cm, m અને km વચ્ચે ફેરફાર શીખો!'
          )}
          highlightNote="×10 · ×100 · ×1,000"
        />
      )}

      {currentSlide >= 2 && currentSlide <= 4 && (
        <>
          <QuestionHeader>{dnlQuestionText}</QuestionHeader>
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4 px-6" data-no-tap="true">
            <DoubleNumberLineVisual
              nodes={curNodes}
              activeIdx={activeSlotIdx}
              picks={dnlPicks}
              factorText={dnlMeta.factor}
              divideText={dnlMeta.div}
              topUnit={dnlMeta.topU}
              botUnit={dnlMeta.botU}
              accentColor={dnlMeta.accent}
              onSelectIdx={setActiveSlotIdx}
            />

            {activeNode.key && activeNode.options && (
              <div className="w-full max-w-4xl flex flex-col items-center gap-3 tabular-nums">
                <div className="text-2xl font-bold text-slate-900">
                  {activeNode.missing === 'bot' ? `${activeNode.topText} = ?` : `${activeNode.botText} = ?`}
                </div>
                <div className="w-full grid grid-cols-4 gap-3.5">
                  {activeNode.options.map((opt) => {
                    const isPicked = dnlPicks[activeNode.key!] === opt;
                    const isCorrect = opt === activeNode.expectedText;
                    let style = 'bg-white border-slate-200 text-slate-900 hover:border-blue-400 hover:bg-blue-50/50';
                    if (isPicked && isCorrect) style = 'bg-emerald-500 border-emerald-600 text-white';
                    else if (isPicked && !isCorrect) style = 'bg-rose-500 border-rose-600 text-white';

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setDnlPicks((p) => {
                            const next = { ...p, [activeNode.key!]: opt };
                            if (curNodes.filter((n) => n.key).every((n) => next[n.key!] === n.expectedText)) {
                              markDone(currentSlide);
                            }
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
            )}

            <StepDots
              total={curNodes.length - 1}
              current={Math.max(0, activeSlotIdx - 1)}
              onSelect={(idx) => setActiveSlotIdx(idx + 1)}
            />
          </div>
        </>
      )}

      {currentSlide === 5 && (
        <>
          <QuestionHeader>
            {tr(
              `Let Us Do · Q2 (${String.fromCharCode(97 + q2Idx)}): Convert ${curQ2.label} ?`,
              `आइए करें · प्र.2 (${String.fromCharCode(97 + q2Idx)}): बदलें ${curQ2.label} ?`,
              `ચાલો કરીએ · પ્ર.2 (${String.fromCharCode(97 + q2Idx)}): ફેરવો ${curQ2.label} ?`
            )}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-5 px-6" data-no-tap="true">
            {/* Clean Underlined Tabs (No Pill Chips) */}
            <div className="flex items-center justify-center gap-6 border-b border-slate-200/90 tabular-nums">
              {Q2_ITEMS.map((item, i) => {
                const ok = q2Picks[item.id] === item.correct;
                const active = q2Idx === i;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setQ2Idx(i)}
                    className={`pb-2 text-base font-semibold border-b-2 -mb-px cursor-pointer transition-colors inline-flex items-center gap-1 ${
                      active
                        ? 'border-blue-600 text-blue-700'
                        : ok
                          ? 'border-transparent text-emerald-700 hover:text-emerald-900'
                          : 'border-transparent text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    <span>({String.fromCharCode(97 + i)})</span>
                    {ok && <Check size={14} />}
                  </button>
                );
              })}
            </div>

            <div className="w-full max-w-[1060px] grid grid-cols-12 gap-8 items-center">
              <div className="col-span-5 flex items-center justify-center">
                <UnitBarSplitVisual item={curQ2} revealed={curQ2Ok || showAnswer} />
              </div>

              <div className="col-span-7 flex flex-col gap-4 tabular-nums">
                <div className="text-4xl font-bold text-slate-900">{curQ2.label} ?</div>
                <div className="grid grid-cols-2 gap-3.5">
                  {curQ2.options.map((opt) => {
                    const isPicked = q2Picks[curQ2.id] === opt;
                    const isCorrect = opt === curQ2.correct;
                    let style = 'bg-white border-slate-200 text-slate-900 hover:border-blue-400 hover:bg-blue-50/50';
                    if (isPicked && isCorrect) style = 'bg-emerald-500 border-emerald-600 text-white';
                    else if (isPicked && !isCorrect) style = 'bg-rose-500 border-rose-600 text-white';

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setQ2Picks((p) => {
                            const next = { ...p, [curQ2.id]: opt };
                            if (Q2_ITEMS.every((it) => next[it.id] === it.correct)) {
                              markDone(5);
                            }
                            return next;
                          });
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

            <StepDots total={Q2_ITEMS.length} current={q2Idx} onSelect={setQ2Idx} />
          </div>
        </>
      )}

      {currentSlide === 6 && (
        <>
          <QuestionHeader>
            {tr(
              `Let Us Do · Q2 (${String.fromCharCode(104 + q2MoreIdx)}): Convert ${curQ2.label} ?`,
              `आइए करें · प्र.2 (${String.fromCharCode(104 + q2MoreIdx)}): बदलें ${curQ2.label} ?`,
              `ચાલો કરીએ · પ્ર.2 (${String.fromCharCode(104 + q2MoreIdx)}): ફેરવો ${curQ2.label} ?`
            )}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-5 px-6" data-no-tap="true">
            <div className="flex items-center justify-center gap-6 border-b border-slate-200/90 tabular-nums">
              {Q2_MORE.map((item, i) => {
                const ok = q2Picks[item.id] === item.correct;
                const active = q2MoreIdx === i;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setQ2MoreIdx(i)}
                    className={`pb-2 text-base font-semibold border-b-2 -mb-px cursor-pointer transition-colors inline-flex items-center gap-1 ${
                      active
                        ? 'border-blue-600 text-blue-700'
                        : ok
                          ? 'border-transparent text-emerald-700 hover:text-emerald-900'
                          : 'border-transparent text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    <span>({String.fromCharCode(104 + i)})</span>
                    {ok && <Check size={14} />}
                  </button>
                );
              })}
            </div>

            <div className="w-full max-w-[1060px] grid grid-cols-12 gap-8 items-center">
              <div className="col-span-5 flex items-center justify-center">
                <UnitBarSplitVisual item={curQ2} revealed={curQ2Ok || showAnswer} />
              </div>

              <div className="col-span-7 flex flex-col gap-4 tabular-nums">
                <div className="text-4xl font-bold text-slate-900">{curQ2.label} ?</div>
                <div className="grid grid-cols-2 gap-3.5">
                  {curQ2.options.map((opt) => {
                    const isPicked = q2Picks[curQ2.id] === opt;
                    const isCorrect = opt === curQ2.correct;
                    let style = 'bg-white border-slate-200 text-slate-900 hover:border-blue-400 hover:bg-blue-50/50';
                    if (isPicked && isCorrect) style = 'bg-emerald-500 border-emerald-600 text-white';
                    else if (isPicked && !isCorrect) style = 'bg-rose-500 border-rose-600 text-white';

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setQ2Picks((p) => {
                            const next = { ...p, [curQ2.id]: opt };
                            if (Q2_MORE.every((it) => next[it.id] === it.correct)) {
                              markDone(6);
                              markCompleted('page-9');
                            }
                            return next;
                          });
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

            <StepDots total={Q2_MORE.length} current={q2MoreIdx} onSelect={setQ2MoreIdx} />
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
