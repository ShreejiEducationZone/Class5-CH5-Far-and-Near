import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Check, TrainFront, X } from 'lucide-react';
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
// Slide 2: Interactive Vivek Express Track Rule (Far km - Near km)
// Slide 3: Q1 Total Route Length (4,187 km)
// Slide 4: Q2 Step-by-Step Traditional Borrowing Subtraction (2,800 - 983 = 1,817 km)
// Slide 5: Q3 Subtraction with Micro-Step Tutor (2,800 - 2,450 = 350 km)
// Slide 6: Q4 Compare Two Route Distances (556 - 306 vs 2,007 - 983)
// Slide 7: Q5 Subtraction with Micro-Step Tutor (3,675 - 556 = 3,119 km)
const TOTAL_SLIDES = 7;

interface TrainStop {
  id: string;
  stNo: number;
  name: string;
  km: number;
}

const VIVEK_STOPS: TrainStop[] = [
  { id: 'dimapur', stNo: 9, name: 'Dimapur', km: 306 },
  { id: 'guwahati', stNo: 14, name: 'Guwahati', km: 556 },
  { id: 'jalpaiguri', stNo: 22, name: 'Jalpaiguri Road', km: 983 },
  { id: 'bhubaneswar', stNo: 34, name: 'Bhubaneswar', km: 2007 },
  { id: 'visakhapatnam', stNo: 40, name: 'Visakhapatnam', km: 2450 },
  { id: 'vijayawada', stNo: 45, name: 'Vijayawada JN', km: 2800 },
  { id: 'coimbatore', stNo: 55, name: 'Coimbatore JN', km: 3675 },
  { id: 'kanniyakumari', stNo: 65, name: 'Kanniyakumari', km: 4187 },
];

interface TrainQuestion {
  id: string;
  prompt: LText;
  highlightIds: string[];
  options: string[];
  correct: string;
  why: LText;
}

const TRAIN_QUESTIONS: TrainQuestion[] = [
  {
    id: 'q1',
    prompt: {
      en: 'Q1: The total length of the route from Dibrugarh to Kanniyakumari is:',
      hi: 'प्रश्न 1: डिब्रूगढ़ से कन्याकुमारी तक के पूरे मार्ग की लंबाई कितनी है?',
      gu: 'પ્રશ્ન 1: દિબ્રુગઢથી કન્યાકુમારી સુધીના આખા રૂટની કુલ લંબાઈ કેટલી છે?',
    },
    highlightIds: ['kanniyakumari'],
    options: ['3,675 km', '4,187 km', '2,800 km', '4,817 km'],
    correct: '4,187 km',
    why: {
      en: 'Kanniyakumari is the last station (#65) at 4,187 km from Dibrugarh!',
      hi: 'कन्याकुमारी आखिरी स्टेशन (#65) है जो डिब्रूगढ़ से 4,187 km दूर है!',
      gu: 'કન્યાકુમારી છેલ્લું સ્ટેશન (#65) છે જે દિબ્રુગઢથી 4,187 km દૂર છે!',
    },
  },
  {
    id: 'q2',
    prompt: {
      en: 'Q2: Find the distance between Vijayawada JN (2,800 km) and Jalpaiguri Road (983 km):',
      hi: 'प्रश्न 2: विजयवाड़ा जं. (2,800 km) और जलपाईगुड़ी रोड (983 km) के बीच की दूरी कितनी है?',
      gu: 'પ્રશ્ન 2: વિજયવાડા જં. (2,800 km) અને જલપાઈગુડી રોડ (983 km) વચ્ચેનું અંતર કેટલું છે?',
    },
    highlightIds: ['jalpaiguri', 'vijayawada'],
    options: ['1,817 km', '1,917 km', '1,783 km', '3,783 km'],
    correct: '1,817 km',
    why: {
      en: '2,800 − 983 = 1,817 km!',
      hi: '2,800 − 983 = 1,817 km!',
      gu: '2,800 − 983 = 1,817 km!',
    },
  },
  {
    id: 'q3',
    prompt: {
      en: 'Q3: Find the distance between Vijayawada JN (2,800 km) and Visakhapatnam (2,450 km):',
      hi: 'प्रश्न 3: विजयवाड़ा जं. (2,800 km) और विशाखापट्टनम (2,450 km) के बीच की दूरी कितनी है?',
      gu: 'પ્રશ્ન 3: વિજયવાડા જં. (2,800 km) અને વિશાખાપટ્ટનમ (2,450 km) વચ્ચેનું અંતર કેટલું છે?',
    },
    highlightIds: ['visakhapatnam', 'vijayawada'],
    options: ['250 km', '350 km', '450 km', '300 km'],
    correct: '350 km',
    why: {
      en: '2,800 − 2,450 = 350 km!',
      hi: '2,800 − 2,450 = 350 km!',
      gu: '2,800 − 2,450 = 350 km!',
    },
  },
  {
    id: 'q4',
    prompt: {
      en: 'Q4: Which two stations are farther apart — Guwahati & Dimapur OR Bhubaneswar & Jalpaiguri Road?',
      hi: 'प्रश्न 4: कौन-से दो स्टेशन ज़्यादा दूर हैं — गुवाहाटी व दीमापुर या भुवनेश्वर व जलपाईगुड़ी रोड?',
      gu: 'પ્રશ્ન 4: કયા બે સ્ટેશન વધુ દૂર છે — ગુવાહાટી અને દીમાપુર કે ભુવનેશ્વર અને જલપાઈગુડી રોડ?',
    },
    highlightIds: ['dimapur', 'guwahati', 'jalpaiguri', 'bhubaneswar'],
    options: [
      'Guwahati & Dimapur',
      'Bhubaneswar & Jalpaiguri Road',
    ],
    correct: 'Bhubaneswar & Jalpaiguri Road',
    why: {
      en: 'Bhubaneswar–Jalpaiguri = 2,007 − 983 = 1,024 km, which is much farther than 556 − 306 = 250 km!',
      hi: 'भुवनेश्वर–जलपाईगुड़ी = 2,007 − 983 = 1,024 km, जो 250 km से बहुत ज़्यादा है!',
      gu: 'ભુવનેશ્વર–જલપાઈગુડી = 2,007 − 983 = 1,024 km, જે 250 km કરતાં ઘણું વધુ છે!',
    },
  },
  {
    id: 'q5',
    prompt: {
      en: 'Q5: What is the distance between Guwahati (556 km) and Coimbatore JN (3,675 km)?',
      hi: 'प्रश्न 5: गुवाहाटी (556 km) और कोयंबटूर जं. (3,675 km) के बीच कितनी दूरी है?',
      gu: 'પ્રશ્ન 5: ગુવાહાટી (556 km) અને કોઈમ્બતુર જં. (3,675 km) વચ્ચે કેટલું અંતર છે?',
    },
    highlightIds: ['guwahati', 'coimbatore'],
    options: ['3,119 km', '3,219 km', '3,019 km', '4,231 km'],
    correct: '3,119 km',
    why: {
      en: '3,675 − 556 = 3,119 km!',
      hi: '3,675 − 556 = 3,119 km!',
      gu: '3,675 − 556 = 3,119 km!',
    },
  },
];

/* -------------------------------------------------------------------------- */
/*  Traditional Column Subtraction Micro-Step Data & Open Chalkboard View     */
/* -------------------------------------------------------------------------- */
type ColKey = 'Th' | 'H' | 'T' | 'O';
const COLS: ColKey[] = ['Th', 'H', 'T', 'O'];

interface BorrowNote {
  carry?: string;
  carryCrossed?: boolean;
  carry2?: string;
  baseCrossed?: boolean;
}

interface MicroStepState {
  activeCol: ColKey | 'all';
  borrows: Partial<Record<ColKey, BorrowNote>>;
  answers: Partial<Record<ColKey, string>>;
  explanation: LText;
  optionsReady: boolean;
}

interface SubtractionLesson {
  topDigits: [string, string, string, string];
  botDigits: [string, string, string, string];
  finalDigits: [string, string, string, string];
  steps: MicroStepState[];
}

const SUBTRACTION_LESSONS: Record<'q2' | 'q3' | 'q5', SubtractionLesson> = {
  // 2,800 - 983 = 1,817 (Classic double-zero borrowing for Class 5)
  q2: {
    topDigits: ['2', '8', '0', '0'],
    botDigits: ['', '9', '8', '3'],
    finalDigits: ['1', '8', '1', '7'],
    steps: [
      {
        activeCol: 'O',
        borrows: {},
        answers: {},
        optionsReady: false,
        explanation: {
          en: 'Step 1 (Ones): Can we subtract 3 from 0? No! Tens is also 0, so we first borrow 1 Hundred from 8.',
          hi: 'कदम 1 (इकाई): क्या 0 में से 3 घटा सकते हैं? नहीं! दहाई भी 0 है, इसलिए पहले सैकड़ा (8) से 1 उधार लें।',
          gu: 'પગલું 1 (એકમ): શું 0 માંથી 3 બાદ થાય? ના! દશક પણ 0 છે, એટલે પહેલા સો (8) માંથી 1 દસકો લઈએ.',
        },
      },
      {
        activeCol: 'H',
        borrows: {
          H: { baseCrossed: true, carry: '7' },
          T: { carry: '10' },
        },
        answers: {},
        optionsReady: false,
        explanation: {
          en: 'Step 2 (Borrow H → T): 8 Hundreds becomes 7. Tens gets 1 Hundred (= 10 Tens), so 0 becomes 10.',
          hi: 'कदम 2 (सैकड़ा → दहाई): 8 सैकड़ा घटकर 7 हुआ। दहाई का 0 अब 10 बन गया।',
          gu: 'પગલું 2 (સો → દશક): 8 સો ઘટીને 7 થયા. દશકનો 0 હવે 10 બની ગયો.',
        },
      },
      {
        activeCol: 'O',
        borrows: {
          H: { baseCrossed: true, carry: '7' },
          T: { carry: '10', carryCrossed: true, carry2: '9' },
          O: { carry: '10' },
        },
        answers: { O: '7' },
        optionsReady: false,
        explanation: {
          en: 'Step 3 (Borrow T → O & Solve Ones): 10 Tens gives 1 Ten to Ones (T becomes 9, O becomes 10). Now 10 − 3 = 7!',
          hi: 'कदम 3 (दहाई → इकाई): 10 दहाई ने 1 दहाई इकाई को दी (दहाई 9, इकाई 10)। अब 10 − 3 = 7!',
          gu: 'પગલું 3 (દશક → એકમ): 10 દશકમાંથી 1 એકમને આપ્યો (દશક 9, એકમ 10). હવે 10 − 3 = 7!',
        },
      },
      {
        activeCol: 'T',
        borrows: {
          H: { baseCrossed: true, carry: '7' },
          T: { carry: '10', carryCrossed: true, carry2: '9' },
          O: { carry: '10' },
        },
        answers: { T: '1', O: '7' },
        optionsReady: false,
        explanation: {
          en: 'Step 4 (Tens): Look at the new number in Tens: 9 − 8 = 1.',
          hi: 'कदम 4 (दहाई): अब दहाई के ऊपर देखें: 9 − 8 = 1.',
          gu: 'પગલું 4 (દશક): હવે દશકમાં ઉપરનો અંક જુઓ: 9 − 8 = 1.',
        },
      },
      {
        activeCol: 'H',
        borrows: {
          Th: { baseCrossed: true, carry: '1' },
          H: { baseCrossed: true, carry: '7', carryCrossed: true, carry2: '17' },
          T: { carry: '10', carryCrossed: true, carry2: '9' },
          O: { carry: '10' },
        },
        answers: { H: '8', T: '1', O: '7' },
        optionsReady: false,
        explanation: {
          en: 'Step 5 (Borrow Th → H): Cannot do 7 − 9, so borrow 1 Thousand from 2 (2 → 1, 7 → 17). Now 17 − 9 = 8!',
          hi: 'कदम 5 (हज़ार → सैकड़ा): 7 में से 9 नहीं घटता, इसलिए 2 से 1 उधार लें (2 → 1, 7 → 17)। अब 17 − 9 = 8!',
          gu: 'પગલું 5 (હજાર → સો): 7 માંથી 9 ન ઘટે, એટલે 2 માંથી 1 લઈએ (2 → 1, 7 → 17). હવે 17 − 9 = 8!',
        },
      },
      {
        activeCol: 'Th',
        borrows: {
          Th: { baseCrossed: true, carry: '1' },
          H: { baseCrossed: true, carry: '7', carryCrossed: true, carry2: '17' },
          T: { carry: '10', carryCrossed: true, carry2: '9' },
          O: { carry: '10' },
        },
        answers: { Th: '?', H: '8', T: '1', O: '7' },
        optionsReady: true,
        explanation: {
          en: 'Final Step (Thousands): Only 1 − 0 is left! Pick the complete distance from the options below.',
          hi: 'आखिरी कदम (हज़ार): बस 1 − 0 बाकी है! नीचे दिए विकल्पों में से सही उत्तर चुनें।',
          gu: 'છેલ્લું પગલું (હજાર): હવે ફક્ત 1 − 0 બાકી છે! નીચેના વિકલ્પોમાંથી સાચો જવાબ પસંદ કરો.',
        },
      },
    ],
  },

  // 2,800 - 2,450 = 350
  q3: {
    topDigits: ['2', '8', '0', '0'],
    botDigits: ['2', '4', '5', '0'],
    finalDigits: ['0', '3', '5', '0'],
    steps: [
      {
        activeCol: 'O',
        borrows: {},
        answers: { O: '0' },
        optionsReady: false,
        explanation: {
          en: 'Step 1 (Ones): 0 − 0 = 0. Easy start!',
          hi: 'कदम 1 (इकाई): 0 − 0 = 0।',
          gu: 'પગલું 1 (એકમ): 0 − 0 = 0.',
        },
      },
      {
        activeCol: 'T',
        borrows: {
          H: { baseCrossed: true, carry: '7' },
          T: { carry: '10' },
        },
        answers: { T: '5', O: '0' },
        optionsReady: false,
        explanation: {
          en: 'Step 2 (Borrow H → T): Cannot do 0 − 5. Borrow 1 from 8 (8 → 7, 0 → 10). Now 10 − 5 = 5!',
          hi: 'कदम 2 (सैकड़ा → दहाई): 0 में से 5 नहीं घटता, 8 से उधार लें (8 → 7, 0 → 10)। अब 10 − 5 = 5!',
          gu: 'પગલું 2 (સો → દશક): 0 માંથી 5 ન ઘટે, 8 માંથી 1 લઈએ (8 → 7, 0 → 10). હવે 10 − 5 = 5!',
        },
      },
      {
        activeCol: 'H',
        borrows: {
          H: { baseCrossed: true, carry: '7' },
          T: { carry: '10' },
        },
        answers: { Th: '?', H: '3', T: '5', O: '0' },
        optionsReady: true,
        explanation: {
          en: 'Step 3 (Hundreds & Thousands): 7 − 4 = 3, and 2 − 2 = ? Pick the final answer below!',
          hi: 'कदम 3 (सैकड़ा व हज़ार): 7 − 4 = 3, और 2 − 2 = ? नीचे सही उत्तर चुनें!',
          gu: 'પગલું 3 (સો અને હજાર): 7 − 4 = 3, અને 2 − 2 = ? નીચે સાચો જવાબ પસંદ કરો!',
        },
      },
    ],
  },

  // 3,675 - 556 = 3,119
  q5: {
    topDigits: ['3', '6', '7', '5'],
    botDigits: ['', '5', '5', '6'],
    finalDigits: ['3', '1', '1', '9'],
    steps: [
      {
        activeCol: 'O',
        borrows: {
          T: { baseCrossed: true, carry: '6' },
          O: { carry: '15' },
        },
        answers: { O: '9' },
        optionsReady: false,
        explanation: {
          en: 'Step 1 (Borrow T → O): Cannot do 5 − 6. Borrow 1 Ten from 7 (7 → 6, 5 → 15). Now 15 − 6 = 9!',
          hi: 'कदम 1 (दहाई → इकाई): 5 में से 6 नहीं घटता, 7 से उधार लें (7 → 6, 5 → 15)। अब 15 − 6 = 9!',
          gu: 'પગલું 1 (દશક → એકમ): 5 માંથી 6 ન ઘટે, 7 માંથી 1 લઈએ (7 → 6, 5 → 15). હવે 15 − 6 = 9!',
        },
      },
      {
        activeCol: 'T',
        borrows: {
          T: { baseCrossed: true, carry: '6' },
          O: { carry: '15' },
        },
        answers: { T: '1', O: '9' },
        optionsReady: false,
        explanation: {
          en: 'Step 2 (Tens): Now subtract the Tens column: 6 − 5 = 1.',
          hi: 'कदम 2 (दहाई): अब दहाई घटाएँ: 6 − 5 = 1.',
          gu: 'પગલું 2 (દશક): હવે દશકની બાદબાકી કરો: 6 − 5 = 1.',
        },
      },
      {
        activeCol: 'H',
        borrows: {
          T: { baseCrossed: true, carry: '6' },
          O: { carry: '15' },
        },
        answers: { Th: '?', H: '1', T: '1', O: '9' },
        optionsReady: true,
        explanation: {
          en: 'Step 3 (Hundreds & Thousands): 6 − 5 = 1, and 3 − 0 = ? Pick the total distance below!',
          hi: 'कदम 3 (सैकड़ा व हज़ार): 6 − 5 = 1, और 3 − 0 = ? नीचे सही दूरी चुनें!',
          gu: 'પગલું 3 (સો અને હજાર): 6 − 5 = 1, અને 3 − 0 = ? નીચે સાચું અંતર પસંદ કરો!',
        },
      },
    ],
  },
};

/** Slide 2: Scenic Indian Railways Track Graphic (Dibrugarh -> Dimapur -> Guwahati) */
const VivekTrackScene: React.FC<{ trainDriven: boolean }> = ({ trainDriven }) => {
  return (
    <svg viewBox="0 0 960 215" className="w-full h-auto select-none">
      <defs>
        <linearGradient id="locoBlue" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
      </defs>

      {/* Soft Rolling Assam Hills Backdrop */}
      <path d="M 30 132 Q 160 72 320 118 T 650 105 T 930 128 L 930 144 L 30 144 Z" fill="#DCFCE7" opacity="0.85" />
      <path d="M 30 144 L 930 144 L 930 156 L 30 156 Z" fill="#E2E8F0" opacity="0.6" />

      {/* Highlighted 250 km Span Bridge Between Dimapur (426) & Guwahati (820) */}
      <motion.g initial={{ opacity: 0.4 }} animate={{ opacity: trainDriven ? 1 : 0.45 }}>
        <path
          d="M 426 52 Q 623 14 820 52"
          fill="none"
          stroke={trainDriven ? '#059669' : '#94A3B8'}
          strokeWidth="2.5"
          strokeDasharray={trainDriven ? undefined : '6 5'}
        />
        <rect
          x="530"
          y="16"
          width="186"
          height="28"
          rx="8"
          fill={trainDriven ? '#ECFDF5' : '#F8FAFC'}
          stroke={trainDriven ? '#10B981' : '#CBD5E1'}
          strokeWidth="1.5"
        />
        <text
          x="623"
          y="34.5"
          textAnchor="middle"
          fontSize="13.5"
          fontWeight="700"
          fill={trainDriven ? '#047857' : '#64748B'}
          style={{ fontVariantNumeric: 'tabular-nums' }}
        >
          {trainDriven ? '556 − 306 = 250 km' : 'Distance = ? km'}
        </text>
      </motion.g>

      {/* Wooden Railway Sleepers */}
      {Array.from({ length: 38 }).map((_, i) => (
        <rect key={i} x={45 + i * 23} y="138" width="9" height="14" rx="1.5" fill="#78350F" opacity="0.7" />
      ))}

      {/* Steel Rails */}
      <line x1="36" y1="140" x2="924" y2="140" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="36" y1="149" x2="924" y2="149" stroke="#334155" strokeWidth="4" strokeLinecap="round" />

      {/* Highlighted Active Segment on Track (Dimapur -> Guwahati) */}
      <motion.rect
        x="426"
        y="141"
        height="7"
        rx="3.5"
        initial={{ width: 0 }}
        animate={{ width: trainDriven ? 394 : 0 }}
        transition={{ duration: 1.05, ease: 'easeInOut' }}
        fill="#10B981"
      />

      {/* Station Signboards */}
      {[
        { x: 95, name: 'Dibrugarh', km: '0 km', accent: '#475569', bg: '#F8FAFC', border: '#CBD5E1' },
        { x: 426, name: 'Dimapur', km: '306 km', accent: '#4338CA', bg: '#EEF2FF', border: '#818CF8' },
        { x: 820, name: 'Guwahati', km: '556 km', accent: '#047857', bg: '#ECFDF5', border: '#34D399' },
      ].map((st) => (
        <g key={st.name} transform={`translate(${st.x}, 148)`}>
          <circle cx="0" cy="-4" r="6" fill={st.accent} stroke="#FFFFFF" strokeWidth="2.5" />
          <line x1="0" y1="2" x2="0" y2="18" stroke={st.accent} strokeWidth="2" />
          <rect x="-58" y="18" width="116" height="40" rx="8" fill={st.bg} stroke={st.border} strokeWidth="1.5" />
          <text x="0" y="34.5" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#0F172A">
            {st.name}
          </text>
          <text
            x="0"
            y="50.5"
            textAnchor="middle"
            fontSize="12"
            fontWeight="700"
            fill={st.accent}
            style={{ fontVariantNumeric: 'tabular-nums' }}
          >
            {st.km}
          </text>
        </g>
      ))}

      {/* Custom Vector Express Train (ICF Coach + Locomotive) */}
      <motion.g
        initial={{ x: 426 }}
        animate={{ x: trainDriven ? 820 : 426 }}
        transition={{ duration: 1.1, ease: 'easeInOut' }}
      >
        <g transform="translate(-85, 86)">
          <rect x="-78" y="10" width="72" height="36" rx="5" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="1.5" />
          <rect x="-78" y="23" width="72" height="7" fill="#F8FAFC" />
          {[-68, -52, -36, -20].map((wx) => (
            <rect key={wx} x={wx} y="14" width="11" height="9" rx="1.5" fill="#BAE6FD" />
          ))}
          <circle cx="-62" cy="48" r="5" fill="#1E293B" />
          <circle cx="-24" cy="48" r="5" fill="#1E293B" />
          <rect x="-6" y="36" width="8" height="4" fill="#334155" />
          <path d="M 2 10 L 66 10 Q 78 10 82 26 L 84 46 L 2 46 Z" fill="url(#locoBlue)" stroke="#1E3A8A" strokeWidth="1.5" />
          <rect x="2" y="27" width="80" height="6" fill="#E11D48" />
          <rect x="2" y="24" width="79" height="3" fill="#FEF08A" />
          <path d="M 55 13 L 70 13 Q 75 14 77 23 L 55 23 Z" fill="#BAE6FD" />
          <rect x="16" y="14" width="14" height="9" rx="1.5" fill="#BAE6FD" />
          <circle cx="83" cy="36" r="3.5" fill="#FDE047" />
          <circle cx="18" cy="48" r="5.5" fill="#0F172A" />
          <circle cx="18" cy="48" r="2" fill="#94A3B8" />
          <circle cx="42" cy="48" r="5.5" fill="#0F172A" />
          <circle cx="42" cy="48" r="2" fill="#94A3B8" />
          <circle cx="66" cy="48" r="5.5" fill="#0F172A" />
          <circle cx="66" cy="48" r="2" fill="#94A3B8" />
        </g>
      </motion.g>
    </svg>
  );
};

/** Left-Column Open Vertical Railway Spine */
const VerticalRouteSpine: React.FC<{ highlightIds: string[] }> = ({ highlightIds }) => {
  const firstIdx = VIVEK_STOPS.findIndex((s) => highlightIds.includes(s.id));
  const lastIdx = VIVEK_STOPS.reduce((acc, s, idx) => (highlightIds.includes(s.id) ? idx : acc), -1);

  return (
    <div className="w-full py-2 px-1 select-none">
      <div className="flex items-center justify-between pb-2.5 mb-2 border-b border-slate-200/90">
        <div className="inline-flex items-center gap-2 text-sm font-bold text-slate-800">
          <TrainFront size={17} className="text-blue-600" />
          <span>Vivek Express Route</span>
        </div>
        <span className="text-xs font-medium text-slate-500 tabular-nums">From Dibrugarh (0 km)</span>
      </div>

      <div className="relative flex flex-col gap-1">
        {VIVEK_STOPS.map((st, idx) => {
          const isTarget = highlightIds.includes(st.id);
          const inSpan = highlightIds.length >= 2 && idx >= firstIdx && idx <= lastIdx;

          return (
            <div
              key={st.id}
              className={`relative flex items-center justify-between pl-7 pr-3 py-2 rounded-xl transition-colors ${
                isTarget
                  ? 'bg-amber-100/90 border border-amber-300 text-slate-900'
                  : 'text-slate-600'
              }`}
            >
              {idx < VIVEK_STOPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`absolute left-[13px] top-1/2 h-full w-0.5 ${
                    inSpan && idx < lastIdx ? 'bg-blue-500' : 'bg-slate-300'
                  }`}
                />
              )}
              <span
                aria-hidden="true"
                className={`absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 ${
                  isTarget
                    ? 'bg-blue-600 border-white ring-2 ring-amber-400'
                    : inSpan
                      ? 'bg-blue-400 border-white'
                      : 'bg-white border-slate-400'
                }`}
              />

              <div className="flex items-center gap-2 min-w-0">
                <span className="text-xs font-semibold text-slate-400 tabular-nums w-6 shrink-0">
                  #{st.stNo}
                </span>
                <span className={`text-sm truncate ${isTarget ? 'font-bold text-slate-900' : 'font-medium'}`}>
                  {st.name}
                </span>
              </div>

              <span
                className={`text-sm tabular-nums shrink-0 ${
                  isTarget ? 'font-bold text-blue-700' : 'font-semibold text-slate-500'
                }`}
              >
                {st.km.toLocaleString()} km
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** Open, Box-Free Traditional Column Subtraction Chalkboard (Tap = Next Step, Double-Tap = Back) */
const TraditionalSubtractionBoard: React.FC<{
  lessonKey: 'q2' | 'q3' | 'q5';
  stepIdx: number;
  onChangeStep: (s: number) => void;
  solved: boolean;
  lang: 'en' | 'hi' | 'gu';
}> = ({ lessonKey, stepIdx, onChangeStep, solved, lang }) => {
  const tr = (en: string, hi: string, gu: string) =>
    lang === 'hi' ? hi : lang === 'gu' ? gu : en;

  const lesson = SUBTRACTION_LESSONS[lessonKey];
  const totalSteps = lesson.steps.length;
  const safeIdx = Math.min(stepIdx, totalSteps - 1);
  const curStep = lesson.steps[safeIdx];

  return (
    <div className="w-full flex flex-col gap-3 select-none">
      {/* Unboxed Clean Top Strip: Method Title + Step Progress Dots */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-300/70 pb-2">
        <span className="text-sm font-semibold text-slate-600">
          {tr('Traditional Subtraction (Tap to advance · Double-tap to go back)', 'पारंपरिक घटाव (टैप = आगे · डबल-टैप = पीछे)', 'પરંપરાગત બાદબાકી (ટૅપ = આગળ · ડબલ-ટૅપ = પાછળ)')}
        </span>

        <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()}>
          {lesson.steps.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => onChangeStep(i)}
              className={`w-6 h-6 rounded-full text-xs font-bold tabular-nums cursor-pointer transition-colors ${
                i === safeIdx
                  ? 'bg-blue-600 text-white'
                  : i < safeIdx
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-white/80 text-slate-500 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Open Notebook Column Grid (Zero Card Box): Sign + Th | H | T | O */}
      <div className="w-full max-w-[390px] mx-auto grid grid-cols-5 gap-1.5 text-center tabular-nums">
        <div />
        {COLS.map((c) => {
          const isFocus = curStep.activeCol === c;
          return (
            <div
              key={c}
              className={`text-xs font-bold py-0.5 rounded-md transition-colors ${
                isFocus ? 'bg-blue-100/90 text-blue-800' : 'text-slate-400'
              }`}
            >
              {c}
            </div>
          );
        })}

        {/* Borrow Row */}
        <div />
        {COLS.map((c) => {
          const b = curStep.borrows[c];
          return (
            <div key={`b-${c}`} className="h-10 flex flex-col items-center justify-end leading-none">
              {b?.carry2 && (
                <motion.span
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-sm font-bold text-rose-600"
                >
                  {b.carry2}
                </motion.span>
              )}
              {b?.carry && (
                <motion.span
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`relative text-sm font-bold px-1 ${
                    b.carryCrossed ? 'text-slate-400' : 'text-blue-600'
                  }`}
                >
                  {b.carry}
                  {b.carryCrossed && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 top-1/2 h-[2px] bg-rose-500 -rotate-[20deg]"
                    />
                  )}
                </motion.span>
              )}
            </div>
          );
        })}

        {/* Top Number Row */}
        <div />
        {COLS.map((c, idx) => {
          const d = lesson.topDigits[idx];
          const b = curStep.borrows[c];
          const isFocus = curStep.activeCol === c;
          return (
            <div
              key={`t-${c}`}
              className={`h-11 rounded-lg flex items-center justify-center text-3xl font-bold relative transition-colors ${
                isFocus ? 'bg-blue-100/60 text-slate-900' : 'text-slate-800'
              }`}
            >
              <span className={b?.baseCrossed ? 'text-slate-400' : ''}>{d}</span>
              {b?.baseCrossed && (
                <span
                  aria-hidden="true"
                  className="absolute w-7 h-[2.5px] bg-rose-500 -rotate-[30deg] rounded-full"
                />
              )}
            </div>
          );
        })}

        {/* Bottom Subtracting Number Row */}
        <div className="h-11 flex items-center justify-center text-3xl font-bold text-slate-500">
          −
        </div>
        {COLS.map((c, idx) => {
          const d = lesson.botDigits[idx];
          const isFocus = curStep.activeCol === c;
          return (
            <div
              key={`bot-${c}`}
              className={`h-11 rounded-lg flex items-center justify-center text-3xl font-bold transition-colors ${
                isFocus ? 'bg-blue-100/60 text-slate-900' : 'text-slate-700'
              }`}
            >
              {d || ''}
            </div>
          );
        })}

        {/* Notebook Horizontal Bar */}
        <div className="col-span-5 h-[2.5px] bg-slate-800 rounded-full my-0.5" />

        {/* Answer Digits Row */}
        <div className="h-12 flex items-center justify-center text-sm font-bold text-slate-400">
          km
        </div>
        {COLS.map((c, idx) => {
          const ansVal = solved ? lesson.finalDigits[idx] : curStep.answers[c];
          const isPendingQ = ansVal === '?';
          const isFocus = curStep.activeCol === c;
          const displayVal =
            solved && idx === 0 && lesson.finalDigits[0] === '0' ? '' : ansVal;

          return (
            <div
              key={`ans-${c}`}
              className={`h-12 rounded-xl border-2 flex items-center justify-center text-3xl font-bold transition-colors ${
                solved
                  ? 'bg-emerald-50/90 border-emerald-500 text-emerald-700'
                  : isPendingQ
                    ? 'bg-amber-50/90 border-amber-400 text-amber-700'
                    : ansVal
                      ? 'bg-blue-50/90 border-blue-400 text-blue-800'
                      : isFocus
                        ? 'border-blue-400 border-dashed text-slate-300'
                        : 'border-slate-300/70 border-dashed text-slate-300'
              }`}
            >
              {displayVal ?? ''}
            </div>
          );
        })}
      </div>

      {/* Open Step Explanation Line (No Next Button inside!) */}
      <p className="text-sm font-semibold text-slate-700 text-center leading-snug pt-1">
        {pick(lang, curStep.explanation.en, curStep.explanation.hi, curStep.explanation.gu)}
      </p>
    </div>
  );
};

export const Page7: React.FC = () => {
  const { nextTopic, markCompleted } = useAppContext();
  const { tr, lang } = useI18n();

  const [currentSlide, setCurrentSlide] = useState(1);
  const [completedSlides, setCompletedSlides] = useState<number[]>([]);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const [trainDriven, setTrainDriven] = useState(false);
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [subStepMap, setSubStepMap] = useState<Record<string, number>>({
    q2: 0,
    q3: 0,
    q5: 0,
  });

  const tapTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (tapTimerRef.current !== null) {
        window.clearTimeout(tapTimerRef.current);
      }
    };
  }, [currentSlide]);

  const curQ = currentSlide >= 3 && currentSlide <= 7 ? TRAIN_QUESTIONS[currentSlide - 3] : null;
  const curPick = curQ ? picks[curQ.id] : undefined;
  const curOk = curQ ? curPick === curQ.correct : false;

  const isSubBoardSlide = curQ && (curQ.id === 'q2' || curQ.id === 'q3' || curQ.id === 'q5');
  const curLessonKey = isSubBoardSlide ? (curQ.id as 'q2' | 'q3' | 'q5') : null;
  const curLesson = curLessonKey ? SUBTRACTION_LESSONS[curLessonKey] : null;
  const curSubStep = curLessonKey ? (subStepMap[curLessonKey] ?? 0) : 0;
  const hasMoreMicroSteps = Boolean(curLesson && curSubStep < curLesson.steps.length - 1);
  const curOptionsUnlocked = !hasMoreMicroSteps || Boolean(curPick);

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

  const handleStageTap = () => {
    if (!curLessonKey || !curLesson) return;
    if (tapTimerRef.current !== null) {
      window.clearTimeout(tapTimerRef.current);
      tapTimerRef.current = null;
    }
    tapTimerRef.current = window.setTimeout(() => {
      tapTimerRef.current = null;
      setSubStepMap((m) => {
        const cur = m[curLessonKey] ?? 0;
        if (cur < curLesson.steps.length - 1) {
          return { ...m, [curLessonKey]: cur + 1 };
        }
        return m;
      });
    }, 200);
  };

  const handleStageDoubleTap = () => {
    if (!curLessonKey || !curLesson) return;
    if (tapTimerRef.current !== null) {
      window.clearTimeout(tapTimerRef.current);
      tapTimerRef.current = null;
    }
    setSubStepMap((m) => {
      const cur = m[curLessonKey] ?? 0;
      return { ...m, [curLessonKey]: Math.max(0, cur - 1) };
    });
  };

  const handleReset = () => {
    setShowClue(false);
    setShowAnswer(false);
    if (currentSlide === 1) {
      setTrainDriven(false);
      setPicks({});
      setSubStepMap({ q2: 0, q3: 0, q5: 0 });
      setCompletedSlides([]);
    } else if (currentSlide === 2) {
      setTrainDriven(false);
    } else if (curQ) {
      setPicks((p) => {
        const next = { ...p };
        delete next[curQ.id];
        return next;
      });
      if (curLessonKey) {
        setSubStepMap((m) => ({ ...m, [curLessonKey]: 0 }));
      }
      setCompletedSlides((p) => p.filter((s) => s !== currentSlide));
    }
  };

  const handleAction = () => {
    if (curLessonKey && curLesson && curSubStep < curLesson.steps.length - 1) {
      setSubStepMap((m) => ({ ...m, [curLessonKey]: curSubStep + 1 }));
      return;
    }
    if (currentSlide < TOTAL_SLIDES) {
      markDone(currentSlide);
      selectSlide(currentSlide + 1);
    } else {
      markDone(7);
      markCompleted('page-7');
      nextTopic();
    }
  };

  const handlePrevious = () => {
    if (curLessonKey && curSubStep > 0) {
      setSubStepMap((m) => ({ ...m, [curLessonKey]: curSubStep - 1 }));
      return;
    }
    if (currentSlide > 1) selectSlide(currentSlide - 1);
  };

  const clueText = curQ
    ? pick(lang, curQ.why.en, curQ.why.hi, curQ.why.gu)
    : '556 km − 306 km = 250 km';

  const answerText = curQ ? curQ.correct : '556 km − 306 km = 250 km';

  const feedback =
    currentSlide === 1
      ? tr('Explore India’s longest train journey of 4,187 km!', 'भारत की 4,187 km लंबी रेल यात्रा देखें!', 'ભારતની 4,187 km લાંબી ટ્રેન મુસાફરી જુઓ!')
      : currentSlide === 2
        ? trainDriven
          ? '556 km − 306 km = 250 km!'
          : tr('Tap "Drive Train" to see how we subtract Far km − Near km.', 'बड़ी दूरी − छोटी दूरी देखने के लिए "ट्रेन चलाएँ" दबाएँ।', 'મોટું અંતર − નાનું અંતર જોવા "ટ્રેન ચલાવો" દબાવો.')
        : curOk && curQ
          ? pick(lang, curQ.why.en, curQ.why.hi, curQ.why.gu)
          : curPick
            ? tr('Check the highlighted station distances on the left and subtract carefully.', 'बाईं तालिका में हाइलाइट स्टेशन देखें और सही घटाव चुनें।', 'ડાબા કોષ્ટકમાં હાઇલાઇટ સ્ટેશન જોઈ સાચી બાદબાકી પસંદ કરો.')
            : curLessonKey && !curOptionsUnlocked
              ? tr('Tap anywhere or click Next Step below to reveal each borrow step.', 'हर उधार कदम देखने के लिए कहीं भी टैप करें या नीचे Next Step दबाएँ।', 'દરેક પગલું જોવા ગમે ત્યાં ટૅપ કરો અથવા નીચે Next Step દબાવો.')
              : tr('Use the station route on the left to pick the right distance.', 'दूरी निकालने के लिए बाईं ओर का स्टेशन मार्ग देखें।', 'અંતર શોધવા માટે ડાબી બાજુનો સ્ટેશન માર્ગ જુઓ.');

  const mascotMood =
    currentSlide === 1
      ? 'wave'
      : currentSlide === 2
        ? trainDriven
          ? 'dance'
          : 'happy'
        : curOk
          ? 'dance'
          : curPick
            ? 'thinking'
            : 'curious';

  const feedbackTone =
    (currentSlide === 2 && trainDriven) || (curQ && curOk)
      ? 'success'
      : curQ && curPick && !curOk
        ? 'error'
        : 'neutral';

  const actionLabel =
    currentSlide === 1
      ? tr('Start Activity', 'गतिविधि शुरू करें', 'પ્રવૃત્તિ શરૂ કરો')
      : hasMoreMicroSteps
        ? tr('Next Step', 'अगला कदम', 'આગળનું પગલું')
        : currentSlide < TOTAL_SLIDES
          ? tr('Next Slide', 'अगली स्लाइड', 'આગળની સ્લાઇડ')
          : tr('Next Page', 'अगला पृष्ठ', 'આગળનું પાનું');

  return (
    <LessonStage>
      <LessonTopBar
        sectionLabel="Let Us Do"
        partLabel="Vivek Express"
        subtitle={tr('Longest Train Journey · Book p. 60', 'सबसे लंबी रेल यात्रा · पृष्ठ 60', 'સૌથી લાંબી ટ્રેન મુસાફરી · પાનું 60')}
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
          imageAlt="The Vivek Express train from Dibrugarh to Kanniyakumari"
          headline={tr('The Vivek Express!', 'विवेक एक्सप्रेस!', 'વિવેક એક્સપ્રેસ!')}
          body={tr(
            'India’s longest train journey runs from Dibrugarh (Assam) to Kanniyakumari (Tamil Nadu) — 4,187 km! Find distances between stations along the route.',
            'भारत की सबसे लंबी रेल यात्रा डिब्रूगढ़ (असम) से कन्याकुमारी (तमिलनाडु) — 4,187 km तक चलती है! आइए स्टेशनों के बीच की दूरी निकालें।',
            'ભારતની સૌથી લાંબી ટ્રેન મુસાફરી દિબ્રુગઢથી કન્યાકુમારી — 4,187 km ચાલે છે! ચાલો સ્ટેશનો વચ્ચેનું અંતર શોધીએ.'
          )}
          highlightNote="Dibrugarh → Kanniyakumari: 4,187 km"
        />
      )}

      {currentSlide === 2 && (
        <>
          <QuestionHeader>
            {tr(
              'Rule: Distance between two stations = Far Station km − Near Station km',
              'नियम: दो स्टेशनों के बीच की दूरी = दूर का स्टेशन km − पास का स्टेशन km',
              'નિયમ: બે સ્ટેશન વચ્ચેનું અંતર = દૂરનું સ્ટેશન km − નજીકનું સ્ટેશન km'
            )}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-5 px-6" data-no-tap="true">
            <div className="w-full max-w-[1060px] flex flex-col gap-5">
              <VivekTrackScene trainDriven={trainDriven} />

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200/90 pt-4 px-2">
                <div className="text-2xl font-bold text-slate-900 tabular-nums">
                  {trainDriven ? (
                    <span className="text-emerald-700">556 km − 306 km = 250 km!</span>
                  ) : (
                    <span>
                      {tr('Tap "Drive Train" to find Dimapur → Guwahati', 'डिमापुर → गुवाहाटी देखने के लिए "ट्रेन चलाएँ" दबाएँ', 'દિમાપુર → ગુવાહાટી જોવા "ટ્રેન ચલાવો" દબાવો')}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const nextD = !trainDriven;
                    setTrainDriven(nextD);
                    if (nextD) markDone(2);
                  }}
                  className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-base cursor-pointer inline-flex items-center gap-2 transition-colors"
                >
                  <TrainFront size={18} />
                  <span>
                    {trainDriven
                      ? tr('Reset Train', 'वापस लाएँ', 'પાછી લાવો')
                      : tr('Drive Train', 'ट्रेन चलाएँ', 'ટ્રેન ચલાવો')}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {curQ && (
        <>
          <QuestionHeader>
            {pick(lang, curQ.prompt.en, curQ.prompt.hi, curQ.prompt.gu)}
          </QuestionHeader>
          <div
            className={`flex-1 min-h-0 flex items-center justify-center px-6 ${curLessonKey ? 'cursor-pointer' : ''}`}
            data-no-tap="true"
            onClick={handleStageTap}
            onDoubleClick={handleStageDoubleTap}
          >
            <div className="w-full max-w-[1120px] grid grid-cols-12 gap-10 items-center">
              {/* Left: Clean Open Vertical Railway Spine */}
              <div className="col-span-5" onClick={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()}>
                <VerticalRouteSpine highlightIds={curQ.highlightIds} />
              </div>

              {/* Right: Open Subtraction Chalkboard / Context Visual + Answer Options */}
              <div className="col-span-7 flex flex-col gap-4">
                {curQ.id === 'q1' && (
                  <div className="border-y border-slate-200/90 py-5 flex items-center justify-between gap-4 select-none">
                    <div>
                      <div className="text-xs font-semibold text-slate-500">Start (#1)</div>
                      <div className="text-xl font-bold text-slate-900">Dibrugarh</div>
                      <div className="text-sm font-semibold text-slate-500 tabular-nums">0 km</div>
                    </div>
                    <div className="flex-1 flex flex-col items-center gap-1.5 px-3">
                      <div className="w-full h-1.5 rounded-full bg-gradient-to-r from-blue-500 to-emerald-500 relative">
                        <ArrowRight size={16} className="text-emerald-600 absolute -right-1 -top-[5px]" />
                      </div>
                      <span className="text-xs font-semibold text-slate-500">65 stations across India</span>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-semibold text-amber-700">Finish (#65)</div>
                      <div className="text-xl font-bold text-slate-900">Kanniyakumari</div>
                      <div className="text-sm font-bold text-blue-700 tabular-nums">
                        {curOk ? '4,187 km' : '? km'}
                      </div>
                    </div>
                  </div>
                )}

                {curLessonKey && (
                  <TraditionalSubtractionBoard
                    lessonKey={curLessonKey}
                    stepIdx={curSubStep}
                    onChangeStep={(nextStep) =>
                      setSubStepMap((m) => ({ ...m, [curLessonKey]: nextStep }))
                    }
                    solved={curOk}
                    lang={lang}
                  />
                )}

                {curQ.id === 'q4' && (
                  <div className="grid grid-cols-2 gap-6 border-y border-slate-200/90 py-4 tabular-nums">
                    <div className="flex flex-col gap-1">
                      <div className="text-xs font-semibold text-indigo-700">
                        {tr('Pair A: Guwahati & Dimapur', 'जोड़ी A: गुवाहाटी और दीमापुर', 'જોડી A: ગુવાહાટી અને દીમાપુર')}
                      </div>
                      <div className="text-base font-semibold text-slate-600">556 km − 306 km</div>
                      <div className="text-2xl font-bold text-slate-900">
                        {curOk ? '250 km' : '= ? km'}
                      </div>
                    </div>
                    <div className="flex flex-col gap-1 border-l border-slate-200 pl-6">
                      <div className="text-xs font-semibold text-emerald-700">
                        {tr('Pair B: Bhubaneswar & Jalpaiguri', 'जोड़ी B: भुवनेश्वर और जलपाईगुड़ी', 'જોડી B: ભુવનેશ્વર અને જલપાઈગુડી')}
                      </div>
                      <div className="text-base font-semibold text-slate-600">2,007 km − 983 km</div>
                      <div className="text-2xl font-bold text-slate-900">
                        {curOk ? '1,024 km' : '= ? km'}
                      </div>
                    </div>
                  </div>
                )}

                {/* Answer Options (Shown only once micro-steps finish on Q2/Q3/Q5) */}
                {curOptionsUnlocked && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    onClick={(e) => e.stopPropagation()}
                    onDoubleClick={(e) => e.stopPropagation()}
                    className={`grid gap-3 pt-1 ${
                      curQ.options.length === 2 ? 'grid-cols-1' : 'grid-cols-2'
                    }`}
                  >
                    {curQ.options.map((opt) => {
                      const picked = curPick === opt;
                      const isCorrect = opt === curQ.correct;
                      let btnStyle =
                        'bg-white border-slate-200 text-slate-900 hover:border-blue-400 hover:bg-blue-50/50';
                      if (picked && isCorrect) btnStyle = 'bg-emerald-500 border-emerald-600 text-white';
                      else if (picked && !isCorrect) btnStyle = 'bg-rose-500 border-rose-600 text-white';

                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setPicks((p) => ({ ...p, [curQ.id]: opt }));
                            if (opt === curQ.correct) {
                              markDone(currentSlide);
                              if (currentSlide === TOTAL_SLIDES) markCompleted('page-7');
                            }
                          }}
                          className={`w-full py-3.5 px-5 rounded-2xl border-2 font-bold text-lg sm:text-xl tabular-nums text-left cursor-pointer transition-colors flex items-center justify-between gap-2 ${btnStyle}`}
                        >
                          <span>{opt}</span>
                          {picked && isCorrect && <Check size={20} className="shrink-0" />}
                          {picked && !isCorrect && <X size={20} className="shrink-0" />}
                        </button>
                      );
                    })}
                  </motion.div>
                )}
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
