import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import {
  Check,
  Flag,
  Footprints,
  GripVertical,
  RotateCcw,
  School,
  Store,
  TrainFront,
  Trees,
  X,
} from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { pick, useI18n } from '../../i18n/useI18n';
import {
  DigitTray,
  DragGhost,
  LText,
  MultiDigitBox,
  useDigitBoxes,
} from '../ui/Chapter5Widgets';
import {
  BottomActionDock,
  LessonStage,
  LessonTopBar,
  OpenIntroCanvas,
  QuestionHeader,
  StepDots,
} from '../ui/LessonStage';

// Slide 1: Intro
// Slide 2: 4 Tools for Measuring Long Distances (StepDots 0..3)
// Slide 3: School Playground Walk (100 m & 200 m Interactive Track & Step Counter)
// Slide 4: Home Road Map Questions (a) Nearest, (a) Farthest, (c) >= 1,000 m (Drag & Drop or Tap)
// Slide 5: Home Road Map Question (b) Increasing Order (Drag & Drop or Tap)
// Slide 6: 1,000 m = 1 km Rope Table (Drag & Drop Digits + Visual Rope Segments)
const TOTAL_SLIDES = 6;

interface ToolItem {
  id: 'tape' | 'rodo' | 'range' | 'laser';
  name: LText;
  desc: LText;
  bestFor: LText;
  rangeLabel: string;
  image: string;
}

const TOOLS: ToolItem[] = [
  {
    id: 'tape',
    name: { en: 'Long Tape', hi: 'लंबा फीता (Long Tape)', gu: 'લાંબી માપપટ્ટી (Long Tape)' },
    desc: {
      en: 'A 50 m or 100 m roll-up tape stretched straight along a playground or field.',
      hi: 'खेल के मैदान में सीधी लाइन पर बिछाया जाने वाला 50 m या 100 m लंबा फीता।',
      gu: 'રમતના મેદાનમાં સીધી રેખા પર ખેંચી શકાતી 50 m કે 100 m લાંબી માપપટ્ટી.',
    },
    bestFor: {
      en: 'Best for: 100 m – 200 m playground tracks',
      hi: 'उपयोग: 100 m – 200 m मैदान नापने के लिए',
      gu: 'ઉપયોગ: 100 m – 200 m મેદાન માપવા માટે',
    },
    rangeLabel: '50 m – 100 m',
    image: 'images/tools/tape.png',
  },
  {
    id: 'rodo',
    name: { en: 'Rodometer (Measuring Wheel)', hi: 'रोडोमीटर (मापने वाला पहिया)', gu: 'રોડોમીટર (માપવાનું પૈડું)' },
    desc: {
      en: 'Push the wheel along a road — every full turn counts the metres automatically!',
      hi: 'सड़क पर पहिया घुमाते जाओ — हर चक्कर पर मीटर अपने आप गिने जाते हैं!',
      gu: 'રસ્તા પર પૈડું ફેરવતા જાઓ — દરેક ચક્કરે મીટર આપમેળે ગણાય છે!',
    },
    bestFor: {
      en: 'Best for: Roads and curved paths',
      hi: 'उपयोग: सड़कें और मुड़े हुए रास्ते',
      gu: 'ઉપયોગ: રસ્તા અને વળાંકવાળા માર્ગો',
    },
    rangeLabel: '10 m – 10 km',
    image: 'images/tools/rodo.png',
  },
  {
    id: 'range',
    name: { en: 'Rangefinder', hi: 'रेंजफ़ाइंडर', gu: 'રેન્જફાઇન્ડર' },
    desc: {
      en: 'Look through the lens at a faraway tree or hill — it instantly shows the distance!',
      hi: 'लेंस से दूर के पेड़ या पहाड़ को देखो — यह तुरंत दूरी बता देता है!',
      gu: 'લેન્સથી દૂરના ઝાડ કે ટેકરીને જુઓ — તે તરત અંતર બતાવે છે!',
    },
    bestFor: {
      en: 'Best for: Faraway trees, rivers and hills',
      hi: 'उपयोग: दूर के पेड़, नदी और पहाड़',
      gu: 'ઉપયોગ: દૂરના ઝાડ, નદી અને ટેકરીઓ',
    },
    rangeLabel: '5 m – 1,000+ m',
    image: 'images/tools/range.png',
  },
  {
    id: 'laser',
    name: { en: 'Laser Distance Meter', hi: 'लेज़र दूरी मीटर', gu: 'લેઝર અંતર મીટર' },
    desc: {
      en: 'Press a button to shoot a red laser dot onto a wall and read the exact distance!',
      hi: 'बटन दबाते ही लाल लेज़र दीवार पर जाकर तुरंत सटीक दूरी दिखा देती है!',
      gu: 'બટન દબાવતા લાલ લેઝર દીવાલ પર જઈને તરત ચોક્કસ અંતર બતાવે છે!',
    },
    bestFor: {
      en: 'Best for: Rooms, halls and buildings',
      hi: 'उपयोग: कमरे, हॉल और इमारतें',
      gu: 'ઉપયોગ: રૂમ, હોલ અને ઇમારતો',
    },
    rangeLabel: '0.1 m – 100 m',
    image: 'images/tools/laser.png',
  },
];

const assetUrl = (path: string) => `${import.meta.env.BASE_URL}${path}`;

type PlaceId = 'milk' | 'park' | 'school' | 'station';

interface PlaceInfo {
  id: PlaceId;
  dist: number;
  name: LText;
  accentBg: string;
  accentBorder: string;
  accentText: string;
}

const PLACES: PlaceInfo[] = [
  {
    id: 'milk',
    dist: 150,
    name: { en: 'Milk Shop', hi: 'दूध की दुकान', gu: 'દૂધની દુકાન' },
    accentBg: 'bg-sky-50',
    accentBorder: 'border-sky-300',
    accentText: 'text-sky-700',
  },
  {
    id: 'park',
    dist: 450,
    name: { en: 'Park', hi: 'पार्क', gu: 'બગીચો (Park)' },
    accentBg: 'bg-emerald-50',
    accentBorder: 'border-emerald-300',
    accentText: 'text-emerald-700',
  },
  {
    id: 'school',
    dist: 750,
    name: { en: 'School', hi: 'स्कूल', gu: 'શાળા' },
    accentBg: 'bg-amber-50',
    accentBorder: 'border-amber-300',
    accentText: 'text-amber-700',
  },
  {
    id: 'station',
    dist: 1200,
    name: { en: 'Railway Station', hi: 'रेलवे स्टेशन', gu: 'રેલવે સ્ટેશન' },
    accentBg: 'bg-rose-50',
    accentBorder: 'border-rose-300',
    accentText: 'text-rose-700',
  },
];

const SCRAMBLED_PLACES: PlaceInfo[] = [PLACES[2], PLACES[0], PLACES[3], PLACES[1]];

const PlaceIcon: React.FC<{ id: PlaceId; size?: number; className?: string }> = ({
  id,
  size = 18,
  className = '',
}) => {
  if (id === 'milk') return <Store size={size} className={className} />;
  if (id === 'park') return <Trees size={size} className={className} />;
  if (id === 'school') return <School size={size} className={className} />;
  return <TrainFront size={size} className={className} />;
};

const MAP_QUESTIONS = [
  {
    id: 'nearest',
    prompt: {
      en: 'Q(a) Nearest: Which location is closest to your home?',
      hi: 'प्रश्न (a) सबसे पास: आपके घर से सबसे पास कौन-सा स्थान है?',
      gu: 'પ્રશ્ન (a) સૌથી નજીક: તમારા ઘરથી સૌથી નજીકનું સ્થળ કયું છે?',
    },
    correct: 'milk' as PlaceId,
    why: {
      en: 'Milk Shop is only 150 m away — the shortest distance!',
      hi: 'दूध की दुकान केवल 150 m दूर है — सबसे कम दूरी!',
      gu: 'દૂધની દુકાન માત્ર 150 m દૂર છે — સૌથી ઓછું અંતર!',
    },
  },
  {
    id: 'farthest',
    prompt: {
      en: 'Q(a) Farthest: Which location is farthest from your home?',
      hi: 'प्रश्न (a) सबसे दूर: आपके घर से सबसे दूर कौन-सा स्थान है?',
      gu: 'પ્રશ્ન (a) સૌથી દૂર: તમારા ઘરથી સૌથી દૂરનું સ્થળ કયું છે?',
    },
    correct: 'station' as PlaceId,
    why: {
      en: 'Railway Station is 1,200 m away — the farthest!',
      hi: 'रेलवे स्टेशन 1,200 m दूर है — सबसे ज़्यादा दूरी!',
      gu: 'રેલવે સ્ટેશન 1,200 m દૂર છે — સૌથી વધુ અંતર!',
    },
  },
  {
    id: 'onekm',
    prompt: {
      en: 'Q(c): Which location is equal to or more than 1,000 m (1 km) from home?',
      hi: 'प्रश्न (c): घर से 1,000 m (1 km) या उससे अधिक दूर कौन-सा स्थान है?',
      gu: 'પ્રશ્ન (c): ઘરથી 1,000 m (1 km) કે તેથી વધુ દૂર કયું સ્થળ છે?',
    },
    correct: 'station' as PlaceId,
    why: {
      en: '1,200 m is greater than 1,000 m (1 km)!',
      hi: '1,200 m, 1,000 m (1 km) से बड़ा है!',
      gu: '1,200 m એ 1,000 m (1 km) કરતાં વધુ છે!',
    },
  },
];

/** Clean architectural vector Playground Track with animated student walker (no emojis, no chips). */
const PlaygroundTrackVisual: React.FC<{
  walkMetres: number;
  onSelectMetres: (m: number) => void;
}> = ({ walkMetres, onSelectMetres }) => {
  const pct = Math.max(0, Math.min(1, walkMetres / 200));
  const walkerX = 76 + pct * 808; // 0m at x=76 .. 200m at x=884
  const milestones = [0, 50, 100, 150, 200];

  return (
    <div className="w-full relative select-none">
      <svg viewBox="0 0 960 210" className="w-full h-auto overflow-visible">
        {/* Soft Turf Ground */}
        <rect x="20" y="128" width="920" height="52" rx="16" fill="#DCFCE7" stroke="#86EFAC" strokeWidth="1.5" />
        {/* Warm Clay Running Track */}
        <rect x="34" y="108" width="892" height="44" rx="22" fill="#EA580C" />
        <rect x="34" y="108" width="892" height="22" rx="11" fill="#F97316" opacity="0.5" />
        {/* White Lane Centerline */}
        <line
          x1="76"
          y1="130"
          x2="884"
          y2="130"
          stroke="#FFF7ED"
          strokeWidth="2.5"
          strokeDasharray="12 10"
          strokeLinecap="round"
        />
        {/* Active Progress Track Highlight (flat horizontal bar inside track) */}
        <motion.rect
          x={76}
          y={127}
          height={6}
          rx={3}
          initial={false}
          animate={{ width: Math.max(0, walkerX - 76) }}
          transition={{ type: 'spring', stiffness: 120, damping: 18 }}
          fill="#FDE047"
        />

        {/* Milestone Markers (clean unboxed text + tick marks, clickable directly) */}
        {milestones.map((m) => {
          const x = 76 + (m / 200) * 808;
          const reached = walkMetres >= m;
          const isMajor = m === 100 || m === 200;
          return (
            <g
              key={m}
              transform={`translate(${x}, 0)`}
              onClick={() => onSelectMetres(m)}
              className="cursor-pointer"
            >
              {/* Vertical Track Tick Line */}
              <line x1="0" y1="108" x2="0" y2="152" stroke="#FFFFFF" strokeWidth={isMajor ? '3' : '2'} opacity="0.9" />
              {/* Subtle Flag behind lane for 100 m & 200 m */}
              {isMajor && (
                <g transform="translate(0, 60)" opacity={walkMetres === m ? 0.55 : 0.95}>
                  <line x1="0" y1="0" x2="0" y2="48" stroke="#475569" strokeWidth="2.5" />
                  <path
                    d="M 1 2 L 28 10 L 1 18 Z"
                    fill={m === 200 ? (reached ? '#059669' : '#64748B') : reached ? '#2563EB' : '#94A3B8'}
                  />
                </g>
              )}
              {/* Clean unboxed distance label */}
              <text
                x="0"
                y="174"
                textAnchor="middle"
                fontSize="14"
                fontWeight={reached ? '700' : '600'}
                fill={reached ? '#0F172A' : '#64748B'}
                style={{ fontVariantNumeric: 'tabular-nums' }}
              >
                {m} m
              </text>
            </g>
          );
        })}

        {/* Animated Walking Student Vector Character */}
        <motion.g
          initial={false}
          animate={{ x: walkerX }}
          transition={{ type: 'spring', stiffness: 120, damping: 18 }}
        >
          {/* Shadow */}
          <ellipse cx="0" cy="129" rx="16" ry="4.5" fill="rgba(15,23,42,0.22)" />

          {/* Legs */}
          <motion.line
            x1="-3"
            y1="99"
            x2="-11"
            y2="126"
            animate={{ x2: walkMetres % 50 === 0 && walkMetres > 0 ? [-11, -6, -11] : -11 }}
            transition={{ duration: 0.45 }}
            stroke="#1E3A8A"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <motion.line
            x1="4"
            y1="99"
            x2="13"
            y2="126"
            animate={{ x2: walkMetres % 50 === 0 && walkMetres > 0 ? [13, 8, 13] : 13 }}
            transition={{ duration: 0.45 }}
            stroke="#1D4ED8"
            strokeWidth="6"
            strokeLinecap="round"
          />

          {/* Backpack */}
          <rect x="-17" y="71" width="11" height="22" rx="4" fill="#F59E0B" stroke="#B45309" strokeWidth="1.5" />
          {/* Torso */}
          <rect x="-8" y="69" width="18" height="32" rx="6" fill="#2563EB" />
          {/* Swing Arm */}
          <line x1="2" y1="75" x2="15" y2="91" stroke="#FDBA74" strokeWidth="5" strokeLinecap="round" />
          {/* Head */}
          <circle cx="1" cy="55" r="11" fill="#FDBA74" />
          <path d="M -9 52 Q 1 39 12 50 Q 5 46 -9 52 Z" fill="#1E293B" />
        </motion.g>
      </svg>
    </div>
  );
};

/** Crisp Vector Neighborhood Road Map (Zero emojis, zero clipping pills, clean unboxed staggered labels). */
const HomeRoadMapVisual: React.FC<{
  lang: 'en' | 'hi' | 'gu';
  highlightId?: PlaceId | null;
  onSelectPlace?: (id: PlaceId) => void;
}> = ({ lang, highlightId, onSelectPlace }) => {
  const nodes: {
    id: PlaceId;
    x: number;
    y: number;
    distLabel: string;
    lx: number;
    ly: number;
    anchor: 'start' | 'end' | 'middle';
  }[] = [
    { id: 'milk', x: 164, y: 204, distLabel: '150 m', lx: -30, ly: -6, anchor: 'end' },
    { id: 'park', x: 264, y: 156, distLabel: '450 m', lx: 30, ly: 8, anchor: 'start' },
    { id: 'school', x: 366, y: 106, distLabel: '750 m', lx: -30, ly: -6, anchor: 'end' },
    { id: 'station', x: 462, y: 58, distLabel: '1,200 m', lx: 0, ly: 39, anchor: 'middle' },
  ];

  return (
    <svg viewBox="0 0 560 305" className="w-full h-auto max-h-[360px] overflow-visible select-none">
      {/* Subtle Terrain Patch */}
      <ellipse cx="264" cy="164" rx="56" ry="24" fill="#DCFCE7" opacity="0.75" />
      {/* Paved Curving Road */}
      <path
        d="M 70 252 Q 130 222 164 204 T 264 156 T 366 106 T 462 58"
        fill="none"
        stroke="#475569"
        strokeWidth="24"
        strokeLinecap="round"
      />
      <path
        d="M 70 252 Q 130 222 164 204 T 264 156 T 366 106 T 462 58"
        fill="none"
        stroke="#F8FAFC"
        strokeWidth="2.5"
        strokeDasharray="10 8"
        strokeLinecap="round"
      />

      {/* Home (0 m) Origin */}
      <g transform="translate(70, 252)">
        <circle cx="0" cy="0" r="21" fill="#FFFFFF" stroke="#EF4444" strokeWidth="3" />
        <polygon points="0,-13 13,-2 -13,-2" fill="#EF4444" />
        <rect x="-9" y="-2" width="18" height="12" rx="2" fill="#FEE2E2" stroke="#DC2626" strokeWidth="1.5" />
        <rect x="-2" y="3" width="4" height="7" fill="#991B1B" />
        <text
          x="30"
          y="4"
          textAnchor="start"
          fontSize="13.5"
          fontWeight="700"
          fill="#0F172A"
          style={{ paintOrder: 'stroke', stroke: '#f5f6f8', strokeWidth: '5px', strokeLinejoin: 'round' }}
        >
          Home
        </text>
        <text
          x="30"
          y="21"
          textAnchor="start"
          fontSize="12"
          fontWeight="600"
          fill="#475569"
          style={{ fontVariantNumeric: 'tabular-nums', paintOrder: 'stroke', stroke: '#f5f6f8', strokeWidth: '4px', strokeLinejoin: 'round' }}
        >
          0 m
        </text>
      </g>

      {/* 4 Landmarks along Road with clean unboxed staggered 2-line labels */}
      {nodes.map((n) => {
        const place = PLACES.find((p) => p.id === n.id)!;
        const isHi = highlightId === n.id;
        const name = pick(lang, place.name.en, place.name.hi, place.name.gu);
        const colors: Record<PlaceId, { ring: string; fill: string }> = {
          milk: { ring: '#0284C7', fill: '#E0F2FE' },
          park: { ring: '#16A34A', fill: '#DCFCE7' },
          school: { ring: '#D97706', fill: '#FEF3C7' },
          station: { ring: '#E11D48', fill: '#FFE4E6' },
        };
        const c = colors[n.id];

        return (
          <g
            key={n.id}
            transform={`translate(${n.x}, ${n.y})`}
            onClick={onSelectPlace ? () => onSelectPlace(n.id) : undefined}
            className={onSelectPlace ? 'cursor-pointer' : ''}
          >
            {isHi && <circle cx="0" cy="0" r="28" fill="none" stroke="#2563EB" strokeWidth="3" strokeDasharray="5 3" />}
            <circle
              cx="0"
              cy="0"
              r="21"
              fill={c.fill}
              stroke={isHi ? '#2563EB' : c.ring}
              strokeWidth={isHi ? '3.5' : '2.5'}
            />
            {n.id === 'milk' && (
              <>
                <rect x="-9" y="-4" width="18" height="13" rx="2" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.5" />
                <path d="M -11 -4 L 11 -4 L 8 -10 L -8 -10 Z" fill="#0284C7" />
              </>
            )}
            {n.id === 'park' && (
              <>
                <rect x="-2" y="2" width="4" height="8" fill="#78350F" />
                <circle cx="0" cy="-4" r="9" fill="#16A34A" />
                <circle cx="-6" cy="0" r="6" fill="#22C55E" />
                <circle cx="6" cy="0" r="6" fill="#22C55E" />
              </>
            )}
            {n.id === 'school' && (
              <>
                <rect x="-10" y="-3" width="20" height="12" rx="1.5" fill="#FFFBEB" stroke="#D97706" strokeWidth="1.5" />
                <polygon points="0,-12 12,-3 -12,-3" fill="#EA580C" />
                <rect x="-3" y="2" width="6" height="7" fill="#B45309" />
              </>
            )}
            {n.id === 'station' && (
              <>
                <rect x="-10" y="-8" width="20" height="14" rx="3" fill="#E11D48" />
                <rect x="-7" y="-5" width="14" height="5" rx="1" fill="#FFE4E6" />
                <circle cx="-5" cy="8" r="2.2" fill="#1E293B" />
                <circle cx="5" cy="8" r="2.2" fill="#1E293B" />
              </>
            )}

            {/* Open Unboxed 2-Line Typography Label (zero pill clipping) */}
            <text
              x={n.lx}
              y={n.ly}
              textAnchor={n.anchor}
              fontSize="13.5"
              fontWeight="700"
              fill={isHi ? '#1D4ED8' : '#0F172A'}
              style={{ paintOrder: 'stroke', stroke: '#f5f6f8', strokeWidth: '5px', strokeLinejoin: 'round' }}
            >
              {name}
            </text>
            <text
              x={n.lx}
              y={n.ly + 17}
              textAnchor={n.anchor}
              fontSize="12.5"
              fontWeight="600"
              fill={isHi ? '#2563EB' : '#475569'}
              style={{ fontVariantNumeric: 'tabular-nums', paintOrder: 'stroke', stroke: '#f5f6f8', strokeWidth: '4px', strokeLinejoin: 'round' }}
            >
              {n.distLabel}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

const ROPE_ROWS = [
  { key: 'r100', meters: 100, len: '100 m', expected: 10 },
  { key: 'r10', meters: 10, len: '10 m', expected: 100 },
  { key: 'r200', meters: 200, len: '200 m', expected: 5 },
  { key: 'r500', meters: 500, len: '500 m', expected: 2 },
  { key: 'r250', meters: 250, len: '250 m', expected: 4 },
];

export const Page4: React.FC = () => {
  const { nextTopic, markCompleted } = useAppContext();
  const { tr, lang } = useI18n();

  const [currentSlide, setCurrentSlide] = useState(1);
  const [completedSlides, setCompletedSlides] = useState<number[]>([]);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  // Slide 2: Tools
  const [toolIdx, setToolIdx] = useState(0);

  // Slide 3: Playground Walk
  const [walkMetres, setWalkMetres] = useState(0);

  // Slide 4: Map MCQs (supports BOTH pointer Drag-and-Drop into Answer Dropzone AND Tap)
  const [mapIdx, setMapIdx] = useState(0);
  const [mapPicks, setMapPicks] = useState<Record<string, PlaceId>>({});
  const [dragPlace4, setDragPlace4] = useState<{ id: PlaceId; x: number; y: number } | null>(null);
  const [hoverDrop4, setHoverDrop4] = useState(false);
  const dropZone4Ref = useRef<HTMLDivElement | null>(null);
  const drag4Ref = useRef<{ id: PlaceId; startX: number; startY: number; moved: boolean } | null>(null);

  // Slide 5: Increasing Order (supports BOTH pointer Drag-and-Drop into Slots 0..3 / Swap AND Tap)
  const [orderSlots, setOrderSlots] = useState<(PlaceId | null)[]>([null, null, null, null]);
  const [dragTile5, setDragTile5] = useState<{ id: PlaceId; x: number; y: number } | null>(null);
  const [hoverSlot5, setHoverSlot5] = useState<number | null>(null);
  const slot5Refs = useRef<(HTMLDivElement | null)[]>([]);
  const drag5Ref = useRef<{
    id: PlaceId;
    fromSlot: number | null;
    startX: number;
    startY: number;
    moved: boolean;
  } | null>(null);

  // Slide 6: Rope Table
  const boxes = useDigitBoxes('r100', 3);
  const [ropeChecked, setRopeChecked] = useState(false);

  const curTool = TOOLS[toolIdx];
  const curMapQ = MAP_QUESTIONS[mapIdx];
  const curMapPicked = mapPicks[curMapQ.id];
  const curMapOk = curMapPicked === curMapQ.correct;

  const filledCount5 = orderSlots.filter((s) => s !== null).length;
  const orderOk =
    filledCount5 === 4 &&
    orderSlots[0] === 'milk' &&
    orderSlots[1] === 'park' &&
    orderSlots[2] === 'school' &&
    orderSlots[3] === 'station';

  const ropesOk = ropeChecked && ROPE_ROWS.every((r) => boxes.getNum(r.key) === r.expected);
  const stepsTaken = Math.round(walkMetres * 1.5);

  const markDone = (s: number) => setCompletedSlides((p) => (p.includes(s) ? p : [...p, s]));

  // Slide 4: Global Pointer Move/Up for Drag & Drop
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const d = drag4Ref.current;
      if (!d) return;
      if (!d.moved && Math.hypot(e.clientX - d.startX, e.clientY - d.startY) > 5) {
        d.moved = true;
      }
      if (d.moved) {
        setDragPlace4({ id: d.id, x: e.clientX, y: e.clientY });
        const rect = dropZone4Ref.current?.getBoundingClientRect();
        setHoverDrop4(
          Boolean(
            rect &&
              e.clientX >= rect.left - 18 &&
              e.clientX <= rect.right + 18 &&
              e.clientY >= rect.top - 18 &&
              e.clientY <= rect.bottom + 18
          )
        );
      }
    };

    const onUp = (e: PointerEvent) => {
      const d = drag4Ref.current;
      if (!d) return;
      drag4Ref.current = null;
      setDragPlace4(null);
      setHoverDrop4(false);

      const pickPlace = (placeId: PlaceId) => {
        setMapPicks((p) => {
          const next = { ...p, [curMapQ.id]: placeId };
          if (MAP_QUESTIONS.every((q) => next[q.id] === q.correct)) markDone(4);
          return next;
        });
      };

      if (!d.moved) {
        pickPlace(d.id);
        return;
      }

      const rect = dropZone4Ref.current?.getBoundingClientRect();
      if (
        rect &&
        e.clientX >= rect.left - 18 &&
        e.clientX <= rect.right + 18 &&
        e.clientY >= rect.top - 18 &&
        e.clientY <= rect.bottom + 18
      ) {
        pickPlace(d.id);
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [curMapQ.id]);

  // Slide 5: Global Pointer Move/Up for Drag & Drop Ordering
  useEffect(() => {
    const findSlotHit = (x: number, y: number): number | null => {
      for (let i = 0; i < slot5Refs.current.length; i++) {
        const el = slot5Refs.current[i];
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (x >= r.left - 16 && x <= r.right + 16 && y >= r.top - 16 && y <= r.bottom + 16) {
          return i;
        }
      }
      return null;
    };

    const onMove = (e: PointerEvent) => {
      const d = drag5Ref.current;
      if (!d) return;
      if (!d.moved && Math.hypot(e.clientX - d.startX, e.clientY - d.startY) > 5) {
        d.moved = true;
      }
      if (d.moved) {
        setDragTile5({ id: d.id, x: e.clientX, y: e.clientY });
        setHoverSlot5(findSlotHit(e.clientX, e.clientY));
      }
    };

    const onUp = (e: PointerEvent) => {
      const d = drag5Ref.current;
      if (!d) return;
      drag5Ref.current = null;
      setDragTile5(null);
      setHoverSlot5(null);

      const commitOrder = (next: (PlaceId | null)[]) => {
        setOrderSlots(next);
        if (
          next[0] === 'milk' &&
          next[1] === 'park' &&
          next[2] === 'school' &&
          next[3] === 'station'
        ) {
          markDone(5);
        }
      };

      if (!d.moved) {
        if (d.fromSlot !== null) {
          // Click filled slot -> return to bank
          const next = [...orderSlots];
          next[d.fromSlot] = null;
          commitOrder(next);
        } else {
          // Click bank card -> place in first open slot
          const openIdx = orderSlots.findIndex((s) => s === null);
          if (openIdx !== -1 && !orderSlots.includes(d.id)) {
            const next = [...orderSlots];
            next[openIdx] = d.id;
            commitOrder(next);
          }
        }
        return;
      }

      const targetIdx = findSlotHit(e.clientX, e.clientY);
      const next = [...orderSlots];

      if (targetIdx !== null) {
        const existingAtTarget = next[targetIdx];
        if (d.fromSlot !== null) {
          // Swap or move between slots
          next[targetIdx] = d.id;
          next[d.fromSlot] = existingAtTarget;
        } else {
          // Dragged from bank: replace/remove previous occurrence if any
          const prevIdx = next.indexOf(d.id);
          if (prevIdx !== -1) next[prevIdx] = null;
          next[targetIdx] = d.id;
        }
        commitOrder(next);
      } else if (d.fromSlot !== null) {
        // Dragged out of a slot back to open area -> remove
        next[d.fromSlot] = null;
        commitOrder(next);
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [orderSlots]);

  const selectSlide = (s: number) => {
    setCurrentSlide(s);
    setShowClue(false);
    setShowAnswer(false);
    if (s === 6) boxes.setActiveBox('r100');
  };

  const handleReset = () => {
    setShowClue(false);
    setShowAnswer(false);
    if (currentSlide === 1) {
      setToolIdx(0);
      setWalkMetres(0);
      setMapIdx(0);
      setMapPicks({});
      setOrderSlots([null, null, null, null]);
      setRopeChecked(false);
      boxes.clearBoxes(ROPE_ROWS.map((r) => r.key));
      setCompletedSlides([]);
    } else if (currentSlide === 2) {
      setToolIdx(0);
    } else if (currentSlide === 3) {
      setWalkMetres(0);
    } else if (currentSlide === 4) {
      setMapIdx(0);
      setMapPicks({});
      setCompletedSlides((p) => p.filter((s) => s !== 4));
    } else if (currentSlide === 5) {
      setOrderSlots([null, null, null, null]);
      setCompletedSlides((p) => p.filter((s) => s !== 5));
    } else if (currentSlide === 6) {
      setRopeChecked(false);
      boxes.clearBoxes(ROPE_ROWS.map((r) => r.key));
      boxes.setActiveBox('r100');
      setCompletedSlides((p) => p.filter((s) => s !== 6));
    }
  };

  const handleAction = () => {
    if (currentSlide === 1) {
      markDone(1);
      selectSlide(2);
    } else if (currentSlide === 2) {
      if (toolIdx < TOOLS.length - 1) setToolIdx((i) => i + 1);
      else {
        markDone(2);
        selectSlide(3);
      }
    } else if (currentSlide === 3) {
      markDone(3);
      selectSlide(4);
    } else if (currentSlide === 4) {
      if (mapIdx < MAP_QUESTIONS.length - 1) setMapIdx((i) => i + 1);
      else {
        markDone(4);
        selectSlide(5);
      }
    } else if (currentSlide === 5) {
      markDone(5);
      selectSlide(6);
    } else {
      markDone(6);
      markCompleted('page-4');
      nextTopic();
    }
  };

  const handlePrevious = () => {
    if (currentSlide === 2 && toolIdx > 0) {
      setToolIdx((i) => i - 1);
      return;
    }
    if (currentSlide === 4 && mapIdx > 0) {
      setMapIdx((i) => i - 1);
      return;
    }
    if (currentSlide > 1) selectSlide(currentSlide - 1);
  };

  const clueText =
    currentSlide === 2
      ? pick(lang, curTool.bestFor.en, curTool.bestFor.hi, curTool.bestFor.gu)
      : currentSlide === 3
        ? tr('100 metres is about 150 normal walking steps.', '100 मीटर लगभग 150 कदमों के बराबर होता है।', '100 મીટર આશરે 150 પગલાં જેટલું હોય છે.')
        : currentSlide === 4
          ? pick(lang, curMapQ.why.en, curMapQ.why.hi, curMapQ.why.gu)
          : currentSlide === 5
            ? tr('Smallest is 150 m (Milk Shop), largest is 1,200 m (Station).', 'सबसे छोटा 150 m और सबसे बड़ा 1,200 m है।', 'સૌથી નાનું 150 m અને સૌથી મોટું 1,200 m છે.')
            : tr('Divide 1,000 by each rope length: 1,000 ÷ 100 = 10, 1,000 ÷ 200 = 5.', '1,000 को हर रस्सी की लंबाई से भाग दें।', '1,000 ને દરેક દોરડાની લંબાઈ વડે ભાગો.');

  const answerText =
    currentSlide === 4
      ? pick(lang, curMapQ.why.en, curMapQ.why.hi, curMapQ.why.gu)
      : currentSlide === 5
        ? '150 m < 450 m < 750 m < 1,200 m'
        : currentSlide === 6
          ? '100 m→10 · 10 m→100 · 200 m→5 · 500 m→2 · 250 m→4'
          : pick(lang, curTool.bestFor.en, curTool.bestFor.hi, curTool.bestFor.gu);

  const feedback =
    currentSlide === 1
      ? tr('Explore distance tools, walk 200 m, and discover 1,000 m = 1 km!', 'मापने के औज़ार देखें, 200 m चलें और 1,000 m = 1 km सीखें!', 'માપવાના સાધનો જુઓ, 200 m ચાલો અને 1,000 m = 1 km શીખો!')
      : currentSlide === 2
        ? pick(lang, curTool.bestFor.en, curTool.bestFor.hi, curTool.bestFor.gu)
        : currentSlide === 3
          ? walkMetres >= 200
            ? tr('200 m completed (~300 steps)! That is 1/5 of a kilometre.', '200 m पूरे (~300 कदम)!', '200 m પૂરા (~300 પગલાં)!')
            : tr(`Walked ${walkMetres} m (~${stepsTaken} steps). Tap +50 m or click track flags.`, `आप ${walkMetres} m (~${stepsTaken} कदम) चले।`, `તમે ${walkMetres} m (~${stepsTaken} પગલાં) ચાલ્યા.`)
          : currentSlide === 4
            ? curMapPicked
              ? pick(lang, curMapQ.why.en, curMapQ.why.hi, curMapQ.why.gu)
              : tr('Drag any location card into the answer box or tap to select.', 'किसी स्थान कार्ड को उत्तर बॉक्स में खींचें या टैप करें।', 'કોઈ સ્થળ કાર્ડને જવાબ ખાનામાં ખેંચો અથવા ટૅપ કરો.')
            : currentSlide === 5
              ? orderOk
                ? tr('Increasing order complete: 150 m < 450 m < 750 m < 1,200 m!', 'बढ़ता क्रम पूरा हुआ!', 'ચઢતો ક્રમ પૂરો થયો!')
                : filledCount5 === 4
                  ? tr('Check the order — drag cards between slots or click a slot to remove.', 'क्रम जाँचें — कार्ड को स्लॉट में बदलें या हटाएँ।', 'ક્રમ તપાસો — કાર્ડ બદલો અથવા હટાવો.')
                  : tr('Drag each distance into boxes 1 to 4 from smallest to largest, or tap to place.', 'छोटे से बड़े क्रम में दूरी कार्ड बॉक्स 1 से 4 में खींचें या टैप करें।', 'નાનાથી મોટા ક્રમમાં અંતર કાર્ડ ખાના 1 થી 4 માં ખેંચો અથવા ટૅપ કરો.')
              : ropesOk
                ? tr('All rope counts correct: 1,000 m = 1 km!', 'सभी रस्सियों की संख्या बिल्कुल सही!', 'બધાં દોરડાંની સંખ્યા સાચી છે!')
                : tr('Drag digits 0–9 into any box (or tap a box, then tap digits).', 'किसी भी बॉक्स में 0–9 अंक खींचें (या बॉक्स चुनकर अंक दबाएँ)।', 'કોઈ પણ ખાનામાં 0–9 અંક ખેંચો (અથવા ખાનું પસંદ કરી અંક દબાવો).');

  const mascotMood =
    currentSlide === 1
      ? 'wave'
      : currentSlide === 4
        ? curMapOk
          ? 'dance'
          : curMapPicked
            ? 'thinking'
            : 'curious'
        : currentSlide === 5
          ? orderOk
            ? 'dance'
            : filledCount5 === 4
              ? 'thinking'
              : 'curious'
          : currentSlide === 6
            ? ropesOk
              ? 'dance'
              : 'thinking'
            : 'happy';

  const feedbackTone =
    (currentSlide === 4 && curMapOk) ||
    (currentSlide === 5 && orderOk) ||
    (currentSlide === 6 && ropesOk) ||
    (currentSlide === 3 && walkMetres >= 200)
      ? 'success'
      : (currentSlide === 4 && curMapPicked && !curMapOk) ||
          (currentSlide === 5 && filledCount5 === 4 && !orderOk)
        ? 'error'
        : 'neutral';

  const actionLabel =
    currentSlide === 1
      ? tr('Start Activity', 'गतिविधि शुरू करें', 'પ્રવૃત્તિ શરૂ કરો')
      : (currentSlide === 2 && toolIdx < TOOLS.length - 1) ||
          (currentSlide === 4 && mapIdx < MAP_QUESTIONS.length - 1)
        ? tr('Next Step', 'अगला चरण', 'આગળનું પગલું')
        : currentSlide < TOTAL_SLIDES
          ? tr('Next Slide', 'अगली स्लाइड', 'આગળની સ્લાઇડ')
          : tr('Next Page', 'अगला पृष्ठ', 'આગળનું પાનું');

  const curPickedPlace4 = curMapPicked ? PLACES.find((p) => p.id === curMapPicked) : null;
  const activeRope = ROPE_ROWS.find((r) => r.key === boxes.activeBox) ?? ROPE_ROWS[0];
  const activeRopeEntered = boxes.getNum(activeRope.key);
  const previewSegments = Math.max(
    1,
    Math.min(20, Number.isFinite(activeRopeEntered) && activeRopeEntered > 0 ? activeRopeEntered : Math.min(10, activeRope.expected))
  );

  const topBarLabels =
    currentSlide === 2
      ? { section: 'Measuring Long Distances', part: 'Measuring Tools' }
      : currentSlide === 3
        ? { section: 'Let Us Do', part: '100 m & 200 m Walk' }
        : currentSlide === 4 || currentSlide === 5
          ? { section: 'Let Us Do', part: 'Distances from Home' }
          : currentSlide === 6
            ? { section: 'Let Us Explore', part: '1,000 m = 1 km' }
            : { section: 'Measuring Long Distances', part: 'Let Us Do & Explore' };

  return (
    <LessonStage>
      <LessonTopBar
        sectionLabel={topBarLabels.section}
        partLabel={topBarLabels.part}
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
          imageSrc="/images/long-distance-tools.jpg"
          imageAlt="Tools for measuring long distances"
          headline={tr('Measuring Long Distances!', 'लंबी दूरियाँ नापना!', 'લાંબાં અંતર માપવા!')}
          body={tr(
            'Discover long-distance measuring tools, walk 200 m on the playground, read a road map, and discover that 1,000 m = 1 km!',
            'लंबी दूरी नापने के औज़ार देखें, मैदान में 200 m चलें, नक्शा पढ़ें और जानें कि 1,000 m = 1 km!',
            'લાંબું અંતર માપવાના સાધનો જુઓ, મેદાનમાં 200 m ચાલો, નકશો વાંચો અને શીખો કે 1,000 m = 1 km!'
          )}
          highlightNote="1,000 m = 1 km"
        />
      )}

      {currentSlide === 2 && (
        <>
          <QuestionHeader>
            {tr(
              `Tools for Measuring Long Distances (${toolIdx + 1}/4): ${curTool.name.en}`,
              `लंबी दूरी मापने के औज़ार (${toolIdx + 1}/4): ${curTool.name.hi}`,
              `લાંબું અંતર માપવાના સાધનો (${toolIdx + 1}/4): ${curTool.name.gu}`
            )}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4 px-6" data-no-tap="true">
            {/* Clean Underlined Tool Selector Tabs */}
            <div className="flex items-center gap-6 border-b border-slate-200/90 px-2">
              {TOOLS.map((t, i) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setToolIdx(i)}
                  className={`pb-2.5 text-sm font-semibold border-b-2 -mb-px transition-colors cursor-pointer whitespace-nowrap ${
                    i === toolIdx
                      ? 'border-blue-600 text-blue-700'
                      : 'border-transparent text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {pick(lang, t.name.en.split(' (')[0], t.name.hi.split(' (')[0], t.name.gu.split(' (')[0])}
                </button>
              ))}
            </div>

            <div className="w-full max-w-[1120px] grid grid-cols-12 gap-10 items-center">
              {/* Transparent Studio Product Cutout directly on clean backdrop */}
              <div className="col-span-6 h-[320px] flex items-center justify-center">
                <motion.img
                  key={curTool.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  src={assetUrl(curTool.image)}
                  alt={curTool.name.en}
                  referrerPolicy="no-referrer"
                  className="max-h-[300px] w-auto object-contain drop-shadow-[0_14px_24px_rgba(15,23,42,0.16)] select-none"
                />
              </div>

              {/* Clean Editorial Spec Typography */}
              <div className="col-span-6 flex flex-col items-start gap-4">
                <span className="text-sm font-semibold text-blue-700 tabular-nums">
                  {tr('Typical range', 'सामान्य माप', 'સામાન્ય માપ')} · {curTool.rangeLabel}
                </span>
                <h3 className="text-3xl font-bold text-slate-900 leading-tight">
                  {pick(lang, curTool.name.en, curTool.name.hi, curTool.name.gu)}
                </h3>
                <p className="text-lg font-medium text-slate-600 leading-relaxed max-w-lg">
                  {pick(lang, curTool.desc.en, curTool.desc.hi, curTool.desc.gu)}
                </p>
                <div className="pt-2 border-t border-slate-200/90 text-base font-semibold text-emerald-700">
                  {pick(lang, curTool.bestFor.en, curTool.bestFor.hi, curTool.bestFor.gu)}
                </div>
              </div>
            </div>
            <StepDots total={TOOLS.length} current={toolIdx} onSelect={setToolIdx} />
          </div>
        </>
      )}

      {currentSlide === 3 && (
        <>
          <QuestionHeader>
            {tr(
              'Let Us Do: Walk 100 m and 200 m on the school playground and count your steps!',
              'आइए करें: स्कूल के मैदान में 100 m और 200 m चलें और अपने कदम गिनें!',
              'ચાલો કરીએ: શાળાના મેદાનમાં 100 m અને 200 m ચાલો અને પગલાં ગણો!'
            )}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-6 px-6" data-no-tap="true">
            <div className="w-full max-w-[1140px] flex flex-col gap-5">
              {/* Top Metric + Controls Bar directly on clean backdrop */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 pb-4">
                <div className="flex items-center gap-8">
                  <div>
                    <div className="text-xs font-semibold text-slate-500">
                      {tr('Distance walked', 'तय दूरी', 'ચાલેલું અંતર')}
                    </div>
                    <div className="text-3xl font-bold text-slate-900 tabular-nums">
                      {walkMetres} m <span className="text-lg font-medium text-slate-400">/ 200 m</span>
                    </div>
                  </div>
                  <div className="h-10 w-px bg-slate-200" />
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center">
                      <Footprints size={20} />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-500">
                        {tr('Estimated steps (100 m ≈ 150 steps)', 'अनुमानित कदम', 'અંદાજિત પગલાં')}
                      </div>
                      <div className="text-3xl font-bold text-blue-700 tabular-nums">
                        {stepsTaken} {tr('steps', 'कदम', 'પગલાં')}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      const nextW = Math.min(200, walkMetres + 50);
                      setWalkMetres(nextW);
                      if (nextW >= 100) markDone(3);
                    }}
                    disabled={walkMetres >= 200}
                    className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-semibold text-sm cursor-pointer transition-colors tabular-nums"
                  >
                    +50 m (+75 {tr('steps', 'कदम', 'પગલાં')})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setWalkMetres(200);
                      markDone(3);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-sm cursor-pointer transition-colors inline-flex items-center gap-1.5"
                  >
                    <Flag size={15} className="text-emerald-600" />
                    200 m
                  </button>
                  {walkMetres > 0 && (
                    <button
                      type="button"
                      onClick={() => setWalkMetres(0)}
                      aria-label="Reset walk"
                      className="p-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-600 cursor-pointer transition-colors"
                    >
                      <RotateCcw size={16} />
                    </button>
                  )}
                </div>
              </div>

              {/* Clean Playground Running Track Visual */}
              <PlaygroundTrackVisual
                walkMetres={walkMetres}
                onSelectMetres={(m) => {
                  setWalkMetres(m);
                  if (m >= 100) markDone(3);
                }}
              />
            </div>
          </div>
        </>
      )}

      {currentSlide === 4 && (
        <>
          <QuestionHeader>
            {pick(lang, curMapQ.prompt.en, curMapQ.prompt.hi, curMapQ.prompt.gu)}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-3 px-6" data-no-tap="true">
            <div className="w-full max-w-[1140px] grid grid-cols-12 gap-8 items-center">
              {/* Left: Clean Vector Road Map */}
              <div className="col-span-7 flex items-center justify-center">
                <HomeRoadMapVisual
                  lang={lang}
                  highlightId={curMapOk ? curMapQ.correct : curMapPicked}
                  onSelectPlace={(placeId) => {
                    setMapPicks((p) => {
                      const next = { ...p, [curMapQ.id]: placeId };
                      if (MAP_QUESTIONS.every((q) => next[q.id] === q.correct)) markDone(4);
                      return next;
                    });
                  }}
                />
              </div>

              {/* Right: Drag Dropzone + Draggable Location Cards */}
              <div className="col-span-5 flex flex-col gap-4">
                <div
                  ref={dropZone4Ref}
                  className={`min-h-[82px] rounded-2xl border-2 px-5 py-3 flex items-center justify-between gap-3 transition-colors ${
                    hoverDrop4
                      ? 'bg-blue-100 border-blue-600 ring-4 ring-blue-200/70'
                      : curPickedPlace4
                        ? curMapOk
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                          : 'bg-rose-50 border-rose-400 text-rose-900'
                        : 'bg-white/70 border-dashed border-slate-300 text-slate-500'
                  }`}
                >
                  {curPickedPlace4 ? (
                    <>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center">
                          <PlaceIcon id={curPickedPlace4.id} size={20} className={curPickedPlace4.accentText} />
                        </div>
                        <div>
                          <div className="font-bold text-base">
                            {pick(lang, curPickedPlace4.name.en, curPickedPlace4.name.hi, curPickedPlace4.name.gu)}
                          </div>
                          <div className="text-xs font-semibold opacity-80 tabular-nums">
                            {curPickedPlace4.dist.toLocaleString()} m
                          </div>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-sm font-bold">
                        {curMapOk ? (
                          <>
                            <Check size={18} className="text-emerald-600" />
                            <span>{tr('Correct', 'सही', 'સાચું')}</span>
                          </>
                        ) : (
                          <>
                            <X size={18} className="text-rose-600" />
                            <span>{tr('Try again', 'फिर चुनें', 'ફરી પ્રયાસ કરો')}</span>
                          </>
                        )}
                      </span>
                    </>
                  ) : (
                    <div className="w-full text-center text-sm font-medium">
                      {tr('Drop a location card here, or tap one below', 'यहाँ कोई स्थान कार्ड खींचकर रखें या नीचे टैप करें', 'અહીં કોઈ સ્થળ કાર્ડ ખેંચીને મૂકો અથવા નીચે ટૅપ કરો')}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 select-none">
                  {PLACES.map((pl) => {
                    const picked = curMapPicked === pl.id;
                    const isCorrect = pl.id === curMapQ.correct;
                    let cardStyle =
                      'bg-white/95 border-slate-200 text-slate-900 hover:border-blue-400 hover:bg-blue-50/50';
                    if (picked && isCorrect) cardStyle = 'bg-emerald-500 border-emerald-600 text-white';
                    else if (picked && !isCorrect) cardStyle = 'bg-rose-500 border-rose-600 text-white';

                    return (
                      <button
                        key={pl.id}
                        type="button"
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          e.preventDefault();
                          drag4Ref.current = {
                            id: pl.id,
                            startX: e.clientX,
                            startY: e.clientY,
                            moved: false,
                          };
                        }}
                        style={{ touchAction: 'none' }}
                        className={`p-3.5 rounded-2xl border-2 text-left cursor-grab active:cursor-grabbing transition-colors flex items-center justify-between gap-2 select-none ${cardStyle}`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                              picked ? 'bg-white/20 text-white' : `${pl.accentBg} ${pl.accentText}`
                            }`}
                          >
                            <PlaceIcon id={pl.id} size={18} />
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-sm truncate">
                              {pick(lang, pl.name.en, pl.name.hi, pl.name.gu)}
                            </div>
                            <div className={`text-xs font-semibold tabular-nums ${picked ? 'text-white/90' : 'text-slate-500'}`}>
                              {pl.dist.toLocaleString()} m
                            </div>
                          </div>
                        </div>
                        <GripVertical size={16} className={`shrink-0 ${picked ? 'text-white/75' : 'text-slate-300'}`} />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
            <StepDots total={MAP_QUESTIONS.length} current={mapIdx} onSelect={setMapIdx} />
          </div>
        </>
      )}

      {currentSlide === 5 && (
        <>
          <QuestionHeader>
            {tr(
              'Q(b): Drag distances from home in increasing order (smallest → largest):',
              'प्रश्न (b): घर से दूरियों को बढ़ते क्रम (छोटे से बड़े) में खींचकर रखें:',
              'પ્રશ્ન (b): ઘરથી અંતરને ચઢતા ક્રમમાં (નાનાથી મોટા) ખેંચીને ગોઠવો:'
            )}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex items-center justify-center px-6" data-no-tap="true">
            <div className="w-full max-w-[1140px] grid grid-cols-12 gap-8 items-center">
              {/* Left: Road Map */}
              <div className="col-span-6 flex items-center justify-center">
                <HomeRoadMapVisual lang={lang} />
              </div>

              {/* Right: Drag-and-Drop Sequence Builder */}
              <div className="col-span-6 flex flex-col gap-5 select-none">
                <div>
                  <div className="text-xs font-semibold text-slate-500 mb-2">
                    {tr('Drop into order (Smallest → Largest):', 'क्रम में रखें (सबसे छोटा → सबसे बड़ा):', 'ક્રમમાં મૂકો (સૌથી નાનું → સૌથી મોટું):')}
                  </div>
                  <div className="grid grid-cols-4 gap-2.5">
                    {orderSlots.map((slotPlaceId, idx) => {
                      const pl = slotPlaceId ? PLACES.find((p) => p.id === slotPlaceId) : null;
                      const isHovered = hoverSlot5 === idx;
                      const allFilled = filledCount5 === 4;
                      const expectedOrder: PlaceId[] = ['milk', 'park', 'school', 'station'];
                      const slotRight = slotPlaceId === expectedOrder[idx];

                      let slotClass = 'bg-white/75 border-dashed border-slate-300 text-slate-400';
                      if (isHovered) {
                        slotClass = 'bg-blue-100 border-solid border-blue-600 ring-4 ring-blue-200/80';
                      } else if (pl) {
                        if (allFilled && orderOk) {
                          slotClass = 'bg-emerald-500 border-solid border-emerald-600 text-white';
                        } else if (allFilled && !slotRight) {
                          slotClass = 'bg-rose-500 border-solid border-rose-600 text-white';
                        } else {
                          slotClass = 'bg-white border-solid border-blue-400 text-slate-900';
                        }
                      }

                      return (
                        <div
                          key={idx}
                          ref={(el) => {
                            slot5Refs.current[idx] = el;
                          }}
                          onPointerDown={(e) => {
                            if (!pl) return;
                            e.stopPropagation();
                            e.preventDefault();
                            drag5Ref.current = {
                              id: pl.id,
                              fromSlot: idx,
                              startX: e.clientX,
                              startY: e.clientY,
                              moved: false,
                            };
                          }}
                          style={{ touchAction: 'none' }}
                          className={`h-[88px] rounded-2xl border-2 px-2 py-2 flex flex-col items-center justify-center text-center transition-colors ${
                            pl ? 'cursor-grab active:cursor-grabbing' : ''
                          } ${slotClass}`}
                        >
                          {pl ? (
                            <>
                              <PlaceIcon
                                id={pl.id}
                                size={18}
                                className={allFilled && (orderOk || !slotRight) ? 'text-white' : pl.accentText}
                              />
                              <span className="font-bold text-base tabular-nums mt-1">
                                {pl.dist.toLocaleString()} m
                              </span>
                              <span className={`text-[11px] font-medium truncate max-w-full ${allFilled && (orderOk || !slotRight) ? 'text-white/90' : 'text-slate-500'}`}>
                                {pick(lang, pl.name.en, pl.name.hi, pl.name.gu)}
                              </span>
                            </>
                          ) : (
                            <>
                              <span className="text-lg font-bold tabular-nums">{idx + 1}</span>
                              <span className="text-[11px] font-medium">
                                {idx === 0 ? tr('Smallest', 'सबसे छोटा', 'સૌથી નાનું') : idx === 3 ? tr('Largest', 'सबसे बड़ा', 'સૌથી મોટું') : tr('Drop here', 'यहाँ रखें', 'અહીં મૂકો')}
                              </span>
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Draggable Source Cards */}
                <div>
                  <div className="text-xs font-semibold text-slate-500 mb-2">
                    {tr('Distance cards (drag to slots above or tap):', 'दूरी कार्ड (ऊपर बॉक्स में खींचें या टैप करें):', 'અંતર કાર્ડ (ઉપર ખાનામાં ખેંચો અથવા ટૅપ કરો):')}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {SCRAMBLED_PLACES.map((pl) => {
                      const placed = orderSlots.includes(pl.id);
                      return (
                        <button
                          key={pl.id}
                          type="button"
                          disabled={placed}
                          onPointerDown={(e) => {
                            if (placed) return;
                            e.stopPropagation();
                            e.preventDefault();
                            drag5Ref.current = {
                              id: pl.id,
                              fromSlot: null,
                              startX: e.clientX,
                              startY: e.clientY,
                              moved: false,
                            };
                          }}
                          style={{ touchAction: 'none' }}
                          className={`p-3.5 rounded-2xl border-2 text-left transition-colors flex items-center justify-between gap-2 select-none ${
                            placed
                              ? 'bg-slate-100/70 border-slate-200 text-slate-400 cursor-default'
                              : 'bg-white border-slate-200 text-slate-900 hover:border-blue-400 hover:bg-blue-50/50 cursor-grab active:cursor-grabbing'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                placed ? 'bg-slate-200 text-slate-400' : `${pl.accentBg} ${pl.accentText}`
                              }`}
                            >
                              <PlaceIcon id={pl.id} size={18} />
                            </div>
                            <div className="min-w-0">
                              <div className="font-bold text-base tabular-nums">
                                {pl.dist.toLocaleString()} m
                              </div>
                              <div className="text-xs font-medium text-slate-500 truncate">
                                {pick(lang, pl.name.en, pl.name.hi, pl.name.gu)}
                              </div>
                            </div>
                          </div>
                          {!placed && <GripVertical size={16} className="text-slate-300 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {currentSlide === 6 && (
        <>
          <QuestionHeader>
            {tr(
              '1,000 m = 1 km: Drag digits 0–9 to find how many ropes join to make 1 km!',
              '1,000 m = 1 km: 1 km बनाने के लिए प्रत्येक लंबाई की कितनी रस्सियाँ जुड़ेंगी?',
              '1,000 m = 1 km: 1 km બનાવવા દરેક લંબાઈનાં કેટલાં દોરડાં જોડવાં પડે?'
            )}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4 px-6" data-no-tap="true">
            <div className="w-full max-w-[1100px] flex flex-col gap-4">
              {/* Live 1,000 m = 1 km Visual Rope Strip for Active Row */}
              <div className="flex flex-col gap-1.5 pb-2 border-b border-slate-200/80">
                <div className="flex items-center justify-between text-sm font-semibold text-slate-700 tabular-nums">
                  <span>
                    {tr('1 km = 1,000 m full rope', '1 km = 1,000 m पूरी रस्सी', '1 km = 1,000 m આખું દોરડું')}
                  </span>
                  <span className="text-blue-700">
                    {tr(
                      `Showing ${activeRope.len} pieces → ${activeRope.len} × ? = 1,000 m`,
                      `${activeRope.len} के टुकड़े → ${activeRope.len} × ? = 1,000 m`,
                      `${activeRope.len} ના ટુકડા → ${activeRope.len} × ? = 1,000 m`
                    )}
                  </span>
                </div>
                <div className="w-full h-5 flex items-center gap-1">
                  {Array.from({ length: previewSegments }, (_, i) => (
                    <div
                      key={i}
                      className="flex-1 h-full rounded-md bg-amber-400/90 border border-amber-600/40"
                    />
                  ))}
                </div>
              </div>

              {/* Clean 3x2 Rope Grid directly on open backdrop */}
              <div className="grid grid-cols-3 gap-4 tabular-nums">
                <div className="px-4 py-3 rounded-2xl bg-emerald-50/90 border border-emerald-300 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-emerald-700">
                      {tr('Example', 'उदाहरण', 'ઉદાહરણ')}
                    </div>
                    <div className="text-xl font-bold text-slate-900">1,000 m rope</div>
                  </div>
                  <div className="w-12 h-11 rounded-xl bg-emerald-600 text-white font-bold text-xl flex items-center justify-center">
                    1
                  </div>
                </div>

                {ROPE_ROWS.map((r) => (
                  <div
                    key={r.key}
                    onClick={() => boxes.setActiveBox(r.key)}
                    className={`px-4 py-3 rounded-2xl border flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                      boxes.activeBox === r.key
                        ? 'bg-white border-blue-400 shadow-xs'
                        : 'bg-white/80 border-slate-200/90 hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-semibold text-slate-500">
                        {tr('Rope length', 'रस्सी की लंबाई', 'દોરડાની લંબાઈ')}
                      </div>
                      <div className="text-xl font-bold text-slate-900">{r.len}</div>
                    </div>
                    <MultiDigitBox
                      boxKey={r.key}
                      digits={boxes.boxDigits[r.key] ?? []}
                      isActive={boxes.activeBox === r.key}
                      isDropTarget={boxes.hoveredBox === r.key}
                      onActivate={() => boxes.setActiveBox(r.key)}
                      registerRef={(el) => {
                        boxes.boxRefs.current[r.key] = el;
                      }}
                      startDigitDrag={boxes.startDigitDrag}
                      isChecked={ropeChecked}
                      isCorrect={boxes.getNum(r.key) === r.expected}
                    />
                  </div>
                ))}
              </div>

              {/* Bottom Digit Tray + Check Button */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <DigitTray onStartDrag={boxes.startDigitDrag} />

                <button
                  type="button"
                  onClick={() => {
                    setRopeChecked(true);
                    if (ROPE_ROWS.every((r) => boxes.getNum(r.key) === r.expected)) {
                      markDone(6);
                      markCompleted('page-4');
                    }
                  }}
                  className="px-6 py-3 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm cursor-pointer inline-flex items-center gap-2 transition-colors shrink-0"
                >
                  <Check size={16} /> {tr('Check Ropes', 'रस्सियाँ जाँचें', 'દોરડાં ચકાસો')}
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Portaled Drag Ghosts (immune to StageScaler transform: scale) */}
      <DragGhost dragDigit={boxes.dragDigit} />

      {dragPlace4 &&
        typeof document !== 'undefined' &&
        createPortal(
          (() => {
            const pl = PLACES.find((p) => p.id === dragPlace4.id)!;
            return (
              <div
                style={{
                  position: 'fixed',
                  left: dragPlace4.x,
                  top: dragPlace4.y,
                  transform: 'translate(-50%, -50%)',
                  pointerEvents: 'none',
                  zIndex: 9999,
                }}
                className="px-4 py-2.5 rounded-2xl bg-blue-600 text-white font-bold text-sm shadow-xl flex items-center gap-2 tabular-nums"
              >
                <PlaceIcon id={pl.id} size={16} className="text-white" />
                <span>
                  {pick(lang, pl.name.en, pl.name.hi, pl.name.gu)} · {pl.dist.toLocaleString()} m
                </span>
              </div>
            );
          })(),
          document.body
        )}

      {dragTile5 &&
        typeof document !== 'undefined' &&
        createPortal(
          (() => {
            const pl = PLACES.find((p) => p.id === dragTile5.id)!;
            return (
              <div
                style={{
                  position: 'fixed',
                  left: dragTile5.x,
                  top: dragTile5.y,
                  transform: 'translate(-50%, -50%)',
                  pointerEvents: 'none',
                  zIndex: 9999,
                }}
                className="px-4 py-2.5 rounded-2xl bg-blue-600 text-white font-bold text-sm shadow-xl flex items-center gap-2 tabular-nums"
              >
                <PlaceIcon id={pl.id} size={16} className="text-white" />
                <span>{pl.dist.toLocaleString()} m</span>
              </div>
            );
          })(),
          document.body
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
