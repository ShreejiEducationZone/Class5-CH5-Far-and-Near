import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Compass, Footprints, RotateCcw, Sparkles, X } from 'lucide-react';
import { useMascot } from '../../context/MascotContext';
import { useAppContext } from '../../context/AppContext';
import { useDoubleTapHandler } from '../../hooks/useTapNavigation';
import { pick, useI18n } from '../../i18n/useI18n';
import { StageTopBar } from '../ui/TravelVisuals';
import {
  DigitTray,
  DragGhost,
  FADE_STAGE,
  HeroStageLayout,
  LText,
  MultiDigitBox,
  useDigitBoxes,
} from '../ui/Chapter5Widgets';

// 0: Hero
// 1..4: 4 Individual Big Animated 2D Tool Stages
// 5: Clean Playground Walk (100 m & 200 m Step Counter)
// 6..9: 4 One-by-One Home Road Map Stages: (a) Nearest, (a) Farthest, (b) Increasing Order, (c) >= 1,000 m
const TOTAL_STEPS = 10;

interface ToolItem {
  id: 'tape' | 'rodo' | 'range' | 'laser';
  badge: LText;
  name: LText;
  desc: LText;
  bestFor: LText;
}

const TOOLS: ToolItem[] = [
  {
    id: 'tape',
    badge: { en: 'Tool 1 of 4', hi: 'औज़ार 1 / 4', gu: 'સાધન 1 / 4' },
    name: { en: 'Long Tape', hi: 'लंबा फीता (Long Tape)', gu: 'લાંબી માપપટ્ટી (Long Tape)' },
    desc: {
      en: 'A 50 m or 100 m roll-up tape stretched straight along a playground or field.',
      hi: 'खेल के मैदान में सीधी लाइन पर बिछाया जाने वाला 50 m या 100 m लंबा फीता।',
      gu: 'રમતના મેદાનમાં સીધી રેખા પર ખેંચી શકાતી 50 m કે 100 m લાંબી માપપટ્ટી.',
    },
    bestFor: { en: 'Best for: 100 m – 200 m playground tracks', hi: 'उपयोग: 100 m – 200 m मैदान नापने के लिए', gu: 'ઉપયોગ: 100 m – 200 m મેદાન માપવા માટે' },
  },
  {
    id: 'rodo',
    badge: { en: 'Tool 2 of 4', hi: 'औज़ार 2 / 4', gu: 'સાધન 2 / 4' },
    name: { en: 'Rodometer (Measuring Wheel)', hi: 'रोडोमीटर (मापने वाला पहिया)', gu: 'રોડોમીટર (માપવાનું પૈડું)' },
    desc: {
      en: 'Push the wheel along a road — every full turn counts the metres automatically!',
      hi: 'सड़क पर पहिया घुमाते जाओ — हर चक्कर पर मीटर अपने आप गिने जाते हैं!',
      gu: 'રસ્તા પર પૈડું ફેરવતા જાઓ — દરેક ચક્કરે મીટર આપમેળે ગણાય છે!',
    },
    bestFor: { en: 'Best for: Roads & curved paths', hi: 'उपयोग: सड़कें और मुड़े हुए रास्ते', gu: 'ઉપયોગ: રસ્તા અને વળાંકવાળા માર્ગો' },
  },
  {
    id: 'range',
    badge: { en: 'Tool 3 of 4', hi: 'औज़ार 3 / 4', gu: 'સાધન 3 / 4' },
    name: { en: 'Rangefinder', hi: 'रेंजफ़ाइंडर', gu: 'રેન્જફાઇન્ડર' },
    desc: {
      en: 'Look through the lens at a faraway tree or hill — it instantly shows the distance!',
      hi: 'लेंस से दूर के पेड़ या पहाड़ को देखो — यह तुरंत दूरी बता देता है!',
      gu: 'લેન્સથી દૂરના ઝાડ કે ટેકરીને જુઓ — તે તરત અંતર બતાવે છે!',
    },
    bestFor: { en: 'Best for: Faraway trees, rivers & hills', hi: 'उपयोग: दूर के पेड़, नदी और पहाड़', gu: 'ઉપયોગ: દૂરના ઝાડ, નદી અને ટેકરીઓ' },
  },
  {
    id: 'laser',
    badge: { en: 'Tool 4 of 4', hi: 'औज़ार 4 / 4', gu: 'સાધન 4 / 4' },
    name: { en: 'Laser Distance Meter', hi: 'लेज़र दूरी मीटर', gu: 'લેઝર અંતર મીટર' },
    desc: {
      en: 'Press a button to shoot a red laser dot onto a wall and read the exact distance!',
      hi: 'बटन दबाते ही लाल लेज़र दीवार पर जाकर तुरंत सटीक दूरी दिखा देती है!',
      gu: 'બटन દબાવતા લાલ લેઝર દીવાલ પર જઈને તરત ચોક્કસ અંતર બતાવે છે!',
    },
    bestFor: { en: 'Best for: Rooms, halls & buildings', hi: 'उपयोग: कमरे, हॉल और इमारतें', gu: 'ઉપયોગ: રૂમ, હોલ અને ઇમારતો' },
  },
];

const Tool2DAnimation: React.FC<{ id: ToolItem['id'] }> = ({ id }) => {
  if (id === 'tape') {
    return (
      <svg viewBox="0 0 380 280" className="w-full h-full max-h-[400px] overflow-visible drop-shadow-md">
        {/* Outer Tape Reel */}
        <circle cx="115" cy="140" r="82" fill="#E2E8F0" stroke="#475569" strokeWidth="8" />
        <circle cx="115" cy="140" r="62" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="3" />
        <circle cx="115" cy="140" r="28" fill="#EF4444" stroke="#991B1B" strokeWidth="5" />
        <rect x="107" y="122" width="16" height="36" rx="5" fill="#1E293B" />
        {/* Handle */}
        <rect x="96" y="42" width="38" height="16" rx="8" fill="#334155" />
        {/* Extending Yellow Tape */}
        <motion.rect
          animate={{ width: [50, 175, 50] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          x="190"
          y="164"
          height="20"
          rx="5"
          fill="#FACC15"
          stroke="#CA8A04"
          strokeWidth="3"
        />
        <text x="235" y="150" fontSize="18" fontWeight="900" fill="#0F172A">100 m →</text>
      </svg>
    );
  }
  if (id === 'rodo') {
    return (
      <svg viewBox="0 0 380 280" className="w-full h-full max-h-[400px] overflow-visible drop-shadow-md">
        <line x1="25" y1="246" x2="355" y2="246" stroke="#94A3B8" strokeWidth="7" strokeLinecap="round" />
        <motion.g animate={{ x: [-30, 42, -30] }} transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}>
          <line x1="190" y1="172" x2="128" y2="30" stroke="#334155" strokeWidth="9" strokeLinecap="round" />
          <rect x="106" y="20" width="42" height="15" rx="7" fill="#0F172A" />
          {/* Counter box */}
          <rect x="148" y="102" width="46" height="28" rx="6" fill="#0F172A" stroke="#F59E0B" strokeWidth="2.5" />
          <text x="171" y="121" textAnchor="middle" fontSize="12" fontWeight="900" fill="#38BDF8">100m</text>
          <motion.g
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 3.8, repeat: Infinity, ease: 'linear' }}
            style={{ transformOrigin: '190px 172px' }}
          >
            <circle cx="190" cy="172" r="66" fill="none" stroke="#F59E0B" strokeWidth="12" />
            <circle cx="190" cy="172" r="13" fill="#1E293B" />
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <line
                key={deg}
                x1="190"
                y1="172"
                x2={190 + Math.cos((deg * Math.PI) / 180) * 60}
                y2={172 + Math.sin((deg * Math.PI) / 180) * 60}
                stroke="#475569"
                strokeWidth="4.5"
              />
            ))}
          </motion.g>
        </motion.g>
      </svg>
    );
  }
  if (id === 'range') {
    return (
      <svg viewBox="0 0 380 280" className="w-full h-full max-h-[400px] overflow-visible drop-shadow-md">
        <defs>
          <linearGradient id="rfBody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#166534" />
            <stop offset="100%" stopColor="#14532D" />
          </linearGradient>
          <radialGradient id="rfLens" cx="40%" cy="35%" r="60%">
            <stop offset="0%" stopColor="#7DD3FC" />
            <stop offset="60%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#0F172A" />
          </radialGradient>
        </defs>
        {/* Detailed Rangefinder Body */}
        <rect x="26" y="88" width="128" height="86" rx="18" fill="url(#rfBody)" stroke="#052E16" strokeWidth="5" />
        {/* Grip & Eyepiece */}
        <rect x="46" y="168" width="44" height="36" rx="8" fill="#1E293B" />
        <rect x="12" y="106" width="18" height="44" rx="6" fill="#1E293B" />
        {/* Top Digital Readout */}
        <rect x="48" y="64" width="72" height="30" rx="8" fill="#0F172A" stroke="#475569" strokeWidth="3" />
        <motion.text
          animate={{ opacity: [0.75, 1, 0.75] }}
          transition={{ duration: 1.4, repeat: Infinity }}
          x="84"
          y="85"
          textAnchor="middle"
          fontSize="14"
          fontWeight="900"
          fill="#4ADE80"
        >
          240 m
        </motion.text>
        {/* Realistic Glass Lens */}
        <circle cx="144" cy="131" r="32" fill="#0F172A" stroke="#334155" strokeWidth="5" />
        <circle cx="144" cy="131" r="22" fill="url(#rfLens)" />
        <circle cx="136" cy="123" r="6" fill="#FFFFFF" opacity="0.65" />

        {/* Pulsing Sightline Beam */}
        <motion.line
          animate={{ strokeDashoffset: [0, -28] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
          x1="176"
          y1="131"
          x2="296"
          y2="131"
          stroke="#22C55E"
          strokeWidth="4"
          strokeDasharray="8 6"
        />

        {/* Detailed Faraway Tree + Target Crosshair */}
        <rect x="308" y="148" width="18" height="82" rx="5" fill="#78350F" />
        <circle cx="317" cy="122" r="42" fill="#15803D" />
        <circle cx="300" cy="132" r="26" fill="#16A34A" />
        <circle cx="334" cy="130" r="24" fill="#22C55E" />
        <motion.g animate={{ scale: [0.95, 1.1, 0.95] }} transition={{ duration: 1.6, repeat: Infinity }} style={{ transformOrigin: '317px 131px' }}>
          <circle cx="317" cy="131" r="22" fill="none" stroke="#EF4444" strokeWidth="3" />
          <line x1="290" y1="131" x2="344" y2="131" stroke="#EF4444" strokeWidth="2.5" />
          <line x1="317" y1="104" x2="317" y2="158" stroke="#EF4444" strokeWidth="2.5" />
        </motion.g>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 380 280" className="w-full h-full max-h-[400px] overflow-visible drop-shadow-md">
      <rect x="30" y="88" width="128" height="88" rx="18" fill="#1E293B" stroke="#F59E0B" strokeWidth="5" />
      <rect x="52" y="106" width="68" height="44" rx="8" fill="#38BDF8" />
      <text x="86" y="135" textAnchor="middle" fontSize="16" fontWeight="900" fill="#0F172A">42.5 m</text>
      <motion.line
        animate={{ opacity: [0.45, 1, 0.45] }}
        transition={{ duration: 0.85, repeat: Infinity }}
        x1="160"
        y1="132"
        x2="326"
        y2="132"
        stroke="#EF4444"
        strokeWidth="5"
      />
      <rect x="326" y="54" width="20" height="162" rx="5" fill="#94A3B8" />
      <motion.circle
        animate={{ scale: [1, 1.55, 1] }}
        transition={{ duration: 0.85, repeat: Infinity }}
        cx="326"
        cy="132"
        r="9"
        fill="#EF4444"
      />
    </svg>
  );
};

const MAP_QUESTIONS = [
  {
    id: 'nearest',
    badge: { en: 'Question (a) · Nearest', hi: 'प्रश्न (a) · सबसे पास', gu: 'પ્રશ્ન (a) · સૌથી નજીક' },
    prompt: { en: 'Which location is the NEAREST from your home?', hi: 'आपके घर से सबसे पास कौन-सा स्थान है?', gu: 'તમારા ઘરથી સૌથી નજીકનું સ્થળ કયું છે?' },
    correct: 'milk',
    why: { en: 'Milk Shop is only 150 m away — the shortest distance!', hi: 'दूध की दुकान केवल 150 m दूर है — सबसे कम दूरी!', gu: 'દૂધની દુકાન માત્ર 150 m દૂર છે — સૌથી ઓછું અંતર!' },
  },
  {
    id: 'farthest',
    badge: { en: 'Question (a) · Farthest', hi: 'प्रश्न (a) · सबसे दूर', gu: 'પ્રશ્ન (a) · સૌથી દૂર' },
    prompt: { en: 'Which location is the FARTHEST from your home?', hi: 'आपके घर से सबसे दूर कौन-सा स्थान है?', gu: 'તમારા ઘરથી સૌથી દૂરનું સ્થળ કયું છે?' },
    correct: 'station',
    why: { en: 'Railway Station is 1,200 m away — the farthest!', hi: 'रेलवे स्टेशन 1,200 m दूर है — सबसे ज़्यादा दूरी!', gu: 'રેલવે સ્ટેશન 1,200 m દૂર છે — સૌથી વધુ અંતર!' },
  },
  {
    id: 'onekm',
    badge: { en: 'Question (c) · 1,000 m = 1 km', hi: 'प्रश्न (c) · 1,000 m = 1 km', gu: 'પ્રશ્ન (c) · 1,000 m = 1 km' },
    prompt: { en: 'Which location is equal to or more than 1,000 m (1 km) from home?', hi: 'घर से 1,000 m (1 km) या उससे अधिक दूर कौन-सा स्थान है?', gu: 'ઘરથી 1,000 m (1 km) કે તેથી વધુ દૂર કયું સ્થળ છે?' },
    correct: 'station',
    why: { en: '1,200 m is greater than 1,000 m (1 km)!', hi: '1,200 m, 1,000 m (1 km) से बड़ा है!', gu: '1,200 m એ 1,000 m (1 km) કરતાં વધુ છે!' },
  },
];

const HomeRoadMap2D: React.FC<{ highlightId?: string | null }> = ({ highlightId }) => (
  <svg viewBox="0 0 380 340" className="w-full h-full max-h-[420px] overflow-visible drop-shadow-sm">
    {/* Winding Road */}
    <path
      d="M 48 295 Q 110 250 130 220 T 205 155 T 280 95 L 325 55"
      fill="none"
      stroke="#CBD5E1"
      strokeWidth="26"
      strokeLinecap="round"
    />
    <path
      d="M 48 295 Q 110 250 130 220 T 205 155 T 280 95 L 325 55"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="3"
      strokeDasharray="10 8"
      strokeLinecap="round"
    />

    {/* Home (0 m) */}
    <g transform="translate(20, 260)">
      <polygon points="28,0 56,22 0,22" fill="#EF4444" />
      <rect x="8" y="22" width="40" height="30" rx="4" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
      <rect x="22" y="34" width="12" height="18" rx="2" fill="#92400E" />
      <text x="28" y="68" textAnchor="middle" fontSize="12" fontWeight="900" fill="#0F172A">Home (0 m)</text>
    </g>

    {/* 1. Milk Shop (150 m) */}
    <g transform="translate(96, 185)">
      <motion.g animate={{ scale: highlightId === 'milk' ? 1.14 : 1 }} style={{ transformOrigin: '30px 28px' }}>
        <rect x="4" y="10" width="52" height="36" rx="6" fill="#BAE6FD" stroke={highlightId === 'milk' ? '#059669' : '#0284C7'} strokeWidth="3" />
        <rect x="0" y="4" width="60" height="10" rx="3" fill="#0284C7" />
        <text x="30" y="34" textAnchor="middle" fontSize="18">🥛</text>
        <text x="30" y="62" textAnchor="middle" fontSize="12" fontWeight="900" fill="#0369A1">Milk Shop · 150 m</text>
      </motion.g>
    </g>

    {/* 2. Park (450 m) */}
    <g transform="translate(172, 122)">
      <motion.g animate={{ scale: highlightId === 'park' ? 1.14 : 1 }} style={{ transformOrigin: '30px 30px' }}>
        <ellipse cx="30" cy="38" rx="34" ry="16" fill="#86EFAC" stroke={highlightId === 'park' ? '#059669' : '#16A34A'} strokeWidth="2.5" />
        <text x="30" y="36" textAnchor="middle" fontSize="22">🌳</text>
        <text x="30" y="68" textAnchor="middle" fontSize="12" fontWeight="900" fill="#15803D">Park · 450 m</text>
      </motion.g>
    </g>

    {/* 3. School (750 m) */}
    <g transform="translate(236, 68)">
      <motion.g animate={{ scale: highlightId === 'school' ? 1.14 : 1 }} style={{ transformOrigin: '30px 28px' }}>
        <rect x="6" y="12" width="48" height="34" rx="5" fill="#FDE68A" stroke={highlightId === 'school' ? '#059669' : '#D97706'} strokeWidth="3" />
        <polygon points="30,0 58,14 2,14" fill="#EA580C" />
        <text x="30" y="36" textAnchor="middle" fontSize="18">🏫</text>
        <text x="30" y="62" textAnchor="middle" fontSize="12" fontWeight="900" fill="#B45309">School · 750 m</text>
      </motion.g>
    </g>

    {/* 4. Railway Station (1,200 m) */}
    <g transform="translate(292, 12)">
      <motion.g animate={{ scale: highlightId === 'station' ? 1.14 : 1 }} style={{ transformOrigin: '32px 28px' }}>
        <rect x="4" y="8" width="56" height="38" rx="7" fill="#FECDD3" stroke={highlightId === 'station' ? '#059669' : '#E11D48'} strokeWidth="3" />
        <text x="32" y="34" textAnchor="middle" fontSize="20">🚉</text>
        <text x="32" y="62" textAnchor="middle" fontSize="12" fontWeight="900" fill="#BE123C">Station · 1,200 m</text>
      </motion.g>
    </g>
  </svg>
);

const ROPE_ROWS = [
  { key: 'r100', len: '100 m', expected: 10 },
  { key: 'r10', len: '10 m', expected: 100 },
  { key: 'r200', len: '200 m', expected: 5 },
  { key: 'r500', len: '500 m', expected: 2 },
  { key: 'r250', len: '250 m', expected: 4 },
];

export const Page4: React.FC = () => {
  const { setMascot, setMascotVisible, stopTimer } = useMascot();
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { tr, lang } = useI18n();

  const [stage, setStage] = useState(0);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  // Stage 5: Playground Step-Walker
  const [walkMetres, setWalkMetres] = useState(0);

  // Stages 6..9: Home Road Map 1-by-1 Questions (6: nearest, 7: farthest, 8: (b) increasing order, 9: (c) >=1000m)
  const [mapPicks, setMapPicks] = useState<Record<string, string>>({});
  const [orderList, setOrderList] = useState<number[]>([]);

  // Stage 10: Rope table
  const boxes = useDigitBoxes('r100', 3);
  const [ropeChecked, setRopeChecked] = useState(false);

  const curTool = stage >= 1 && stage <= 4 ? TOOLS[stage - 1] : null;
  const curMapQ =
    stage === 6 ? MAP_QUESTIONS[0] : stage === 7 ? MAP_QUESTIONS[1] : stage === 9 ? MAP_QUESTIONS[2] : null;
  const curMapPicked = curMapQ ? mapPicks[curMapQ.id] : undefined;
  const curMapOk = curMapQ ? curMapPicked === curMapQ.correct : false;
  const orderOk =
    orderList.length === 4 &&
    orderList[0] === 150 &&
    orderList[1] === 450 &&
    orderList[2] === 750 &&
    orderList[3] === 1200;
  const ropesOk = ropeChecked && ROPE_ROWS.every((r) => boxes.getNum(r.key) === r.expected);

  useEffect(() => {
    setShowClue(false);
    setShowAnswer(false);
    if (stage === 10) boxes.setActiveBox('r100');
  }, [stage]);

  useEffect(() => {
    stopTimer();
    if (stage === 0) {
      setMascotVisible(false);
      return;
    }
    setMascotVisible(true);
    if (curTool) {
      setMascot('happy', pick(lang, curTool.bestFor.en, curTool.bestFor.hi, curTool.bestFor.gu));
    } else if (stage === 5) {
      setMascot('happy', tr('Tap "+50 m" to walk on the school playground and count your steps!', 'मैदान में चलने और कदम गिनने के लिए "+50 m" दबाओ!', 'મેદાનમાં ચાલવા અને પગલાં ગણવા "+50 m" દબાવો!'));
    } else if (stage === 8) {
      setMascot(
        orderOk ? 'dance' : orderList.length === 4 ? 'thinking' : 'curious',
        orderOk
          ? tr('Perfect increasing order: 150 m < 450 m < 750 m < 1,200 m!', 'बिल्कुल सही बढ़ता क्रम: 150 m < 450 m < 750 m < 1,200 m!', 'એકદમ સાચો ચઢતો ક્રમ: 150 m < 450 m < 750 m < 1,200 m!')
          : tr('Tap the distances from SMALLEST to LARGEST!', 'सबसे छोटी दूरी से सबसे बड़ी दूरी के क्रम में टैप करो!', 'સૌથી નાના અંતરથી સૌથી મોટા અંતરના ક્રમમાં ટૅપ કરો!')
      );
    } else if (curMapQ) {
      setMascot(
        curMapOk ? 'dance' : curMapPicked ? 'thinking' : 'curious',
        curMapOk
          ? pick(lang, curMapQ.why.en, curMapQ.why.hi, curMapQ.why.gu)
          : tr('Look at the 2D road map on the left and pick the right place!', 'बाईं तरफ़ 2D नक्शा देखो और सही जगह चुनो!', 'ડાબી બાજુ 2D નકશો જુઓ અને સાચું સ્થળ પસંદ કરો!')
      );
    } else if (stage === 10) {
      setMascot(ropesOk ? 'dance' : 'thinking', ropesOk ? tr('1,000 m = 1 km mastered! All ropes joined!', '1,000 m = 1 km पक्का हो गया! सारी रस्सियाँ जुड़ गईं!', '1,000 m = 1 km પાક્કું! બધાં દોરડાં જોડાઈ ગયાં!') : tr('How many ropes join together to make 1,000 m (1 km)?', '1,000 m (1 km) बनाने के लिए कितनी रस्सियाँ जुड़ेंगी?', '1,000 m (1 km) બનાવવા કેટલાં દોરડાં જોડવા પડે?'));
    }
  }, [stage, curTool, curMapQ, curMapOk, curMapPicked, orderOk, orderList.length, ropesOk, tr, lang, setMascot, setMascotVisible, stopTimer]);

  useEffect(() => {
    if (stage === 9 && curMapOk) markCompleted('page-4');
  }, [ropesOk, markCompleted]);

  const clueText =
    stage === 8
      ? tr('Smallest is 150 m, largest is 1,200 m: 150 m, 450 m, 750 m, 1,200 m.', 'सबसे छोटा 150 m, सबसे बड़ा 1,200 m: 150 m, 450 m, 750 m, 1,200 m।', 'સૌથી નાનું 150 m, સૌથી મોટું 1,200 m: 150 m, 450 m, 750 m, 1,200 m.')
      : curMapQ
        ? pick(lang, curMapQ.why.en, curMapQ.why.hi, curMapQ.why.gu)
        : tr('Divide 1,000 by each rope length: 1,000 ÷ 100 = 10, 1,000 ÷ 200 = 5, 1,000 ÷ 250 = 4.', '1,000 को रस्सी की लंबाई से भाग दो: 1,000 ÷ 100 = 10, 1,000 ÷ 200 = 5।', '1,000 ને દોરડાની લંબાઈ વડે ભાગો: 1,000 ÷ 100 = 10, 1,000 ÷ 200 = 5.');

  const answerText =
    stage === 8
      ? '150 m, 450 m, 750 m, 1,200 m'
      : curMapQ
        ? pick(lang, curMapQ.why.en, curMapQ.why.hi, curMapQ.why.gu)
        : '100 m→10 · 10 m→100 · 200 m→5 · 500 m→2 · 250 m→4';

  const next = () => {
    if (stage < TOTAL_STEPS - 1) setStage((s) => s + 1);
    else {
      markCompleted('page-4');
      nextTopic();
    }
  };

  const back = () => {
    if (stage > 0) setStage((s) => s - 1);
    else prevTopic();
  };

  const rootTap = useDoubleTapHandler(
    () => {
      if (Date.now() < boxes.suppressTapUntilRef.current || boxes.dragRef.current) return;
      next();
    },
    () => {
      if (Date.now() < boxes.suppressTapUntilRef.current || boxes.dragRef.current) return;
      back();
    }
  );

  const stepsTaken = Math.round(walkMetres * 1.5);

  return (
    <div
      onClick={rootTap}
      className={`w-full h-full flex flex-col justify-between relative select-none overflow-y-auto overflow-x-hidden custom-scrollbar cursor-pointer ${
        stage === 0 ? '' : 'px-5 sm:px-10 lg:px-14 py-4'
      }`}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={`ch5-p4-s${stage}`}
          {...FADE_STAGE}
          className={
            stage === 0
              ? 'w-full h-full relative flex flex-col justify-between'
              : 'w-full max-w-[1440px] mx-auto flex-1 flex flex-col justify-between gap-4'
          }
        >
          {stage > 0 && (
            <StageTopBar
              totalSteps={TOTAL_STEPS}
              stage={stage}
              onBack={back}
              onNext={next}
              showClue={showClue}
              setShowClue={setShowClue}
              showAnswer={showAnswer}
              setShowAnswer={setShowAnswer}
              clueText={clueText}
              answerText={answerText}
              hideHelpers={stage <= 5}
            />
          )}

          {/* STAGE 0: Hero */}
          {stage === 0 && (
            <HeroStageLayout
              imageSrc="/images/long-distance-tools.jpg"
              imageAlt="Tools for measuring long distances"
              badgeIcon={<Compass size={16} />}
              badgeText={tr('Page 4 · Measuring Long Distances (p. 59)', 'पेज 4 · लंबी दूरियाँ नापना (पेज 59)', 'પાનું 4 · લાંબાં અંતર માપવા (પાનું 59)')}
              badgeClass="bg-sky-100/95 text-sky-950"
              heroTitle={tr('Measuring Long Distances!', 'लंबी दूरियाँ नापना!', 'લાંબાં અંતર માપવા!')}
              heroSubText={tr(
                'Tap to see each measuring tool, walk 200 m on the playground, and discover 1,000 m = 1 km!',
                'हर मापने वाले औज़ार को देखें, मैदान में 200 m चलें और 1,000 m = 1 km सीखें!',
                'દરેક માપવાનું સાધન જુઓ, મેદાનમાં 200 m ચાલો અને 1,000 m = 1 km શીખો!'
              )}
              totalSteps={TOTAL_STEPS}
              stage={stage}
              onBack={back}
              onNext={next}
            />
          )}

          {/* STAGES 1..4: Tap-by-Tap Big Animated 2D Tool (Left) + Big Bold Info (Right) */}
          {curTool && (
            <div className="flex-1 flex flex-col items-center justify-center max-w-6xl mx-auto w-full pb-6">
              <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                <div className="md:col-span-6 h-[280px] sm:h-[380px] flex items-center justify-center">
                  <Tool2DAnimation id={curTool.id} />
                </div>
                <div className="md:col-span-6 space-y-5 text-center md:text-left">
                  <span className="inline-block px-4 py-1.5 rounded-full bg-indigo-100 text-indigo-800 font-black text-sm">
                    {pick(lang, curTool.badge.en, curTool.badge.hi, curTool.badge.gu)}
                  </span>
                  <h2 className="text-4xl sm:text-5xl font-black text-slate-900 leading-tight">
                    {pick(lang, curTool.name.en, curTool.name.hi, curTool.name.gu)}
                  </h2>
                  <p className="text-xl sm:text-2xl font-bold text-slate-700 leading-relaxed">
                    {pick(lang, curTool.desc.en, curTool.desc.hi, curTool.desc.gu)}
                  </p>
                  <div className="inline-block px-5 py-2.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-950 font-black text-base">
                    {pick(lang, curTool.bestFor.en, curTool.bestFor.hi, curTool.bestFor.gu)}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 5: Clean Playground Walk ONLY (Simple for Class 5!) */}
          {stage === 5 && (
            <div className="flex-1 flex flex-col items-center justify-center gap-6 max-w-4xl mx-auto w-full pb-8" data-no-tap="true">
              <div className="text-center space-y-2">
                <span className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-emerald-100 text-emerald-900 font-black text-sm">
                  <Footprints size={16} /> {tr('Let Us Do · School Playground', 'आइए करें · स्कूल का मैदान', 'ચાલો કરીએ · શાળાનું મેદાન')}
                </span>
                <h2 className="text-3xl sm:text-4xl font-black text-slate-900">
                  {tr('Walk 100 m & 200 m and Count Your Steps!', '100 m और 200 m चलो और अपने कदम गिनो!', '100 m અને 200 m ચાલો અને પગલાં ગણો!')}
                </h2>
              </div>

              <div className="w-full bg-white rounded-3xl border-2 border-emerald-200 p-6 sm:p-8 shadow-sm space-y-6">
                <div className="relative w-full h-16 bg-emerald-50 rounded-full border-2 border-emerald-300 flex items-center px-4">
                  <motion.div
                    animate={{ left: `${Math.min(88, (walkMetres / 200) * 88)}%` }}
                    transition={{ type: 'spring', stiffness: 120 }}
                    className="absolute text-4xl"
                  >
                    🚶
                  </motion.div>
                  <div className="w-full flex justify-between text-sm font-black text-emerald-950 px-2 pointer-events-none">
                    <span>0 m</span>
                    <span>100 m (~150 steps)</span>
                    <span>200 m (~300 steps)</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="text-2xl sm:text-3xl font-black text-indigo-700">
                    {walkMetres} m = {stepsTaken} {tr('steps', 'कदम', 'પગલાં')}
                  </div>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setWalkMetres((m) => Math.min(200, m + 50))}
                      className="px-6 py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-black text-base shadow-md cursor-pointer"
                    >
                      +50 m (+75 steps)
                    </button>
                    <button
                      type="button"
                      onClick={() => setWalkMetres(0)}
                      className="px-4 py-3 rounded-full bg-slate-100 text-slate-700 font-black cursor-pointer"
                    >
                      <RotateCcw size={18} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STAGES 6..8: Left 2D Road Map with all 4 places, Right 1-by-1 Question + 4 Options */}
          {curMapQ && (
            <div className="flex-1 flex flex-col items-center justify-center max-w-6xl mx-auto w-full pb-6">
              <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                <div className="md:col-span-6 h-[300px] sm:h-[390px] flex items-center justify-center">
                  <HomeRoadMap2D highlightId={curMapOk ? curMapQ.correct : curMapPicked} />
                </div>

                <div className="md:col-span-6 flex flex-col gap-5" data-no-tap="true">
                  <span className="self-start px-4 py-1.5 rounded-full bg-indigo-100 text-indigo-800 font-black text-sm">
                    {pick(lang, curMapQ.badge.en, curMapQ.badge.hi, curMapQ.badge.gu)}
                  </span>

                  <h2 className="text-2xl sm:text-4xl font-black text-slate-900 leading-snug">
                    {pick(lang, curMapQ.prompt.en, curMapQ.prompt.hi, curMapQ.prompt.gu)}
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {[
                      { id: 'milk', label: '🥛 Milk Shop (150 m)' },
                      { id: 'park', label: '🌳 Park (450 m)' },
                      { id: 'school', label: '🏫 School (750 m)' },
                      { id: 'station', label: '🚉 Station (1,200 m)' },
                    ].map((opt) => {
                      const picked = curMapPicked === opt.id;
                      const isCorrect = opt.id === curMapQ.correct;

                      let btnStyle = 'bg-white border-slate-300 text-slate-900 hover:border-indigo-500 hover:bg-indigo-50/40';
                      if (picked && isCorrect) {
                        btnStyle = 'bg-emerald-500 border-emerald-700 text-white shadow-lg scale-[1.02]';
                      } else if (picked && !isCorrect) {
                        btnStyle = 'bg-rose-500 border-rose-700 text-white shadow-lg';
                      }

                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setMapPicks((p) => ({ ...p, [curMapQ.id]: opt.id }))}
                          className={`py-4 px-5 rounded-2xl border-2 border-b-4 font-black text-lg text-left cursor-pointer transition flex items-center justify-between gap-2 ${btnStyle}`}
                        >
                          <span>{opt.label}</span>
                          {picked && isCorrect && <Check size={22} className="shrink-0" />}
                          {picked && !isCorrect && <X size={22} className="shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 8: Question (b) Write the distances in increasing order */}
          {stage === 8 && (
            <div className="flex-1 flex flex-col items-center justify-center max-w-6xl mx-auto w-full pb-6">
              <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                <div className="md:col-span-6 h-[300px] sm:h-[390px] flex items-center justify-center">
                  <HomeRoadMap2D />
                </div>

                <div className="md:col-span-6 flex flex-col gap-5" data-no-tap="true">
                  <span className="self-start px-4 py-1.5 rounded-full bg-indigo-100 text-indigo-800 font-black text-sm">
                    {tr('Question (b) · Increasing Order', 'प्रश्न (b) · बढ़ता क्रम', 'પ્રશ્ન (b) · ચઢતો ક્રમ')}
                  </span>

                  <h2 className="text-2xl sm:text-4xl font-black text-slate-900 leading-snug">
                    {tr('Write the distances in increasing order (smallest → largest):', 'दूरियों को बढ़ते क्रम (छोटे से बड़े) में लिखो:', 'અંતરને ચઢતા ક્રમમાં (નાનાથી મોટા) ગોઠવો:')}
                  </h2>

                  {/* 4 Ordered Slots */}
                  <div className="grid grid-cols-4 gap-2.5">
                    {[0, 1, 2, 3].map((slotIdx) => {
                      const val = orderList[slotIdx];
                      const done = orderList.length === 4;
                      return (
                        <div
                          key={slotIdx}
                          className={`h-16 rounded-2xl border-2 flex items-center justify-center font-black text-lg sm:text-xl ${
                            done && orderOk
                              ? 'bg-emerald-500 border-emerald-700 text-white'
                              : done && !orderOk
                                ? 'bg-rose-500 border-rose-700 text-white'
                                : val != null
                                  ? 'bg-indigo-100 border-indigo-400 text-indigo-950'
                                  : 'bg-slate-50 border-dashed border-slate-300 text-slate-400'
                          }`}
                        >
                          {val != null ? `${val.toLocaleString()} m` : `${slotIdx + 1}`}
                        </div>
                      );
                    })}
                  </div>

                  {/* Shuffled Distance Buttons */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[750, 150, 1200, 450].map((d) => {
                      const used = orderList.includes(d);
                      return (
                        <button
                          key={d}
                          type="button"
                          disabled={used}
                          onClick={() => setOrderList((prev) => [...prev, d])}
                          className={`py-3.5 px-3 rounded-2xl border-2 border-b-4 font-black text-lg cursor-pointer transition ${
                            used
                              ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-default'
                              : 'bg-white border-slate-300 text-slate-900 hover:border-indigo-500 hover:bg-indigo-50/40'
                          }`}
                        >
                          {d.toLocaleString()} m
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-3">
                    {orderList.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setOrderList([])}
                        className="px-5 py-2 rounded-full bg-white border-2 border-slate-300 text-slate-700 font-black text-sm cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <RotateCcw size={14} /> {tr('Reset', 'रीसेट', 'રીસેટ')}
                      </button>
                    )}
                    {orderOk && (
                      <span className="px-4 py-2 rounded-full bg-emerald-100 text-emerald-900 font-black text-sm inline-flex items-center gap-1">
                        <Check size={16} /> 150 m &lt; 450 m &lt; 750 m &lt; 1,200 m
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 10: 1,000 m = 1 km Rope Table */}
          {stage === 10 && (
            <div className="flex-1 flex flex-col items-center justify-center gap-4 max-w-4xl mx-auto w-full pb-6" data-no-tap="true">
              <div className="text-center space-y-1">
                <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-amber-100 text-amber-950 font-black text-xs">
                  <Sparkles size={14} /> 1,000 m = 1 km
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                  {tr('How many ropes needed to make 1 km (1,000 m)?', '1 km (1,000 m) बनाने के लिए कितनी रस्सियाँ चाहिए?', '1 km (1,000 m) બનાવવા કેટલાં દોરડાં જોઈએ?')}
                </h2>
              </div>

              <div className="w-full bg-white rounded-3xl border-2 border-indigo-200 p-5 shadow-sm grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-300 flex items-center justify-between font-black">
                  <span>1,000 m</span>
                  <span className="px-3 py-1 rounded-xl bg-emerald-600 text-white">1</span>
                </div>
                {ROPE_ROWS.map((r) => (
                  <div key={r.key} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                    <span className="font-black text-slate-900">{r.len}</span>
                    <MultiDigitBox
                      boxKey={r.key}
                      digits={boxes.boxDigits[r.key] ?? []}
                      isActive={boxes.activeBox === r.key}
                      onActivate={() => boxes.setActiveBox(r.key)}
                      registerRef={(el) => { boxes.boxRefs.current[r.key] = el; }}
                      startDigitDrag={boxes.startDigitDrag}
                      isChecked={ropeChecked}
                      isCorrect={boxes.getNum(r.key) === r.expected}
                    />
                  </div>
                ))}
              </div>

              <DigitTray onStartDrag={boxes.startDigitDrag} />

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setRopeChecked(true)}
                  className="px-7 py-2.5 rounded-full bg-indigo-600 text-white font-extrabold shadow-md cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Check size={17} /> {tr('Check Ropes', 'रस्सियाँ जाँचें', 'દોરડાં ચકાસો')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRopeChecked(false);
                    boxes.clearBoxes(ROPE_ROWS.map((r) => r.key));
                  }}
                  className="px-4 py-2.5 rounded-full bg-white border-2 border-slate-300 text-slate-700 font-extrabold cursor-pointer"
                >
                  <RotateCcw size={15} />
                </button>
              </div>
            </div>
          )}

          <DragGhost dragDigit={boxes.dragDigit} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
