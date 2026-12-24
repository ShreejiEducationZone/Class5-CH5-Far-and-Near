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

interface UnitQuestion {
  id: string;
  label: LText;
  value: number;
  correct: 'm' | 'cm';
  why: LText;
}

const FIND_ITEMS: UnitQuestion[] = [
  {
    id: 'gate',
    label: { en: 'Height of India Gate', hi: 'इंडिया गेट की ऊँचाई', gu: 'ઇન્ડિયા ગેટની ઊંચાઈ' },
    value: 42,
    correct: 'm',
    why: {
      en: 'India Gate is a giant monument — 42 m (metres)!',
      hi: 'इंडिया गेट बहुत विशाल इमारत है — इसलिए 42 m (मीटर)!',
      gu: 'ઇન્ડિયા ગેટ ખૂબ ઊંચું સ્મારક છે — એટલે 42 m (મીટર)!',
    },
  },
  {
    id: 'hanky',
    label: { en: 'Length of a handkerchief', hi: 'रुमाल की लंबाई', gu: 'રૂમાલની લંબાઈ' },
    value: 40,
    correct: 'cm',
    why: {
      en: 'A handkerchief fits in your pocket — 40 cm!',
      hi: 'रुमाल जेब में आ जाता है — इसलिए 40 cm!',
      gu: 'રૂમાલ ખિસ્સામાં આવી જાય છે — એટલે 40 cm!',
    },
  },
  {
    id: 'well',
    label: { en: 'Depth of a well', hi: 'कुएँ की गहराई', gu: 'કૂવાની ઊંડાઈ' },
    value: 50,
    correct: 'm',
    why: {
      en: 'Water in a deep well is far below the ground — 50 m!',
      hi: 'कुआँ ज़मीन में बहुत गहरा होता है — इसलिए 50 m!',
      gu: 'કૂવો જમીનમાં ખૂબ ઊંડો હોય છે — એટલે 50 m!',
    },
  },
  {
    id: 'phone',
    label: { en: 'Length of a mobile phone', hi: 'मोबाइल फ़ोन की लंबाई', gu: 'મોબાઇલ ફોનની લંબાઈ' },
    value: 13,
    correct: 'cm',
    why: {
      en: 'A mobile phone fits right in your palm — 13 cm!',
      hi: 'मोबाइल फ़ोन हथेली में आ जाता है — इसलिए 13 cm!',
      gu: 'મોબાઇલ ફોન હાથમાં સમાઈ જાય છે — એટલે 13 cm!',
    },
  },
  {
    id: 'trunk',
    label: { en: 'Length of an elephant’s trunk', hi: 'हाथी की सूँड की लंबाई', gu: 'હાથીની સૂંઢની લંબાઈ' },
    value: 2,
    correct: 'm',
    why: {
      en: 'An elephant’s trunk is about 2 m (200 cm) long!',
      hi: 'हाथी की सूँड लगभग 2 m (200 cm) लंबी होती है!',
      gu: 'હાથીની સૂંઢ આશરે 2 m (200 cm) લાંબી હોય છે!',
    },
  },
  {
    id: 'buttons',
    label: { en: 'Distance between two buttons on a shirt', hi: 'शर्ट के दो बटनों के बीच की दूरी', gu: 'શર્ટના બે બટન વચ્ચેનું અંતર' },
    value: 5,
    correct: 'cm',
    why: {
      en: 'Two shirt buttons sit just a few fingers apart — 5 cm!',
      hi: 'शर्ट के दो बटन बस कुछ उँगलियों की दूरी पर होते हैं — 5 cm!',
      gu: 'શર્ટના બે બટન થોડી જ આંગળી જેટલા દૂર હોય છે — 5 cm!',
    },
  },
];

const Detailed2DObject: React.FC<{ id: string }> = ({ id }) => {
  if (id === 'gate') {
    return (
      <svg viewBox="0 0 360 320" className="w-full h-full max-h-[360px] overflow-visible">
        <defs>
          <linearGradient id="gateStone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
        </defs>
        <motion.g animate={{ x: [-8, 12, -8] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}>
          <circle cx="58" cy="48" r="16" fill="#FFFFFF" opacity="0.95" />
          <circle cx="78" cy="42" r="22" fill="#FFFFFF" opacity="0.95" />
          <circle cx="98" cy="49" r="15" fill="#FFFFFF" opacity="0.95" />
        </motion.g>
        <motion.g animate={{ x: [10, -10, 10] }} transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}>
          <circle cx="252" cy="58" r="14" fill="#FFFFFF" opacity="0.9" />
          <circle cx="270" cy="52" r="19" fill="#FFFFFF" opacity="0.9" />
          <circle cx="288" cy="58" r="13" fill="#FFFFFF" opacity="0.9" />
        </motion.g>
        <ellipse cx="170" cy="284" rx="145" ry="18" fill="#86EFAC" />
        <rect x="64" y="274" width="212" height="14" rx="7" fill="#94A3B8" />
        <rect x="108" y="34" width="124" height="12" rx="4" fill="#B45309" />
        <rect x="98" y="46" width="144" height="16" rx="4" fill="#92400E" />
        <rect x="88" y="62" width="164" height="20" rx="4" fill="#B45309" />
        <rect x="100" y="82" width="140" height="194" fill="url(#gateStone)" />
        <rect x="110" y="98" width="20" height="40" rx="3" fill="#B45309" opacity="0.45" />
        <rect x="210" y="98" width="20" height="40" rx="3" fill="#B45309" opacity="0.45" />
        <path d="M 138 276 L 138 158 Q 170 116 202 158 L 202 276 Z" fill="#E0F2FE" stroke="#92400E" strokeWidth="4" />
        <rect x="158" y="258" width="24" height="18" rx="3" fill="#78350F" />
        <motion.path
          animate={{ scaleY: [1, 1.25, 0.9, 1.15, 1], scaleX: [1, 0.9, 1.1, 1] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '170px 258px' }}
          d="M 170 238 Q 179 250 170 258 Q 161 250 170 238 Z"
          fill="#EF4444"
        />
        <line x1="286" y1="36" x2="286" y2="274" stroke="#0F172A" strokeWidth="3.5" strokeDasharray="7 5" />
        <polygon points="286,28 279,42 293,42" fill="#0F172A" />
        <polygon points="286,282 279,268 293,268" fill="#0F172A" />
      </svg>
    );
  }

  if (id === 'hanky') {
    return (
      <svg viewBox="0 0 360 320" className="w-full h-full max-h-[360px] overflow-visible">
        <motion.g
          animate={{ y: [-6, 6, -6], rotate: [-1.5, 1.5, -1.5] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '180px 145px' }}
        >
          <rect x="82" y="54" width="204" height="190" rx="22" fill="#F43F5E" opacity="0.14" />
          <rect x="72" y="42" width="204" height="190" rx="18" fill="#FBCFE8" stroke="#DB2777" strokeWidth="5" />
          <rect x="88" y="58" width="172" height="158" rx="10" fill="none" stroke="#BE185D" strokeWidth="3" strokeDasharray="8 6" />
          {[131, 174, 217].map((x) => (
            <line key={x} x1={x} y1="58" x2={x} y2="216" stroke="#F472B6" strokeWidth="2.5" opacity="0.6" />
          ))}
          {[98, 137, 176].map((y) => (
            <line key={y} x1="88" y1={y} x2="260" y2={y} stroke="#F472B6" strokeWidth="2.5" opacity="0.6" />
          ))}
          <circle cx="226" cy="180" r="16" fill="#EC4899" opacity="0.8" />
          <circle cx="226" cy="180" r="6" fill="#FDE047" />
        </motion.g>
        <line x1="72" y1="266" x2="276" y2="266" stroke="#0F172A" strokeWidth="3.5" />
        <polygon points="64,266 78,259 78,273" fill="#0F172A" />
        <polygon points="284,266 270,259 270,273" fill="#0F172A" />
      </svg>
    );
  }

  if (id === 'well') {
    return (
      <svg viewBox="0 0 360 320" className="w-full h-full max-h-[360px] overflow-visible">
        <ellipse cx="170" cy="102" rx="145" ry="22" fill="#A8A29E" opacity="0.4" />
        <rect x="102" y="92" width="136" height="196" fill="#1E293B" rx="8" />
        {[118, 144, 170, 196, 222].map((y) => (
          <line key={y} x1="102" y1={y} x2="238" y2={y} stroke="#334155" strokeWidth="2.5" />
        ))}
        <rect x="102" y="242" width="136" height="46" fill="#0EA5E9" rx="4" />
        <motion.path
          animate={{ d: ['M 102 242 Q 136 232 170 242 T 238 242 L 238 254 L 102 254 Z', 'M 102 242 Q 136 250 170 242 T 238 242 L 238 254 L 102 254 Z', 'M 102 242 Q 136 232 170 242 T 238 242 L 238 254 L 102 254 Z'] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          fill="#38BDF8"
        />
        <rect x="86" y="72" width="168" height="26" rx="8" fill="#94A3B8" stroke="#475569" strokeWidth="3.5" />
        <rect x="108" y="24" width="10" height="50" fill="#78350F" />
        <rect x="222" y="24" width="10" height="50" fill="#78350F" />
        <rect x="102" y="20" width="136" height="10" rx="4" fill="#92400E" />
        <circle cx="170" cy="36" r="12" fill="#64748B" stroke="#334155" strokeWidth="3" />
        <motion.g animate={{ y: [-6, 8, -6] }} transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}>
          <line x1="170" y1="36" x2="170" y2="210" stroke="#F59E0B" strokeWidth="4" />
          <path d="M 152 210 L 188 210 L 183 232 L 157 232 Z" fill="#EA580C" stroke="#9A3412" strokeWidth="2.5" />
        </motion.g>
        <line x1="274" y1="74" x2="274" y2="284" stroke="#0F172A" strokeWidth="3.5" strokeDasharray="7 5" />
        <polygon points="274,66 267,80 281,80" fill="#0F172A" />
        <polygon points="274,292 267,278 281,278" fill="#0F172A" />
      </svg>
    );
  }

  if (id === 'phone') {
    return (
      <svg viewBox="0 0 360 320" className="w-full h-full max-h-[360px] overflow-visible">
        <motion.g animate={{ y: [-7, 7, -7] }} transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}>
          <ellipse cx="170" cy="286" rx="64" ry="12" fill="#0F172A" opacity="0.12" />
          <rect x="110" y="28" width="120" height="236" rx="24" fill="#0F172A" stroke="#334155" strokeWidth="5" />
          <rect x="121" y="50" width="98" height="186" rx="12" fill="#38BDF8" />
          <rect x="133" y="68" width="22" height="22" rx="6" fill="#F43F5E" />
          <rect x="159" y="68" width="22" height="22" rx="6" fill="#10B981" />
          <rect x="185" y="68" width="22" height="22" rx="6" fill="#F59E0B" />
          <rect x="133" y="102" width="22" height="22" rx="6" fill="#8B5CF6" />
          <rect x="159" y="102" width="22" height="22" rx="6" fill="#FFFFFF" />
          <rect x="185" y="102" width="22" height="22" rx="6" fill="#EC4899" />
          <rect x="153" y="37" width="34" height="5" rx="2.5" fill="#64748B" />
          <circle cx="170" cy="249" r="7" fill="#475569" />
        </motion.g>
        <line x1="264" y1="32" x2="264" y2="262" stroke="#0F172A" strokeWidth="3.5" />
        <polygon points="264,24 257,38 271,38" fill="#0F172A" />
        <polygon points="264,270 257,256 271,256" fill="#0F172A" />
      </svg>
    );
  }

  if (id === 'trunk') {
    return (
      <svg viewBox="0 0 360 320" className="w-full h-full max-h-[360px] overflow-visible">
        <ellipse cx="155" cy="264" rx="120" ry="18" fill="#86EFAC" />
        <ellipse cx="136" cy="166" rx="82" ry="62" fill="#94A3B8" />
        <motion.path
          animate={{ rotate: [-6, 8, -6] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '56px 156px' }}
          d="M 56 156 Q 34 176 42 202"
          fill="none"
          stroke="#64748B"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <rect x="78" y="204" width="28" height="56" rx="10" fill="#64748B" />
        <rect x="124" y="206" width="28" height="54" rx="10" fill="#94A3B8" />
        <rect x="166" y="204" width="28" height="56" rx="10" fill="#64748B" />
        <circle cx="212" cy="124" r="44" fill="#94A3B8" />
        <ellipse cx="186" cy="126" rx="24" ry="34" fill="#CBD5E1" stroke="#64748B" strokeWidth="2.5" />
        <circle cx="228" cy="112" r="5.5" fill="#0F172A" />
        <path d="M 238 140 Q 264 148 270 130" fill="none" stroke="#FEF9C3" strokeWidth="8" strokeLinecap="round" />
        <motion.path
          animate={{
            d: [
              'M 248 132 Q 288 168 272 228 Q 264 246 250 238',
              'M 248 132 Q 298 160 286 220 Q 278 238 264 232',
              'M 248 132 Q 288 168 272 228 Q 264 246 250 238',
            ],
          }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          fill="none"
          stroke="#64748B"
          strokeWidth="22"
          strokeLinecap="round"
        />
        <line x1="312" y1="132" x2="312" y2="236" stroke="#0F172A" strokeWidth="3.5" strokeDasharray="7 5" />
        <polygon points="312,124 305,138 319,138" fill="#0F172A" />
        <polygon points="312,244 305,230 319,230" fill="#0F172A" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 360 320" className="w-full h-full max-h-[360px] overflow-visible">
      <motion.g animate={{ y: [-5, 5, -5] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}>
        <path d="M 70 34 L 134 26 L 180 50 L 226 26 L 290 34 L 310 116 L 268 128 L 268 282 L 92 282 L 92 128 L 50 116 Z" fill="#DBEAFE" stroke="#3B82F6" strokeWidth="5" />
        <path d="M 134 26 L 172 74 L 180 50 L 188 74 L 226 26" fill="#FFFFFF" stroke="#3B82F6" strokeWidth="3.5" />
        <line x1="180" y1="50" x2="180" y2="282" stroke="#93C5FD" strokeWidth="5" />
        {[100, 176, 252].map((y) => (
          <g key={y}>
            <circle cx="180" cy={y} r="15" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="3" />
            <circle cx="175" cy={y - 4} r="2.5" fill="#FFFFFF" />
            <circle cx="185" cy={y - 4} r="2.5" fill="#FFFFFF" />
            <circle cx="175" cy={y + 4} r="2.5" fill="#FFFFFF" />
            <circle cx="185" cy={y + 4} r="2.5" fill="#FFFFFF" />
          </g>
        ))}
      </motion.g>
      <line x1="224" y1="100" x2="224" y2="176" stroke="#0F172A" strokeWidth="3.5" />
      <polygon points="224,92 217,106 231,106" fill="#0F172A" />
      <polygon points="224,184 217,170 231,170" fill="#0F172A" />
    </svg>
  );
};

// Slide 1: Intro, Slides 2..7: 6 objects from NCERT Let Us Find (Book p. 56)
const TOTAL_SLIDES = 7;

export const Page1: React.FC = () => {
  const { nextTopic, markCompleted } = useAppContext();
  const { tr, lang } = useI18n();

  const [currentSlide, setCurrentSlide] = useState(1);
  const [completedSlides, setCompletedSlides] = useState<number[]>([]);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [unitPicks, setUnitPicks] = useState<Record<string, 'm' | 'cm' | null>>({});

  const curItem = currentSlide >= 2 ? FIND_ITEMS[currentSlide - 2] : null;
  const picked = curItem ? unitPicks[curItem.id] : null;
  const isRight = curItem ? picked === curItem.correct : false;

  const markSlideDone = (slideNum: number) => {
    setCompletedSlides((prev) => (prev.includes(slideNum) ? prev : [...prev, slideNum]));
  };

  const selectSlide = (slideNum: number) => {
    setCurrentSlide(slideNum);
    setShowClue(false);
    setShowAnswer(false);
  };

  const handleReset = () => {
    setShowClue(false);
    setShowAnswer(false);
    if (currentSlide === 1) {
      setUnitPicks({});
      setCompletedSlides([]);
    } else if (curItem) {
      setUnitPicks((prev) => ({ ...prev, [curItem.id]: null }));
      setCompletedSlides((prev) => prev.filter((s) => s !== currentSlide));
    }
  };

  const handlePickUnit = (unit: 'm' | 'cm') => {
    if (!curItem) return;
    setUnitPicks((prev) => ({ ...prev, [curItem.id]: unit }));
    if (unit === curItem.correct) {
      markSlideDone(currentSlide);
      if (currentSlide === TOTAL_SLIDES) {
        markCompleted('page-1');
      }
    }
  };

  const handleAction = () => {
    if (currentSlide === 1) {
      markSlideDone(1);
      selectSlide(2);
      return;
    }
    if (currentSlide < TOTAL_SLIDES) {
      selectSlide(currentSlide + 1);
    } else {
      markCompleted('page-1');
      nextTopic();
    }
  };

  const handlePrevious = () => {
    if (currentSlide > 1) {
      selectSlide(currentSlide - 1);
    }
  };

  const clueText = curItem ? pick(lang, curItem.why.en, curItem.why.hi, curItem.why.gu) : '';
  const answerText = curItem ? `${curItem.value} ${curItem.correct}` : '';

  const feedback =
    currentSlide === 1
      ? tr('Ready to pick metres (m) or centimetres (cm)?', 'मीटर (m) या सेंटीमीटर (cm) चुनने के लिए तैयार हैं?', 'મીટર (m) કે સેન્ટિમીટર (cm) પસંદ કરવા તૈયાર છો?')
      : isRight && curItem
        ? pick(lang, curItem.why.en, curItem.why.hi, curItem.why.gu)
        : picked
          ? tr('Look at the object size and try the other unit.', 'वस्तु का आकार देखकर दूसरी इकाई चुनें।', 'વસ્તુનું કદ જોઈને બીજો એકમ પસંદ કરો.')
          : tr('Tap the right unit: cm or m.', 'सही इकाई चुनें: cm या m।', 'સાચો એકમ પસંદ કરો: cm કે m.');

  const mascotMood =
    currentSlide === 1
      ? 'wave'
      : isRight
        ? 'dance'
        : picked
          ? 'thinking'
          : 'curious';

  const feedbackTone =
    currentSlide === 1 ? 'neutral' : isRight ? 'success' : picked ? 'error' : 'neutral';

  const actionLabel =
    currentSlide === 1
      ? tr('Start Activity', 'गतिविधि शुरू करें', 'પ્રવૃત્તિ શરૂ કરો')
      : currentSlide < TOTAL_SLIDES
        ? tr('Next Slide', 'अगली स्लाइड', 'આગળની સ્લાઇડ')
        : tr('Next Page', 'अगला पृष्ठ', 'આગળનું પાનું');

  return (
    <LessonStage>
      <LessonTopBar
        sectionLabel="Chapter 5"
        partLabel="Let Us Find"
        subtitle={tr('Metre (m) or cm · Book p. 57', 'मीटर (m) या cm · पृष्ठ 57', 'મીટર (m) કે cm · પાનું 57')}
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
          imageAlt="Shikha and Sonu measuring handloom saris with a metre stick"
          headline={tr('Far and Near', 'पास और दूर', 'દૂર અને નજીક')}
          body={tr(
            'We know standard units of length — centimetres (cm) and metres (m). Look at each object and decide which unit measures it best!',
            'हम लंबाई की मानक इकाइयाँ — सेंटीमीटर (cm) और मीटर (m) जानते हैं। हर वस्तु को देखें और सही इकाई चुनें!',
            'આપણે લંબાઈના પ્રમાણિત એકમો — સેન્ટિમીટર (cm) અને મીટર (m) જાણીએ છીએ. દરેક વસ્તુ માટે સાચો એકમ પસંદ કરો!'
          )}
          highlightNote={tr('1 metre (m) = 100 centimetres (cm)', '1 मीटर (m) = 100 सेंटीमीटर (cm)', '1 મીટર (m) = 100 સેન્ટિમીટર (cm)')}
        />
      )}

      {curItem && (
        <>
          <QuestionHeader>
            {tr(
              `Let Us Find (${currentSlide - 1}/6): Write m or cm for — ${curItem.label.en}`,
              `आइए पता लगाएँ (${currentSlide - 1}/6): m या cm चुनें — ${curItem.label.hi}`,
              `ચાલો શોધીએ (${currentSlide - 1}/6): m કે cm પસંદ કરો — ${curItem.label.gu}`
            )}
          </QuestionHeader>

          <div className="flex-1 min-h-0 flex items-center justify-center px-4">
            <div className="w-full max-w-5xl grid grid-cols-12 gap-8 items-center">
              <div className="col-span-6 h-[360px] flex items-center justify-center">
                <Detailed2DObject id={curItem.id} />
              </div>

              <div className="col-span-6 flex flex-col gap-5" data-no-tap="true">
                <div className="rounded-3xl bg-white/85 border border-white/95 p-6 shadow-xs space-y-5">
                  <div className="text-2xl font-bold text-slate-900">
                    {pick(lang, curItem.label.en, curItem.label.hi, curItem.label.gu)}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {(['cm', 'm'] as const).map((unit) => {
                      const isThisPicked = picked === unit;
                      const isCorrectOption = unit === curItem.correct;

                      let btnStyle =
                        'bg-white border-slate-200 text-slate-900 hover:border-blue-400 hover:bg-blue-50/50';
                      if (isThisPicked && isCorrectOption) {
                        btnStyle = 'bg-emerald-500 border-emerald-600 text-white';
                      } else if (isThisPicked && !isCorrectOption) {
                        btnStyle = 'bg-rose-500 border-rose-600 text-white';
                      }

                      return (
                        <button
                          key={unit}
                          type="button"
                          onClick={() => handlePickUnit(unit)}
                          className={`py-6 px-5 rounded-2xl border-2 font-bold text-3xl tabular-nums cursor-pointer transition-colors flex items-center justify-center gap-3 ${btnStyle}`}
                        >
                          <span>
                            {curItem.value} {unit}
                          </span>
                          {isThisPicked && isCorrectOption && <Check size={26} />}
                          {isThisPicked && !isCorrectOption && <X size={26} />}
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
