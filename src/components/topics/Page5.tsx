import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Check, Plus, RotateCcw, X } from 'lucide-react';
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
// Slide 2: Interactive Rope-Joiner Lab (1,000 m = 1 km) with Illustrated Braided Rope Segments
// Slide 3: Animated 1 km Suspension Rope Bridge Builder Game (5 rounds via StepDots)
const TOTAL_SLIDES = 3;

const LAB_ROPES = [
  { len: 500, needed: 2, fill: '#0284C7', stroke: '#0369A1', strand: '#7DD3FC' },
  { len: 250, needed: 4, fill: '#059669', stroke: '#047857', strand: '#6EE7B7' },
  { len: 200, needed: 5, fill: '#D97706', stroke: '#B45309', strand: '#FDE68A' },
  { len: 100, needed: 10, fill: '#7C3AED', stroke: '#6D28D9', strand: '#DDD6FE' },
];

interface BridgeRound {
  id: string;
  ropeLen: number;
  correct: number;
  options: number[];
}

const BRIDGE_ROUNDS: BridgeRound[] = [
  { id: 'r100', ropeLen: 100, correct: 10, options: [5, 10, 20, 100] },
  { id: 'r10', ropeLen: 10, correct: 100, options: [10, 50, 100, 1000] },
  { id: 'r200', ropeLen: 200, correct: 5, options: [2, 4, 5, 10] },
  { id: 'r500', ropeLen: 500, correct: 2, options: [2, 4, 5, 10] },
  { id: 'r250', ropeLen: 250, correct: 4, options: [2, 4, 5, 8] },
];

/** Illustrated Braided Rope-Joiner SVG (Slide 2) — directly on clean backdrop, zero nested cards. */
const RopeJoinerTrack: React.FC<{
  ropeLen: number;
  needed: number;
  ropesAdded: number;
  fill: string;
  stroke: string;
  strand: string;
  onSelectCount: (count: number) => void;
}> = ({ ropeLen, needed, ropesAdded, fill, stroke, strand, onSelectCount }) => {
  const span = 840; // x = 60 .. 900
  const startX = 60;
  const segW = span / needed;
  const gap = needed > 5 ? 6 : 10;

  return (
    <svg viewBox="0 0 960 175" className="w-full h-auto overflow-visible select-none">
      {/* Left & Right Anchor Timber Posts */}
      <rect x="44" y="42" width="16" height="76" rx="5" fill="#78350F" stroke="#451A03" strokeWidth="2" />
      <circle cx="52" cy="78" r="5" fill="#FBBF24" />
      <rect x="900" y="42" width="16" height="76" rx="5" fill="#78350F" stroke="#451A03" strokeWidth="2" />
      <circle cx="908" cy="78" r="5" fill="#FBBF24" />

      {/* Finish Flag atop Right Post when 1,000 m reached */}
      <g transform="translate(908, 12)">
        <line x1="0" y1="0" x2="0" y2="32" stroke="#334155" strokeWidth="2.5" />
        <path
          d="M 1 2 L 28 10 L 1 18 Z"
          fill={ropesAdded >= needed ? '#059669' : '#94A3B8'}
        />
      </g>

      {/* Baseline Ruler Axis */}
      <line x1="60" y1="132" x2="900" y2="132" stroke="#CBD5E1" strokeWidth="2" />
      {[0, 0.5, 1].map((t) => {
        const rx = startX + t * span;
        const lbl = t === 0 ? '0 m' : t === 0.5 ? '500 m' : '1,000 m (1 km)';
        return (
          <g key={t} transform={`translate(${rx}, 132)`}>
            <line x1="0" y1="-5" x2="0" y2="6" stroke="#64748B" strokeWidth="2" />
            <text
              x="0"
              y="24"
              textAnchor={t === 0 ? 'start' : t === 1 ? 'end' : 'middle'}
              fontSize="13.5"
              fontWeight="700"
              fill={t === 1 && ropesAdded >= needed ? '#059669' : '#475569'}
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {lbl}
            </text>
          </g>
        );
      })}

      {/* Interactive Rope Segments */}
      {Array.from({ length: needed }).map((_, idx) => {
        const sx = startX + idx * segW + gap / 2;
        const w = segW - gap;
        const filled = idx < ropesAdded;
        const twistCount = Math.max(2, Math.floor(w / 22));

        return (
          <g
            key={idx}
            onClick={() => onSelectCount(idx + 1)}
            className="cursor-pointer"
          >
            {/* Empty Dashed Guide or Solid Braided Rope */}
            {filled ? (
              <motion.g initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
                {/* Rope Cylinder */}
                <rect x={sx} y="64" width={w} height="28" rx="14" fill={fill} stroke={stroke} strokeWidth="2" />
                {/* Diagonal Braided Strand Lines */}
                {Array.from({ length: twistCount }).map((__, ti) => {
                  const tx = sx + 12 + ti * ((w - 24) / Math.max(1, twistCount - 1));
                  return (
                    <line
                      key={ti}
                      x1={tx - 4}
                      y1="66"
                      x2={tx + 4}
                      y2="90"
                      stroke={strand}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      opacity="0.65"
                    />
                  );
                })}
                {/* Brass Coupler Knot on Right Join */}
                {idx < needed - 1 && (
                  <rect x={sx + w - 2} y="68" width={gap + 4} height="20" rx="4" fill="#F59E0B" stroke="#92400E" strokeWidth="1.5" />
                )}
                {/* Rope Length Label Above Segment */}
                <text
                  x={sx + w / 2}
                  y="52"
                  textAnchor="middle"
                  fontSize={needed >= 10 ? '12' : '14'}
                  fontWeight="700"
                  fill="#0F172A"
                  style={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  {ropeLen} m
                </text>
              </motion.g>
            ) : (
              <g>
                <rect
                  x={sx}
                  y="66"
                  width={w}
                  height="24"
                  rx="12"
                  fill="rgba(255,255,255,0.6)"
                  stroke="#94A3B8"
                  strokeWidth="2"
                  strokeDasharray="6 5"
                />
                <text
                  x={sx + w / 2}
                  y="83"
                  textAnchor="middle"
                  fontSize={needed >= 10 ? '11.5' : '13'}
                  fontWeight="600"
                  fill="#64748B"
                  style={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  {ropeLen} m
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
};

/** Architectural Canyon & Suspension Rope Bridge Scene (Slide 3) — zero emojis, drives across full span. */
const RopeBridgeScene: React.FC<{
  roundId: string;
  ropeLen: number;
  pickedCount?: number;
  isCorrect: boolean;
}> = ({ roundId, ropeLen, pickedCount, isCorrect }) => {
  const builtMeters = pickedCount != null ? pickedCount * ropeLen : 0;
  const span = 720; // cliff gap x = 120 .. 840
  const startX = 120;
  const endX = 840;
  const ratio = pickedCount != null ? Math.min(1.12, builtMeters / 1000) : 0;
  const builtWidth = ratio * span;
  const plankCount = pickedCount != null ? Math.min(16, Math.max(2, pickedCount)) : 0;
  const plankColor = isCorrect ? '#059669' : '#E11D48';
  const plankStroke = isCorrect ? '#065F46' : '#9F1239';

  return (
    <svg viewBox="0 0 960 255" className="w-full h-auto max-h-[275px] overflow-visible select-none">
      <defs>
        <linearGradient id="canyonWater" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
        <linearGradient id="cliffStoneL" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#92400E" />
          <stop offset="100%" stopColor="#78350F" />
        </linearGradient>
        <linearGradient id="cliffStoneR" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#78350F" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
      </defs>

      {/* River Water across the Canyon Floor */}
      <rect x="90" y="198" width="780" height="44" rx="8" fill="url(#canyonWater)" />
      <path d="M 150 214 Q 185 207 220 214 T 290 214 T 360 214" fill="none" stroke="#BAE6FD" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
      <path d="M 520 222 Q 555 215 590 222 T 660 222 T 730 222" fill="none" stroke="#BAE6FD" strokeWidth="2.5" strokeLinecap="round" opacity="0.65" />

      {/* Left Cliff & Green Plateau (0 m Start) */}
      <path d="M 12 138 L 122 138 L 138 242 L 12 242 Z" fill="url(#cliffStoneL)" />
      <rect x="12" y="130" width="112" height="14" rx="6" fill="#16A34A" />
      {/* Left Wooden Bridge Tower */}
      <rect x="108" y="72" width="12" height="62" rx="3" fill="#451A03" />
      <circle cx="114" cy="74" r="4.5" fill="#FBBF24" />

      {/* Right Cliff & Green Plateau (1,000 m = 1 km Finish) */}
      <path d="M 838 138 L 948 138 L 948 242 L 822 242 Z" fill="url(#cliffStoneR)" />
      <rect x="836" y="130" width="112" height="14" rx="6" fill="#16A34A" />
      {/* Right Wooden Bridge Tower */}
      <rect x="840" y="72" width="12" height="62" rx="3" fill="#451A03" />
      <circle cx="846" cy="74" r="4.5" fill="#FBBF24" />

      {/* Checkered Finish Banner Post on Right Cliff */}
      <g transform="translate(904, 68)">
        <line x1="0" y1="0" x2="0" y2="62" stroke="#1E293B" strokeWidth="3" />
        <rect x="1" y="2" width="32" height="20" rx="2" fill={isCorrect ? '#059669' : '#334155'} />
        <rect x="4" y="5" width="7" height="7" fill="#FFFFFF" />
        <rect x="18" y="5" width="7" height="7" fill="#FFFFFF" />
        <rect x="11" y="12" width="7" height="7" fill="#FFFFFF" />
        <rect x="25" y="12" width="6" height="7" fill="#FFFFFF" />
      </g>

      {/* Main Suspension Cable Guide */}
      <path
        d="M 114 74 Q 480 122 846 74"
        fill="none"
        stroke={isCorrect ? '#D97706' : '#CBD5E1'}
        strokeWidth="3"
        strokeDasharray={isCorrect ? undefined : '6 5'}
      />

      {/* Baseline 1,000 m Gap Reference Guide */}
      <line x1={startX} y1="138" x2={endX} y2="138" stroke="#94A3B8" strokeWidth="2" strokeDasharray="8 6" />

      {/* Built Rope Bridge Planks & Hanger Cables */}
      {pickedCount != null && (
        <motion.g
          key={`${roundId}-${pickedCount}`}
          initial={{ opacity: 0.4 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25 }}
        >
          {/* Continuous Main Deck Cable */}
          <motion.rect
            x={startX}
            y={131}
            height={11}
            rx={5}
            initial={{ width: 0 }}
            animate={{ width: builtWidth }}
            transition={{ type: 'spring', stiffness: 120, damping: 18 }}
            fill={plankColor}
            stroke={plankStroke}
            strokeWidth="1.5"
          />

          {/* Segmented Rope Plank Dividers & Vertical Suspension Hangers */}
          {Array.from({ length: plankCount }).map((_, idx) => {
            const segX = startX + ((idx + 0.5) / plankCount) * builtWidth;
            const t = Math.min(1, (segX - startX) / span);
            const cableY = (1 - t) * (1 - t) * 74 + 2 * (1 - t) * t * 98 + t * t * 74;
            return (
              <g key={idx}>
                {segX <= endX && (
                  <line x1={segX} y1={cableY} x2={segX} y2={131} stroke={isCorrect ? '#F59E0B' : '#94A3B8'} strokeWidth="1.5" opacity="0.85" />
                )}
                {idx > 0 && (
                  <line
                    x1={startX + (idx / plankCount) * builtWidth}
                    y1={131}
                    x2={startX + (idx / plankCount) * builtWidth}
                    y2={142}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                    opacity="0.7"
                  />
                )}
              </g>
            );
          })}
        </motion.g>
      )}

      {/* Custom Vector Explorer Vehicle (drives across full bridge when exact 1,000 m!) */}
      <motion.g
        key={`jeep-${roundId}-${isCorrect ? 'go' : 'wait'}`}
        initial={{ x: 58 }}
        animate={{ x: isCorrect ? 865 : pickedCount != null && builtMeters < 1000 ? 92 : 58 }}
        transition={{ duration: isCorrect ? 1.25 : 0.4, ease: 'easeInOut' }}
      >
        {/* Wheels */}
        <circle cx="-13" cy="126" r="6.5" fill="#1E293B" />
        <circle cx="-13" cy="126" r="2.5" fill="#CBD5E1" />
        <circle cx="13" cy="126" r="6.5" fill="#1E293B" />
        <circle cx="13" cy="126" r="2.5" fill="#CBD5E1" />
        {/* Chassis */}
        <rect x="-22" y="108" width="44" height="16" rx="5" fill="#2563EB" />
        {/* Cabin */}
        <path d="M -14 108 L -8 95 L 11 95 L 16 108 Z" fill="#3B82F6" />
        <polygon points="-5,97 8,97 12,107 -9,107" fill="#E0F2FE" />
        {/* Headlight */}
        <circle cx="21" cy="114" r="2.5" fill="#FDE047" />
      </motion.g>

      {/* Clean Distance Annotations directly in Scene */}
      <text x="64" y="164" textAnchor="middle" fontSize="13" fontWeight="700" fill="#FFFFFF" style={{ fontVariantNumeric: 'tabular-nums' }}>
        0 m
      </text>
      <text x="480" y="168" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#0F172A" style={{ fontVariantNumeric: 'tabular-nums', paintOrder: 'stroke', stroke: '#f5f6f8', strokeWidth: '4px' }}>
        {pickedCount != null
          ? `${pickedCount} × ${ropeLen} m = ${builtMeters.toLocaleString()} m`
          : `Gap = 1,000 m (1 km)`}
      </text>
      <text x="896" y="164" textAnchor="middle" fontSize="13" fontWeight="700" fill="#FFFFFF" style={{ fontVariantNumeric: 'tabular-nums' }}>
        1,000 m
      </text>
    </svg>
  );
};

export const Page5: React.FC = () => {
  const { nextTopic, markCompleted } = useAppContext();
  const { tr } = useI18n();

  const [currentSlide, setCurrentSlide] = useState(1);
  const [completedSlides, setCompletedSlides] = useState<number[]>([]);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  // Slide 2: Rope-Joiner Lab
  const [labIdx, setLabIdx] = useState(0);
  const [ropesAdded, setRopesAdded] = useState(1);

  // Slide 3: Rope Bridge Builder Game
  const [roundIdx, setRoundIdx] = useState(0);
  const [pickedMap, setPickedMap] = useState<Record<string, number>>({});

  const curLab = LAB_ROPES[labIdx];
  const currentTotalM = ropesAdded * curLab.len;
  const labFull = currentTotalM >= 1000;

  const curRound = BRIDGE_ROUNDS[roundIdx];
  const curPick = pickedMap[curRound.id];
  const curOk = curPick === curRound.correct;
  const allRoundsOk = BRIDGE_ROUNDS.every((r) => pickedMap[r.id] === r.correct);

  const builtMeters = curPick != null ? curPick * curRound.ropeLen : 0;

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
      setLabIdx(0);
      setRopesAdded(1);
      setRoundIdx(0);
      setPickedMap({});
      setCompletedSlides([]);
    } else if (currentSlide === 2) {
      setRopesAdded(1);
      setCompletedSlides((p) => p.filter((s) => s !== 2));
    } else if (currentSlide === 3) {
      setRoundIdx(0);
      setPickedMap({});
      setCompletedSlides((p) => p.filter((s) => s !== 3));
    }
  };

  const handleAction = () => {
    if (currentSlide === 1) {
      markDone(1);
      selectSlide(2);
    } else if (currentSlide === 2) {
      markDone(2);
      selectSlide(3);
    } else if (roundIdx < BRIDGE_ROUNDS.length - 1) {
      setRoundIdx((i) => i + 1);
    } else {
      markDone(3);
      markCompleted('page-5');
      nextTopic();
    }
  };

  const handlePrevious = () => {
    if (currentSlide === 3 && roundIdx > 0) {
      setRoundIdx((i) => i - 1);
      return;
    }
    if (currentSlide > 1) selectSlide(currentSlide - 1);
  };

  const clueText =
    currentSlide === 2
      ? `${curLab.len} m × ${curLab.needed} = 1,000 m (1 km)`
      : `${curRound.ropeLen} m × ${curRound.correct} = 1,000 m (1 km)`;

  const answerText =
    currentSlide === 2
      ? `${curLab.needed} ropes of ${curLab.len} m = 1,000 m (1 km)`
      : `${curRound.correct} ropes (${curRound.correct} × ${curRound.ropeLen} m = 1,000 m)`;

  const feedback =
    currentSlide === 1
      ? tr('Kilo means 1,000! So 1,000 metres = 1 kilometre (1 km).', 'किलो का मतलब है 1,000! इसलिए 1,000 मीटर = 1 किलोमीटर (1 km)।', 'કિલો એટલે 1,000! એટલે 1,000 મીટર = 1 કિલોમીટર (1 km).')
      : currentSlide === 2
        ? labFull
          ? tr(`Complete: ${curLab.needed} ropes of ${curLab.len} m make 1,000 m = 1 km!`, `पूरा हुआ: ${curLab.len} m की ${curLab.needed} रस्सियों से 1 km बना!`, `પૂરું: ${curLab.len} m ના ${curLab.needed} દોરડાંથી 1 km બન્યું!`)
          : tr(`Tap "+ Add ${curLab.len} m Rope" or click a dashed slot to reach 1,000 m.`, `1,000 m तक पहुँचने के लिए "+ ${curLab.len} m रस्सी जोड़ें" या खाली हिस्सा दबाएँ।`, `1,000 m સુધી પહોંચવા "+ ${curLab.len} m દોરડું" અથવા ખાલી ભાગ દબાવો.`)
        : allRoundsOk
          ? tr('All 5 rope bridges built! 1,000 m = 1 km mastered!', 'सभी 5 रस्सी के पुल बन गए!', 'બધા 5 દોરડાના પુલ બની ગયા!')
          : curOk
            ? tr(`Bridge built! ${curRound.correct} × ${curRound.ropeLen} m = 1,000 m (1 km)!`, `पुल बन गया! ${curRound.correct} × ${curRound.ropeLen} m = 1,000 m!`, `પુલ બની ગયો! ${curRound.correct} × ${curRound.ropeLen} m = 1,000 m!`)
            : curPick != null
              ? tr(`${curPick} × ${curRound.ropeLen} m = ${builtMeters.toLocaleString()} m (need 1,000 m). Try another!`, `${curPick} × ${curRound.ropeLen} m = ${builtMeters.toLocaleString()} m (1,000 m चाहिए). दूसरा चुनें!`, `${curPick} × ${curRound.ropeLen} m = ${builtMeters.toLocaleString()} m (1,000 m જોઈએ). બીજું પસંદ કરો!`)
              : tr(`Pick how many ${curRound.ropeLen} m ropes build the 1 km bridge.`, `1 km पुल बनाने के लिए ${curRound.ropeLen} m की कितनी रस्सियाँ लगेंगी?`, `1 km નો પુલ બનાવવા ${curRound.ropeLen} m ના કેટલાં દોરડાં જોઈએ?`);

  const mascotMood =
    currentSlide === 1
      ? 'wave'
      : currentSlide === 2
        ? labFull
          ? 'dance'
          : 'happy'
        : allRoundsOk || curOk
          ? 'dance'
          : curPick != null
            ? 'thinking'
            : 'curious';

  const feedbackTone =
    (currentSlide === 2 && labFull) || (currentSlide === 3 && curOk)
      ? 'success'
      : currentSlide === 3 && curPick != null && !curOk
        ? 'error'
        : 'neutral';

  const actionLabel =
    currentSlide === 1
      ? tr('Start Activity', 'गतिविधि शुरू करें', 'પ્રવૃત્તિ શરૂ કરો')
      : currentSlide === 3 && roundIdx < BRIDGE_ROUNDS.length - 1
        ? tr('Next Step', 'अगला चरण', 'આગળનું પગલું')
        : currentSlide < TOTAL_SLIDES
          ? tr('Next Slide', 'अगली स्लाइड', 'આગળની સ્લાઇડ')
          : tr('Next Page', 'अगला पृष्ठ', 'આગળનું પાનું');

  return (
    <LessonStage>
      <LessonTopBar
        sectionLabel="Let Us Explore"
        partLabel="1,000 m = 1 km"
        subtitle={tr('Book p. 59', 'पृष्ठ 59', 'પાનું 59')}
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
          imageSrc="/images/km-race-track.jpg"
          imageAlt="1,000 metres equals 1 kilometre"
          headline="1,000 m = 1 km!"
          body={tr(
            '"Kilo" means 1,000! Whenever you walk 1,000 m, you have walked 1 kilometre (1 km). Join ropes and build the 1 km bridge!',
            '"किलो" का मतलब 1,000 होता है! 1,000 m चलने पर 1 किलोमीटर (1 km) होता है। आइए रस्सियाँ जोड़कर 1 km पुल बनाएँ!',
            '"કિલો" એટલે 1,000! 1,000 m ચાલીએ એટલે 1 કિલોમીટર (1 km) થાય. ચાલો દોરડાં જોડી 1 km પુલ બનાવીએ!'
          )}
          highlightNote={tr('"Kilo" = 1,000 · 1,000 m = 1 km', '"किलो" = 1,000 · 1,000 m = 1 km', '"કિલો" = 1,000 · 1,000 m = 1 km')}
        />
      )}

      {currentSlide === 2 && (
        <>
          <QuestionHeader>
            {tr(
              'Let Us Explore: Join shorter ropes together to build exactly 1 km (1,000 m)!',
              'आइए जानें: छोटी रस्सियों को जोड़कर पूरा 1 km (1,000 m) बनाएँ!',
              'ચાલો જાણીએ: નાનાં દોરડાં જોડીને પૂરું 1 km (1,000 m) બનાવો!'
            )}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-6 px-6" data-no-tap="true">
            <div className="w-full max-w-[1120px] flex flex-col gap-6">
              {/* Clean Underlined Rope Length Tabs */}
              <div className="flex items-center justify-center gap-8 border-b border-slate-200/90">
                {LAB_ROPES.map((r, i) => (
                  <button
                    key={r.len}
                    type="button"
                    onClick={() => {
                      setLabIdx(i);
                      setRopesAdded(1);
                    }}
                    className={`pb-2.5 text-base font-semibold border-b-2 -mb-px cursor-pointer tabular-nums transition-colors ${
                      labIdx === i
                        ? 'border-blue-600 text-blue-700'
                        : 'border-transparent text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    {r.len} m {tr('rope', 'रस्सी', 'દોરડું')}
                  </button>
                ))}
              </div>

              {/* Open Equation & Action Controls */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="text-3xl font-bold text-slate-900 tabular-nums">
                  {ropesAdded} × {curLab.len} m ={' '}
                  <span className={labFull ? 'text-emerald-600' : 'text-blue-700'}>
                    {currentTotalM.toLocaleString()} m
                  </span>
                  {labFull && (
                    <span className="ml-3 text-xl font-bold text-emerald-700">
                      = 1 km ✓
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2.5">
                  {!labFull && (
                    <button
                      type="button"
                      onClick={() => {
                        const nextAdded = Math.min(curLab.needed, ropesAdded + 1);
                        setRopesAdded(nextAdded);
                        if (nextAdded * curLab.len >= 1000) markDone(2);
                      }}
                      className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm cursor-pointer inline-flex items-center gap-1.5 transition-colors tabular-nums"
                    >
                      <Plus size={16} />{' '}
                      {tr(`Add ${curLab.len} m Rope`, `${curLab.len} m रस्सी जोड़ें`, `${curLab.len} m દોરડું ઉમેરો`)}
                    </button>
                  )}
                  {ropesAdded > 1 && (
                    <button
                      type="button"
                      onClick={() => setRopesAdded(1)}
                      aria-label="Reset ropes"
                      className="p-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-600 cursor-pointer transition-colors"
                    >
                      <RotateCcw size={16} />
                    </button>
                  )}
                </div>
              </div>

              {/* Open Braided Rope Visualization directly on clean backdrop */}
              <RopeJoinerTrack
                ropeLen={curLab.len}
                needed={curLab.needed}
                ropesAdded={ropesAdded}
                fill={curLab.fill}
                stroke={curLab.stroke}
                strand={curLab.strand}
                onSelectCount={(count) => {
                  setRopesAdded(count);
                  if (count * curLab.len >= 1000) markDone(2);
                }}
              />
            </div>
          </div>
        </>
      )}

      {currentSlide === 3 && (
        <>
          <QuestionHeader>
            {tr(
              `Rope Bridge (${roundIdx + 1}/${BRIDGE_ROUNDS.length}): How many ${curRound.ropeLen} m ropes make 1 km (1,000 m)?`,
              `रस्सी का पुल (${roundIdx + 1}/${BRIDGE_ROUNDS.length}): ${curRound.ropeLen} m की कितनी रस्सियों से 1 km (1,000 m) बनेगा?`,
              `દોરડાનો પુલ (${roundIdx + 1}/${BRIDGE_ROUNDS.length}): ${curRound.ropeLen} m ના કેટલાં દોરડાંથી 1 km (1,000 m) બને?`
            )}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4 px-6" data-no-tap="true">
            <div className="w-full max-w-[1100px] flex flex-col items-center gap-4">
              {/* Open Canyon & Animated Suspension Bridge Scene */}
              <RopeBridgeScene
                roundId={curRound.id}
                ropeLen={curRound.ropeLen}
                pickedCount={curPick}
                isCorrect={curOk}
              />

              {/* 4 Clean Answer Option Cards */}
              <div className="w-full max-w-3xl grid grid-cols-4 gap-4">
                {curRound.options.map((opt) => {
                  const picked = curPick === opt;
                  const isRight = opt === curRound.correct;
                  let style =
                    'bg-white border-slate-200 text-slate-900 hover:border-blue-400 hover:bg-blue-50/50';
                  if (picked && isRight) style = 'bg-emerald-500 border-emerald-600 text-white';
                  else if (picked && !isRight) style = 'bg-rose-500 border-rose-600 text-white';
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setPickedMap((p) => {
                          const next = { ...p, [curRound.id]: opt };
                          if (BRIDGE_ROUNDS.every((r) => next[r.id] === r.correct)) {
                            markDone(3);
                            markCompleted('page-5');
                          }
                          return next;
                        });
                      }}
                      className={`py-3.5 px-4 rounded-2xl border-2 font-bold text-2xl tabular-nums cursor-pointer transition-colors flex items-center justify-center gap-2 ${style}`}
                    >
                      <span>{opt}</span>
                      <span className={`text-sm font-medium ${picked ? 'text-white/90' : 'text-slate-400'}`}>
                        {tr('ropes', 'रस्सी', 'દોરડાં')}
                      </span>
                      {picked && isRight && <Check size={19} />}
                      {picked && !isRight && <X size={19} />}
                    </button>
                  );
                })}
              </div>

              <StepDots total={BRIDGE_ROUNDS.length} current={roundIdx} onSelect={setRoundIdx} />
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
