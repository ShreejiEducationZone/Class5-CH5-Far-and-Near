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
} from '../ui/LessonStage';

// Slide 1: Intro
// Slide 2: The Electrician's 63 m Cable Setup (Spool & Room Wiring Visual)
// Slide 3: Method 1: Convert to cm (6,300 - 1,675 = 4,625 cm) with Open Traditional Borrow Micro-Steps
// Slide 4: Method 2: Borrow 1 m = 100 cm (62 m 100 cm - 16 m 75 cm = 46 m 25 cm)
const TOTAL_SLIDES = 4;

const CM_OPTIONS = ['4,625 cm', '4,725 cm', '5,325 cm', '4,675 cm'];
const MCM_OPTIONS = ['46 m 25 cm', '47 m 25 cm', '46 m 75 cm', '45 m 25 cm'];

/* -------------------------------------------------------------------------- */
/*  Slide 3: Traditional Column Subtraction Micro-Steps for 6,300 - 1,675     */
/* -------------------------------------------------------------------------- */
type ColKey = 'Th' | 'H' | 'T' | 'O';
const COLS: ColKey[] = ['Th', 'H', 'T', 'O'];

interface BorrowNote {
  carry?: string;
  carryCrossed?: boolean;
  carry2?: string;
  baseCrossed?: boolean;
}

interface CmMicroStep {
  activeCol: ColKey;
  borrows: Partial<Record<ColKey, BorrowNote>>;
  answers: Partial<Record<ColKey, string>>;
  explanation: LText;
  optionsReady: boolean;
}

const CM_SUB_STEPS: CmMicroStep[] = [
  {
    activeCol: 'O',
    borrows: {},
    answers: {},
    optionsReady: false,
    explanation: {
      en: 'Step 1 (Ones): Cannot do 0 − 5, and Tens is also 0. First borrow 1 Hundred from 3.',
      hi: 'कदम 1 (इकाई): 0 में से 5 नहीं घटता और दहाई भी 0 है। पहले सैकड़ा (3) से 1 उधार लें।',
      gu: 'પગલું 1 (એકમ): 0 માંથી 5 ન ઘટે અને દશક પણ 0 છે. પહેલા સો (3) માંથી 1 દસકો લો.',
    },
  },
  {
    activeCol: 'H',
    borrows: {
      H: { baseCrossed: true, carry: '2' },
      T: { carry: '10' },
    },
    answers: {},
    optionsReady: false,
    explanation: {
      en: 'Step 2 (Borrow H → T): 3 Hundreds becomes 2. Tens 0 becomes 10.',
      hi: 'कदम 2 (सैकड़ा → दहाई): 3 सैकड़ा घटकर 2 हुआ। दहाई 0 अब 10 बन गया।',
      gu: 'પગલું 2 (સો → દશક): 3 સો ઘટીને 2 થયા. દશકનો 0 હવે 10 બની ગયો.',
    },
  },
  {
    activeCol: 'O',
    borrows: {
      H: { baseCrossed: true, carry: '2' },
      T: { carry: '10', carryCrossed: true, carry2: '9' },
      O: { carry: '10' },
    },
    answers: { O: '5' },
    optionsReady: false,
    explanation: {
      en: 'Step 3 (Borrow T → O & Solve Ones): 10 Tens gives 1 to Ones (T → 9, O → 10). Now 10 − 5 = 5!',
      hi: 'कदम 3 (दहाई → इकाई): 10 ने 1 इकाई को दिया (दहाई 9, इकाई 10)। अब 10 − 5 = 5!',
      gu: 'પગલું 3 (દશક → એકમ): 10 માંથી 1 એકમને આપ્યો (દશક 9, એકમ 10). હવે 10 − 5 = 5!',
    },
  },
  {
    activeCol: 'T',
    borrows: {
      H: { baseCrossed: true, carry: '2' },
      T: { carry: '10', carryCrossed: true, carry2: '9' },
      O: { carry: '10' },
    },
    answers: { T: '2', O: '5' },
    optionsReady: false,
    explanation: {
      en: 'Step 4 (Tens): Subtract Tens column: 9 − 7 = 2.',
      hi: 'कदम 4 (दहाई): अब दहाई घटाएँ: 9 − 7 = 2.',
      gu: 'પગલું 4 (દશક): હવે દશકની બાદબાકી: 9 − 7 = 2.',
    },
  },
  {
    activeCol: 'H',
    borrows: {
      Th: { baseCrossed: true, carry: '5' },
      H: { baseCrossed: true, carry: '2', carryCrossed: true, carry2: '12' },
      T: { carry: '10', carryCrossed: true, carry2: '9' },
      O: { carry: '10' },
    },
    answers: { H: '6', T: '2', O: '5' },
    optionsReady: false,
    explanation: {
      en: 'Step 5 (Borrow Th → H): Cannot do 2 − 6. Borrow 1 Thousand from 6 (6 → 5, 2 → 12). Now 12 − 6 = 6!',
      hi: 'कदम 5 (हज़ार → सैकड़ा): 2 में से 6 नहीं घटता। 6 से 1 उधार लें (6 → 5, 2 → 12)। अब 12 − 6 = 6!',
      gu: 'પગલું 5 (હજાર → સો): 2 માંથી 6 ન ઘટે. 6 માંથી 1 દસકો લો (6 → 5, 2 → 12). હવે 12 − 6 = 6!',
    },
  },
  {
    activeCol: 'Th',
    borrows: {
      Th: { baseCrossed: true, carry: '5' },
      H: { baseCrossed: true, carry: '2', carryCrossed: true, carry2: '12' },
      T: { carry: '10', carryCrossed: true, carry2: '9' },
      O: { carry: '10' },
    },
    answers: { Th: '?', H: '6', T: '2', O: '5' },
    optionsReady: true,
    explanation: {
      en: 'Final Step (Thousands): Only 5 − 1 is left! Pick the remaining cm from the options.',
      hi: 'आखिरी कदम (हज़ार): बस 5 − 1 बाकी है! सही बचा हुआ cm चुनें।',
      gu: 'છેલ્લું પગલું (હજાર): ફક્ત 5 − 1 બાકી છે! બાકી રહેલો cm વિકલ્પમાંથી પસંદ કરો.',
    },
  },
];

/** Slide 2: Architectural Cable Spool & Room Wiring Diagram */
const CableSpoolScene: React.FC<{ lang: 'en' | 'hi' | 'gu' }> = ({ lang }) => {
  const tr = (en: string, hi: string, gu: string) =>
    lang === 'hi' ? hi : lang === 'gu' ? gu : en;

  return (
    <svg viewBox="0 0 920 230" className="w-full max-w-[1040px] h-auto select-none">
      <defs>
        <linearGradient id="cableCopper" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="50%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
        <linearGradient id="usedCable" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FB7185" />
          <stop offset="100%" stopColor="#E11D48" />
        </linearGradient>
        <linearGradient id="leftCable" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>

      {/* Total Cable Span Bracket Across Top */}
      <path d="M 155 44 L 155 34 L 870 34 L 870 44" fill="none" stroke="#475569" strokeWidth="2" />
      <text x="512" y="24" textAnchor="middle" fontSize="18" fontWeight="800" fill="#0F172A" style={{ fontVariantNumeric: 'tabular-nums' }}>
        {tr('Total Cable = 63 m (63 m 00 cm)', 'कुल तार = 63 m (63 m 00 cm)', 'કુલ કેબલ = 63 m (63 m 00 cm)')}
      </text>

      {/* Wooden Wire Spool Drum on Left */}
      <g transform="translate(88, 128)">
        <ellipse cx="0" cy="0" rx="52" ry="64" fill="#B45309" stroke="#78350F" strokeWidth="3" />
        <ellipse cx="14" cy="0" rx="34" ry="48" fill="url(#cableCopper)" stroke="#78350F" strokeWidth="2" />
        {[-28, -14, 0, 14, 28].map((dy) => (
          <line key={dy} x1="-10" y1={dy} x2="36" y2={dy} stroke="#FEF3C7" strokeWidth="1.5" opacity="0.55" />
        ))}
        <ellipse cx="26" cy="0" rx="46" ry="62" fill="#D97706" stroke="#78350F" strokeWidth="3" />
        <circle cx="26" cy="0" r="14" fill="#451A03" />
        <circle cx="26" cy="0" r="6" fill="#CBD5E1" />
      </g>

      {/* Unspooled Cable Split into Used (Room 1: ~27%) and Remaining (~73%) */}
      <rect x="155" y="112" width="194" height="32" rx="8" fill="url(#usedCable)" stroke="#9F1239" strokeWidth="2" />
      <rect x="355" y="112" width="515" height="32" rx="8" fill="url(#leftCable)" stroke="#065F46" strokeWidth="2" />

      {/* Room 1 Junction Marker & Electrical Plug */}
      <line x1="352" y1="92" x2="352" y2="164" stroke="#0F172A" strokeWidth="2.5" strokeDasharray="4 3" />
      <circle cx="352" cy="128" r="8" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" />

      {/* End Brass Plug */}
      <rect x="870" y="118" width="14" height="20" rx="3" fill="#64748B" />
      <line x1="884" y1="123" x2="896" y2="123" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
      <line x1="884" y1="133" x2="896" y2="133" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />

      {/* Clear Unboxed Labels Below Each Segment */}
      <text x="252" y="172" textAnchor="middle" fontSize="15" fontWeight="800" fill="#BE123C" style={{ fontVariantNumeric: 'tabular-nums' }}>
        {tr('Used in Room 1: 16 m 75 cm', 'कमरे 1 में लगा: 16 m 75 cm', 'રૂમ 1 માં વપરાયો: 16 m 75 cm')}
      </text>
      <text x="612" y="172" textAnchor="middle" fontSize="16" fontWeight="800" fill="#047857" style={{ fontVariantNumeric: 'tabular-nums' }}>
        {tr('Remaining Cable: ? m ? cm', 'बचा हुआ तार: ? m ? cm', 'બાકી રહેલો કેબલ: ? m ? cm')}
      </text>

      {/* Notice Footer */}
      <text x="512" y="212" textAnchor="middle" fontSize="14.5" fontWeight="700" fill="#475569">
        {tr(
          '63 m has 00 cm! Convert everything to cm OR borrow 1 m = 100 cm.',
          '63 m में 00 cm है! सबको cm में बदलें या 1 m = 100 cm उधार लें।',
          '63 m માં 00 cm છે! બધું cm માં ફેરવો અથવા 1 m = 100 cm દસકો લો.'
        )}
      </text>
    </svg>
  );
};

export const Page11: React.FC = () => {
  const { nextTopic, markCompleted } = useAppContext();
  const { tr, lang } = useI18n();

  const [currentSlide, setCurrentSlide] = useState(1);
  const [completedSlides, setCompletedSlides] = useState<number[]>([]);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const [cmSubStep, setCmSubStep] = useState(0);
  const [borrowShown, setBorrowShown] = useState(false);
  const [cmPick, setCmPick] = useState<string | null>(null);
  const [mCmPick, setMCmPick] = useState<string | null>(null);

  const tapTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (tapTimerRef.current !== null) window.clearTimeout(tapTimerRef.current);
    };
  }, [currentSlide]);

  const cmOk = cmPick === '4,625 cm';
  const mCmOk = mCmPick === '46 m 25 cm';

  const hasMoreCmSteps = currentSlide === 3 && cmSubStep < CM_SUB_STEPS.length - 1;
  const cmOptionsUnlocked = !hasMoreCmSteps || Boolean(cmPick);
  const curCmStep = CM_SUB_STEPS[Math.min(cmSubStep, CM_SUB_STEPS.length - 1)];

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

  const handleCmStageTap = () => {
    if (currentSlide !== 3) return;
    if (tapTimerRef.current !== null) {
      window.clearTimeout(tapTimerRef.current);
      tapTimerRef.current = null;
    }
    tapTimerRef.current = window.setTimeout(() => {
      tapTimerRef.current = null;
      setCmSubStep((s) => (s < CM_SUB_STEPS.length - 1 ? s + 1 : s));
    }, 200);
  };

  const handleCmStageDoubleTap = () => {
    if (currentSlide !== 3) return;
    if (tapTimerRef.current !== null) {
      window.clearTimeout(tapTimerRef.current);
      tapTimerRef.current = null;
    }
    setCmSubStep((s) => Math.max(0, s - 1));
  };

  const handleReset = () => {
    setShowClue(false);
    setShowAnswer(false);
    if (currentSlide === 1) {
      setCmSubStep(0);
      setBorrowShown(false);
      setCmPick(null);
      setMCmPick(null);
      setCompletedSlides([]);
    } else if (currentSlide === 3) {
      setCmSubStep(0);
      setCmPick(null);
      setCompletedSlides((p) => p.filter((s) => s !== 3));
    } else if (currentSlide === 4) {
      setBorrowShown(false);
      setMCmPick(null);
      setCompletedSlides((p) => p.filter((s) => s !== 4));
    }
  };

  const handleAction = () => {
    if (currentSlide === 3 && cmSubStep < CM_SUB_STEPS.length - 1) {
      setCmSubStep((s) => s + 1);
      return;
    }
    if (currentSlide < TOTAL_SLIDES) {
      markDone(currentSlide);
      selectSlide(currentSlide + 1);
    } else {
      markDone(4);
      markCompleted('page-11');
      nextTopic();
    }
  };

  const handlePrevious = () => {
    if (currentSlide === 3 && cmSubStep > 0) {
      setCmSubStep((s) => s - 1);
      return;
    }
    if (currentSlide > 1) selectSlide(currentSlide - 1);
  };

  const clueText = tr(
    '63 m 00 cm = 62 m 100 cm. 100 − 75 = 25 cm, and 62 − 16 = 46 m!',
    '63 m 00 cm = 62 m 100 cm. 100 − 75 = 25 cm, और 62 − 16 = 46 m!',
    '63 m 00 cm = 62 m 100 cm. 100 − 75 = 25 cm, અને 62 − 16 = 46 m!'
  );
  const answerText = '6,300 cm − 1,675 cm = 4,625 cm = 46 m 25 cm';

  const feedback =
    currentSlide === 1
      ? tr('Total cable = 63 m. Used in Room 1 = 16 m 75 cm. Find how much is left!', 'कुल तार = 63 m। पहले कमरे में 16 m 75 cm लगा। बचा हुआ तार निकालें!', 'કુલ કેબલ = 63 m. પહેલા રૂમમાં 16 m 75 cm વપરાયો. બાકીનો કેબલ શોધો!')
      : currentSlide === 2
        ? tr('63 m has 0 cm, so we convert to cm or borrow 1 m = 100 cm!', '63 m में 0 cm है, इसलिए cm में बदलें या 1 m = 100 cm उधार लें!', '63 m માં 0 cm છે, એટલે cm માં ફેરવો અથવા 1 m = 100 cm દસકો લો!')
        : currentSlide === 3
          ? cmOk
            ? '6,300 cm − 1,675 cm = 4,625 cm = 46 m 25 cm!'
            : cmPick
              ? tr('Subtract 1,675 from 6,300 carefully and try again.', '6,300 में से 1,675 ध्यान से घटाकर फिर प्रयास करें।', '6,300 માંથી 1,675 ધ્યાનથી બાદ કરી ફરી પ્રયાસ કરો.')
              : hasMoreCmSteps
                ? tr('Tap anywhere or click Next Step below to reveal each borrow step.', 'हर उधार कदम देखने के लिए टैप करें या Next Step दबाएँ।', 'દરેક પગલું જોવા ટૅપ કરો અથવા Next Step દબાવો.')
                : tr('Pick the remaining cable length in cm.', 'बचे हुए तार की लंबाई cm में चुनें।', 'બાકી રહેલા કેબલની લંબાઈ cm માં પસંદ કરો.')
          : mCmOk
            ? '62 m − 16 m = 46 m and 100 cm − 75 cm = 25 cm → 46 m 25 cm!'
            : mCmPick
              ? tr('Tap Borrow 1 m → 100 cm first, then subtract m and cm.', 'पहले 1 m → 100 cm उधार लें, फिर m और cm घटाएँ।', 'પહેલાં 1 m → 100 cm દસકો લો, પછી m અને cm બાદ કરો.')
              : tr('Borrow 1 m = 100 cm to see 62 m 100 cm, then pick the remaining cable.', '1 m = 100 cm उधार लें, फिर बचा हुआ तार चुनें।', '1 m = 100 cm દસકો લઈ બાકી રહેલો કેબલ પસંદ કરો.');

  const mascotMood =
    currentSlide === 1
      ? 'wave'
      : (currentSlide === 3 && cmOk) || (currentSlide === 4 && mCmOk)
        ? 'dance'
        : (currentSlide === 3 && cmPick) || (currentSlide === 4 && mCmPick)
          ? 'thinking'
          : 'curious';

  const feedbackTone =
    (currentSlide === 3 && cmOk) || (currentSlide === 4 && mCmOk)
      ? 'success'
      : (currentSlide === 3 && cmPick && !cmOk) || (currentSlide === 4 && mCmPick && !mCmOk)
        ? 'error'
        : 'neutral';

  const actionLabel =
    currentSlide === 1
      ? tr('Start Activity', 'गतिविधि शुरू करें', 'પ્રવૃત્તિ શરૂ કરો')
      : hasMoreCmSteps
        ? tr('Next Step', 'अगला कदम', 'આગળનું પગલું')
        : currentSlide < TOTAL_SLIDES
          ? tr('Next Slide', 'अगली स्लाइड', 'આગળની સ્લાઇડ')
          : tr('Next Page', 'अगला पृष्ठ', 'આગળનું પાનું');

  const cmTopDigits = ['6', '3', '0', '0'];
  const cmBotDigits = ['1', '6', '7', '5'];
  const cmFinalDigits = ['4', '6', '2', '5'];

  return (
    <LessonStage>
      <LessonTopBar
        sectionLabel="Adding & Subtracting"
        partLabel="Subtract Lengths"
        subtitle={tr('Book p. 65', 'पृष्ठ 65', 'પાનું 65')}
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
          imageAlt="Electrician changing cables"
          headline={tr('Subtracting Lengths: The Cable Puzzle!', 'लंबाई घटाना: बिजली के तार का सवाल!', 'લંબાઈની બાદબાકી: કેબલનો કોયડો!')}
          body={tr(
            'Electricians need 63 m of cable and used 16 m 75 cm in Room 1. Find the cable left using two smart methods!',
            'बिजली मिस्त्री को 63 m तार चाहिए और पहले कमरे में 16 m 75 cm लग गया। बचा हुआ तार दो तरीकों से निकालें!',
            'ઇલેક્ટ્રિશિયનને 63 m કેબલ જોઈએ અને પહેલા રૂમમાં 16 m 75 cm વપરાયો. બાકીનો કેબલ બે રીતોથી શોધો!'
          )}
          highlightNote="63 m − 16 m 75 cm"
        />
      )}

      {currentSlide === 2 && (
        <>
          <QuestionHeader>
            {tr('The Electrician’s 63 m Cable: Why can’t we subtract 75 cm from 0 cm directly?', 'मिस्त्री का 63 m तार: हम 0 cm से 75 cm सीधे क्यों नहीं घटा सकते?', 'ઇલેક્ટ્રિશિયનનો 63 m કેબલ: 0 cm માંથી 75 cm સીધા કેમ બાદ ન થાય?')}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-6 px-6" data-no-tap="true">
            <CableSpoolScene lang={lang} />
          </div>
        </>
      )}

      {currentSlide === 3 && (
        <>
          <QuestionHeader>
            {tr(
              'Method 1 (Convert to cm): 63 m = 6,300 cm and 16 m 75 cm = 1,675 cm. How many cm of cable is left?',
              'तरीका 1 (cm में बदलें): 63 m = 6,300 cm और 16 m 75 cm = 1,675 cm। कितना तार बचा?',
              'રીત 1 (cm માં ફેરવો): 63 m = 6,300 cm અને 16 m 75 cm = 1,675 cm. કેટલો કેબલ બાકી?'
            )}
          </QuestionHeader>
          <div
            className="flex-1 min-h-0 flex items-center justify-center px-6 cursor-pointer"
            data-no-tap="true"
            onClick={handleCmStageTap}
            onDoubleClick={handleCmStageDoubleTap}
          >
            <div className="w-full max-w-[1080px] grid grid-cols-12 gap-10 items-center">
              {/* Left: Open Box-Free Traditional Column Subtraction Chalkboard */}
              <div className="col-span-6 flex flex-col gap-3 select-none">
                <div className="flex items-center justify-between border-b border-slate-300/70 pb-2">
                  <span className="text-sm font-semibold text-slate-600">
                    {tr('Traditional Subtraction (Tap = next · Double-tap = back)', 'पारंपरिक घटाव (टैप = आगे · डबल-टैप = पीछे)', 'પરંપરાગત બાદબાકી (ટૅપ = આગળ · ડબલ-ટૅપ = પાછળ)')}
                  </span>
                  <div
                    className="flex items-center gap-1.5"
                    onClick={(e) => e.stopPropagation()}
                    onDoubleClick={(e) => e.stopPropagation()}
                  >
                    {CM_SUB_STEPS.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setCmSubStep(i)}
                        className={`w-6 h-6 rounded-full text-xs font-bold tabular-nums cursor-pointer transition-colors ${
                          i === cmSubStep
                            ? 'bg-blue-600 text-white'
                            : i < cmSubStep
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : 'bg-white/80 text-slate-500 border border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {i + 1}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="w-full max-w-[380px] mx-auto grid grid-cols-5 gap-1.5 text-center tabular-nums">
                  <div />
                  {COLS.map((c) => (
                    <div
                      key={c}
                      className={`text-xs font-bold py-0.5 rounded-md ${
                        curCmStep.activeCol === c ? 'bg-blue-100/90 text-blue-800' : 'text-slate-400'
                      }`}
                    >
                      {c}
                    </div>
                  ))}

                  <div />
                  {COLS.map((c) => {
                    const b = curCmStep.borrows[c];
                    return (
                      <div key={`b-${c}`} className="h-10 flex flex-col items-center justify-end leading-none">
                        {b?.carry2 && (
                          <motion.span initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="text-sm font-bold text-rose-600">
                            {b.carry2}
                          </motion.span>
                        )}
                        {b?.carry && (
                          <motion.span
                            initial={{ opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`relative text-sm font-bold px-1 ${b.carryCrossed ? 'text-slate-400' : 'text-blue-600'}`}
                          >
                            {b.carry}
                            {b.carryCrossed && (
                              <span aria-hidden="true" className="absolute inset-x-0 top-1/2 h-[2px] bg-rose-500 -rotate-[20deg]" />
                            )}
                          </motion.span>
                        )}
                      </div>
                    );
                  })}

                  <div />
                  {COLS.map((c, idx) => {
                    const b = curCmStep.borrows[c];
                    const isFocus = curCmStep.activeCol === c;
                    return (
                      <div
                        key={`t-${c}`}
                        className={`h-11 rounded-lg flex items-center justify-center text-3xl font-bold relative ${
                          isFocus ? 'bg-blue-100/60 text-slate-900' : 'text-slate-800'
                        }`}
                      >
                        <span className={b?.baseCrossed ? 'text-slate-400' : ''}>{cmTopDigits[idx]}</span>
                        {b?.baseCrossed && (
                          <span aria-hidden="true" className="absolute w-7 h-[2.5px] bg-rose-500 -rotate-[30deg] rounded-full" />
                        )}
                      </div>
                    );
                  })}

                  <div className="h-11 flex items-center justify-center text-3xl font-bold text-slate-500">−</div>
                  {COLS.map((c, idx) => (
                    <div
                      key={`bot-${c}`}
                      className={`h-11 rounded-lg flex items-center justify-center text-3xl font-bold ${
                        curCmStep.activeCol === c ? 'bg-blue-100/60 text-slate-900' : 'text-slate-700'
                      }`}
                    >
                      {cmBotDigits[idx]}
                    </div>
                  ))}

                  <div className="col-span-5 h-[2.5px] bg-slate-800 rounded-full my-0.5" />

                  <div className="h-12 flex items-center justify-center text-sm font-bold text-slate-400">cm</div>
                  {COLS.map((c, idx) => {
                    const ansVal = cmOk ? cmFinalDigits[idx] : curCmStep.answers[c];
                    const isPendingQ = ansVal === '?';
                    return (
                      <div
                        key={`ans-${c}`}
                        className={`h-12 rounded-xl border-2 flex items-center justify-center text-3xl font-bold transition-colors ${
                          cmOk
                            ? 'bg-emerald-50/90 border-emerald-500 text-emerald-700'
                            : isPendingQ
                              ? 'bg-amber-50/90 border-amber-400 text-amber-700'
                              : ansVal
                                ? 'bg-blue-50/90 border-blue-400 text-blue-800'
                                : curCmStep.activeCol === c
                                  ? 'border-blue-400 border-dashed text-slate-300'
                                  : 'border-slate-300/70 border-dashed text-slate-300'
                        }`}
                      >
                        {ansVal ?? ''}
                      </div>
                    );
                  })}
                </div>

                <p className="text-sm font-semibold text-slate-700 text-center leading-snug pt-1">
                  {pick(lang, curCmStep.explanation.en, curCmStep.explanation.hi, curCmStep.explanation.gu)}
                </p>
              </div>

              {/* Right: Proportional Cable Strip + Unlocked MCQ Options */}
              <div
                className="col-span-6 flex flex-col gap-5"
                onClick={(e) => e.stopPropagation()}
                onDoubleClick={(e) => e.stopPropagation()}
              >
                <svg viewBox="0 0 460 115" className="w-full h-auto select-none">
                  <text x="230" y="22" textAnchor="middle" fontSize="16" fontWeight="800" fill="#1E293B" style={{ fontVariantNumeric: 'tabular-nums' }}>
                    63 m = 6,300 cm
                  </text>
                  <rect x="16" y="36" width="118" height="36" rx="10" fill="#E11D48" />
                  <text x="75" y="59" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#FFFFFF" style={{ fontVariantNumeric: 'tabular-nums' }}>
                    1,675 cm
                  </text>
                  <rect x="138" y="36" width="306" height="36" rx="10" fill="#ECFDF5" stroke="#059669" strokeWidth="2.5" strokeDasharray="6 4" />
                  <text x="291" y="59" textAnchor="middle" fontSize="15" fontWeight="800" fill="#065F46" style={{ fontVariantNumeric: 'tabular-nums' }}>
                    {cmOk ? '4,625 cm left' : '? cm left'}
                  </text>
                  <text x="75" y="94" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#BE123C">Used</text>
                  <text x="291" y="94" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#047857">Remaining</text>
                </svg>

                {cmOptionsUnlocked && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="grid grid-cols-2 gap-3.5 tabular-nums"
                  >
                    {CM_OPTIONS.map((opt) => {
                      const isPicked = cmPick === opt;
                      const isCorrect = opt === '4,625 cm';
                      let style = 'bg-white border-slate-200 text-slate-900 hover:border-blue-400 hover:bg-blue-50/50';
                      if (isPicked && isCorrect) style = 'bg-emerald-500 border-emerald-600 text-white';
                      else if (isPicked && !isCorrect) style = 'bg-rose-500 border-rose-600 text-white';

                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setCmPick(opt);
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
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {currentSlide === 4 && (
        <>
          <QuestionHeader>
            {tr(
              'Method 2 (Borrow 1 m = 100 cm): Borrow 1 m from 63 m (62 m 100 cm − 16 m 75 cm). How much cable is left?',
              'तरीका 2 (1 m = 100 cm उधार): 62 m 100 cm − 16 m 75 cm। कितना तार बचा?',
              'રીત 2 (1 m = 100 cm દસકો): 62 m 100 cm − 16 m 75 cm. કેટલો કેબલ બાકી?'
            )}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex items-center justify-center px-6" data-no-tap="true">
            <div className="w-full max-w-[1060px] grid grid-cols-12 gap-10 items-center">
              {/* Left: Open Unboxed m | cm Borrow Column Layout */}
              <div className="col-span-6 flex flex-col items-center gap-5 tabular-nums select-none">
                <button
                  type="button"
                  onClick={() => setBorrowShown((b) => !b)}
                  className={`px-6 py-2.5 rounded-xl font-semibold text-base border cursor-pointer transition-colors ${
                    borrowShown
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                      : 'bg-blue-600 hover:bg-blue-700 border-blue-700 text-white'
                  }`}
                >
                  {borrowShown
                    ? '63 m 00 cm → 62 m 100 cm ✓'
                    : tr('Borrow 1 m → 100 cm', '1 m → 100 cm उधार लें', '1 m → 100 cm દસકો લો')}
                </button>

                {/* Open m | cm Column Grid (Zero Card Box) */}
                <div className="w-full max-w-[340px] grid grid-cols-3 gap-2 text-center">
                  <div />
                  <div className="text-sm font-bold text-indigo-700">m</div>
                  <div className="text-sm font-bold text-amber-700">cm</div>

                  {/* Borrow Row */}
                  <div />
                  <div className="h-8 flex items-end justify-center">
                    {borrowShown && (
                      <motion.span initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="text-lg font-extrabold text-blue-600">
                        62
                      </motion.span>
                    )}
                  </div>
                  <div className="h-8 flex items-end justify-center">
                    {borrowShown && (
                      <motion.span initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="text-lg font-extrabold text-rose-600">
                        100
                      </motion.span>
                    )}
                  </div>

                  {/* Top Value Row (63 | 00) */}
                  <div />
                  <div className="relative h-12 flex items-center justify-center text-3xl font-bold text-slate-900">
                    <span className={borrowShown ? 'text-slate-400' : ''}>63</span>
                    {borrowShown && (
                      <span aria-hidden="true" className="absolute w-10 h-[2.5px] bg-rose-500 -rotate-[22deg] rounded-full" />
                    )}
                  </div>
                  <div className="relative h-12 flex items-center justify-center text-3xl font-bold text-slate-900">
                    <span className={borrowShown ? 'text-slate-400' : ''}>00</span>
                    {borrowShown && (
                      <span aria-hidden="true" className="absolute w-10 h-[2.5px] bg-rose-500 -rotate-[22deg] rounded-full" />
                    )}
                  </div>

                  {/* Subtract Row (− 16 | 75) */}
                  <div className="h-12 flex items-center justify-center text-3xl font-bold text-slate-500">−</div>
                  <div className="h-12 flex items-center justify-center text-3xl font-bold text-slate-800">16</div>
                  <div className="h-12 flex items-center justify-center text-3xl font-bold text-slate-800">75</div>

                  <div className="col-span-3 h-[2.5px] bg-slate-800 rounded-full my-1" />

                  <div />
                  <div className={`h-12 rounded-xl border-2 flex items-center justify-center text-3xl font-bold ${mCmOk ? 'bg-emerald-50 border-emerald-500 text-emerald-700' : 'border-slate-300 border-dashed text-slate-400'}`}>
                    {mCmOk ? '46' : '?'}
                  </div>
                  <div className={`h-12 rounded-xl border-2 flex items-center justify-center text-3xl font-bold ${mCmOk ? 'bg-emerald-50 border-emerald-500 text-emerald-700' : 'border-slate-300 border-dashed text-slate-400'}`}>
                    {mCmOk ? '25' : '?'}
                  </div>
                </div>
              </div>

              {/* Right: Answer Option Cards */}
              <div className="col-span-6 grid grid-cols-2 gap-3.5 tabular-nums">
                {MCM_OPTIONS.map((opt) => {
                  const isPicked = mCmPick === opt;
                  const isCorrect = opt === '46 m 25 cm';
                  let style = 'bg-white border-slate-200 text-slate-900 hover:border-blue-400 hover:bg-blue-50/50';
                  if (isPicked && isCorrect) style = 'bg-emerald-500 border-emerald-600 text-white';
                  else if (isPicked && !isCorrect) style = 'bg-rose-500 border-rose-600 text-white';

                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setMCmPick(opt);
                        if (isCorrect) {
                          markDone(4);
                          markCompleted('page-11');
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
