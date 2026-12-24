import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Check, Minus, Percent, Plus, RotateCcw, X } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { pick, useI18n } from '../../i18n/useI18n';
import { Sari3D } from '../ui/Sari3D';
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

// Slide 1: Intro (1 Sari = 1 m = 100 cm)
// Slide 2: Interactive 100 cm Block Builder + Magic Split Trick
// Slide 3: Shikha & Sonu's Double Number Line (1 m = 100 cm)
// Slide 4: 3D Sari Shop Discount Game (5 questions stepped cleanly via StepDots)
const TOTAL_SLIDES = 4;

interface SariQuestion {
  id: string;
  cm: number;
  correct: string;
  options: string[];
  hint: LText;
}

const SARI_QUESTIONS: SariQuestion[] = [
  {
    id: 'q1',
    cm: 204,
    correct: '2 m 4 cm',
    options: ['2 m 4 cm', '2 m 40 cm', '20 m 4 cm', '4 m 2 cm'],
    hint: {
      en: '204 cm = 200 cm (2 m) + 4 cm = 2 m 4 cm!',
      hi: '204 cm = 200 cm (2 m) + 4 cm = 2 m 4 cm!',
      gu: '204 cm = 200 cm (2 m) + 4 cm = 2 m 4 cm!',
    },
  },
  {
    id: 'q2',
    cm: 540,
    correct: '5 m 40 cm',
    options: ['5 m 4 cm', '5 m 40 cm', '54 m', '4 m 50 cm'],
    hint: {
      en: '540 cm = 500 cm (5 m) + 40 cm = 5 m 40 cm!',
      hi: '540 cm = 500 cm (5 m) + 40 cm = 5 m 40 cm!',
      gu: '540 cm = 500 cm (5 m) + 40 cm = 5 m 40 cm!',
    },
  },
  {
    id: 'q3',
    cm: 750,
    correct: '6 m 150 cm',
    options: ['7 m 5 cm', '6 m 150 cm', '75 m', '5 m 70 cm'],
    hint: {
      en: '6 m 150 cm = 600 cm + 150 cm = 750 cm!',
      hi: '6 m 150 cm = 600 cm + 150 cm = 750 cm!',
      gu: '6 m 150 cm = 600 cm + 150 cm = 750 cm!',
    },
  },
  {
    id: 'q4',
    cm: 240,
    correct: '2 m 40 cm',
    options: ['2 m 4 cm', '24 m', '2 m 40 cm', '4 m 20 cm'],
    hint: {
      en: '240 cm = 200 cm (2 m) + 40 cm = 2 m 40 cm!',
      hi: '240 cm = 200 cm (2 m) + 40 cm = 2 m 40 cm!',
      gu: '240 cm = 200 cm (2 m) + 40 cm = 2 m 40 cm!',
    },
  },
  {
    id: 'q5',
    cm: 404,
    correct: '2 m 204 cm',
    options: ['4 m 40 cm', '40 m 4 cm', '2 m 4 cm', '2 m 204 cm'],
    hint: {
      en: '2 m 204 cm = 200 cm + 204 cm = 404 cm!',
      hi: '2 m 204 cm = 200 cm + 204 cm = 404 cm!',
      gu: '2 m 204 cm = 200 cm + 204 cm = 404 cm!',
    },
  },
];

const DNL_BLANKS = [
  { key: 'c200', expected: 200 },
  { key: 'm4', expected: 4 },
  { key: 'm5', expected: 5 },
  { key: 'm7', expected: 7 },
];

export const Page2: React.FC = () => {
  const { nextTopic, markCompleted } = useAppContext();
  const { tr, lang } = useI18n();

  const [currentSlide, setCurrentSlide] = useState(1);
  const [completedSlides, setCompletedSlides] = useState<number[]>([]);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  // Slide 2: Block Explorer & Split Trick
  const [metres, setMetres] = useState<number>(1);
  const [splitDemo, setSplitDemo] = useState<'204' | '540' | '750'>('204');

  // Slide 3: Double Number Line
  const boxes = useDigitBoxes('c200', 3);
  const [dnlChecked, setDnlChecked] = useState(false);

  // Slide 4: 3D Sari Shop Game
  const [qIdx, setQIdx] = useState(0);
  const [pickedOpt, setPickedOpt] = useState<Record<string, string>>({});
  const [solvedMap, setSolvedMap] = useState<Record<string, boolean>>({});

  const dnlAllRight = dnlChecked && DNL_BLANKS.every((b) => boxes.getNum(b.key) === b.expected);
  const curQ = SARI_QUESTIONS[qIdx];
  const curPicked = pickedOpt[curQ.id];
  const curSolved = !!solvedMap[curQ.id];
  const totalSolved = Object.values(solvedMap).filter(Boolean).length;
  const discountPct = totalSolved * 10;
  const allGameDone = totalSolved === SARI_QUESTIONS.length;

  const markDone = (s: number) => {
    setCompletedSlides((p) => (p.includes(s) ? p : [...p, s]));
  };

  const selectSlide = (s: number) => {
    setCurrentSlide(s);
    setShowClue(false);
    setShowAnswer(false);
    if (s === 3) boxes.setActiveBox('c200');
  };

  const handleReset = () => {
    setShowClue(false);
    setShowAnswer(false);
    if (currentSlide === 1) {
      setMetres(1);
      setSplitDemo('204');
      setDnlChecked(false);
      boxes.clearBoxes(DNL_BLANKS.map((b) => b.key));
      setQIdx(0);
      setPickedOpt({});
      setSolvedMap({});
      setCompletedSlides([]);
    } else if (currentSlide === 2) {
      setMetres(1);
      setSplitDemo('204');
    } else if (currentSlide === 3) {
      setDnlChecked(false);
      boxes.clearBoxes(DNL_BLANKS.map((b) => b.key));
      boxes.setActiveBox('c200');
      setCompletedSlides((p) => p.filter((s) => s !== 3));
    } else if (currentSlide === 4) {
      setQIdx(0);
      setPickedOpt({});
      setSolvedMap({});
      setCompletedSlides((p) => p.filter((s) => s !== 4));
    }
  };

  const handleAction = () => {
    if (currentSlide === 1) {
      markDone(1);
      selectSlide(2);
      return;
    }
    if (currentSlide === 2) {
      markDone(2);
      selectSlide(3);
      return;
    }
    if (currentSlide === 3) {
      markDone(3);
      selectSlide(4);
      return;
    }
    if (currentSlide === 4) {
      if (qIdx < SARI_QUESTIONS.length - 1) {
        setQIdx((i) => i + 1);
      } else {
        markDone(4);
        markCompleted('page-2');
        nextTopic();
      }
    }
  };

  const handlePrevious = () => {
    if (currentSlide === 4 && qIdx > 0) {
      setQIdx((i) => i - 1);
      return;
    }
    if (currentSlide > 1) {
      selectSlide(currentSlide - 1);
    }
  };

  const clueText =
    currentSlide === 2
      ? tr('1 m = 100 cm. So 2 m = 200 cm, 5 m = 500 cm!', '1 m = 100 cm. तो 2 m = 200 cm, 5 m = 500 cm!', '1 m = 100 cm. એટલે 2 m = 200 cm, 5 m = 500 cm!')
      : currentSlide === 3
        ? tr('Multiply metres by 100 to get cm; divide cm by 100 to get metres.', 'm को 100 से गुणा कर cm पाएँ; cm को 100 से भाग देकर m पाएँ।', 'm ને 100 વડે ગુણી cm મેળવો; cm ને 100 વડે ભાગી m મેળવો.')
        : pick(lang, curQ.hint.en, curQ.hint.hi, curQ.hint.gu);

  const answerText =
    currentSlide === 2
      ? '1 m = 100 cm · 204 cm = 2 m 4 cm · 6 m 150 cm = 750 cm'
      : currentSlide === 3
        ? '200 cm, 4 m, 5 m, 7 m'
        : `${curQ.cm} cm = ${curQ.correct}`;

  const feedback =
    currentSlide === 1
      ? tr('1 metre equals 100 centimetres — same sari, two ways to write it!', '1 मीटर = 100 सेंटीमीटर — एक ही साड़ी, लिखने के दो तरीके!', '1 મીટર = 100 સેન્ટિમીટર — એક જ સાડી, લખવાની બે રીત!')
      : currentSlide === 2
        ? tr(`${metres} m = ${metres * 100} cm. Tap +1 m or click the tape to measure more metres!`, `${metres} m = ${metres * 100} cm। अधिक मीटर नापने के लिए +1 m या टेप दबाएँ!`, `${metres} m = ${metres * 100} cm. વધુ મીટર માપવા +1 m અથવા ટેપ દબાવો!`)
        : currentSlide === 3
          ? dnlAllRight
            ? tr('Double number line complete: 1 m = 100 cm up to 7 m = 700 cm!', 'डबल नंबर लाइन पूरी हुई!', 'ડબલ નંબર લાઇન પૂરી!')
            : tr('Tap a blank box and drag digits 0–9 to complete the double number line.', 'खाली बॉक्स चुनें और 0–9 अंक खींचकर भरें।', 'ખાલી બોક્સ પસંદ કરી 0–9 અંકો ખેંચીને ભરો.')
          : allGameDone
            ? tr('50% Discount unlocked across all 5 saris!', 'सभी 5 साड़ियों पर 50% छूट मिल गई!', 'બધી 5 સાડી પર 50% છૂટ મળી ગઈ!')
            : curSolved
              ? pick(lang, curQ.hint.en, curQ.hint.hi, curQ.hint.gu)
              : curPicked
                ? pick(lang, curQ.hint.en, curQ.hint.hi, curQ.hint.gu)
                : tr('Match the centimetre label on the 3D sari to its metre value.', '3D साड़ी के cm माप को सही मीटर विकल्प से मिलाएँ।', '3D સાડીના cm માપને સાચા મીટર વિકલ્પ સાથે જોડો.');

  const mascotMood =
    currentSlide === 1
      ? 'wave'
      : currentSlide === 2
        ? 'happy'
        : currentSlide === 3
          ? dnlAllRight
            ? 'dance'
            : 'thinking'
          : allGameDone || curSolved
            ? 'dance'
            : curPicked
              ? 'thinking'
              : 'curious';

  const feedbackTone =
    currentSlide === 3 && dnlAllRight
      ? 'success'
      : currentSlide === 4 && curSolved
        ? 'success'
        : currentSlide === 4 && curPicked
          ? 'error'
          : 'neutral';

  const actionLabel =
    currentSlide === 1
      ? tr('Start Activity', 'गतिविधि शुरू करें', 'પ્રવૃત્તિ શરૂ કરો')
      : currentSlide === 4 && qIdx < SARI_QUESTIONS.length - 1
        ? tr('Next Step', 'अगला चरण', 'આગળનું પગલું')
        : currentSlide < TOTAL_SLIDES
          ? tr('Next Slide', 'अगली स्लाइड', 'આગળની સ્લાઇડ')
          : tr('Next Page', 'अगला पृष्ठ', 'આગળનું પાનું');

  return (
    <LessonStage>
      <LessonTopBar
        sectionLabel="Different Units"
        partLabel="Same Measure"
        subtitle={tr('1 m = 100 cm · Book p. 57', '1 m = 100 cm · पृष्ठ 57', '1 m = 100 cm · પાનું 57')}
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
          headline={tr('Different Units, Same Measure', 'अलग इकाइयाँ, लेकिन वही माप', 'અલગ એકમો, પણ એક જ માપ')}
          body={tr(
            'Just like 1 Rupee = 100 Paise, 1 Metre = 100 Centimetres! Let us explore how m and cm describe the exact same length.',
            'जैसे 1 रुपया = 100 पैसे, वैसे ही 1 मीटर = 100 सेंटीमीटर! आइए देखें कि m और cm एक ही लंबाई कैसे दिखाते हैं।',
            'જેમ 1 રૂપિયો = 100 પૈસા, તેમ 1 મીટર = 100 સેન્ટિમીટર! ચાલો m અને cm એક જ લંબાઈ કેવી રીતે બતાવે તે જોઈએ.'
          )}
          highlightNote={tr('1 Sari Piece = 1 m = 100 cm', '1 साड़ी टुकड़ा = 1 m = 100 cm', '1 સાડી ટુકડો = 1 m = 100 cm')}
          visual={
            <div className="w-full max-w-[490px] flex flex-col items-center gap-4 select-none">
              {/* Crisp Woven Silk Sari + Aligned 0–100 cm Metre Scale */}
              <svg viewBox="0 0 490 250" className="w-full h-auto">
                <defs>
                  <linearGradient id="introSariSilk" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#BE123C" />
                    <stop offset="55%" stopColor="#E11D48" />
                    <stop offset="100%" stopColor="#9F1239" />
                  </linearGradient>
                  <linearGradient id="introGoldBorder" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#F59E0B" />
                    <stop offset="50%" stopColor="#FDE047" />
                    <stop offset="100%" stopColor="#D97706" />
                  </linearGradient>
                  <linearGradient id="introMetreRuler" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FEF9C3" />
                    <stop offset="100%" stopColor="#FDE047" />
                  </linearGradient>
                </defs>

                {/* Top Dimension Span: 1 Metre */}
                <line x1="35" y1="24" x2="435" y2="24" stroke="#059669" strokeWidth="2.5" />
                <polygon points="35,24 44,19 44,29" fill="#059669" />
                <polygon points="435,24 426,19 426,29" fill="#059669" />
                <rect x="196" y="10" width="78" height="26" rx="8" fill="#ECFDF5" stroke="#059669" strokeWidth="1.8" />
                <text x="235" y="28" textAnchor="middle" fontSize="15" fontWeight="800" fill="#047857" style={{ fontVariantNumeric: 'tabular-nums' }}>
                  1 m
                </text>

                {/* Woven Sari Cloth Strip (exactly 400px wide = 100 cm) */}
                <g>
                  <rect x="35" y="46" width="400" height="72" rx="6" fill="url(#introSariSilk)" stroke="#881337" strokeWidth="2" />
                  {/* Top & Bottom Golden Zari Borders */}
                  <rect x="35" y="46" width="400" height="10" rx="3" fill="url(#introGoldBorder)" />
                  <rect x="35" y="108" width="400" height="10" rx="3" fill="url(#introGoldBorder)" />
                  {/* Right Pallu Band & Tassels */}
                  <rect x="394" y="56" width="41" height="52" fill="#F59E0B" opacity="0.92" />
                  <line x1="406" y1="56" x2="406" y2="108" stroke="#9F1239" strokeWidth="2.5" />
                  <line x1="418" y1="56" x2="418" y2="108" stroke="#9F1239" strokeWidth="2.5" />
                  {Array.from({ length: 7 }).map((_, ti) => (
                    <line key={ti} x1="435" y1={52 + ti * 10} x2="452" y2={52 + ti * 10} stroke="#D97706" strokeWidth="2.2" strokeLinecap="round" />
                  ))}
                  {/* Golden Diamond Motifs on Cloth */}
                  {Array.from({ length: 7 }).map((_, mi) => {
                    const cx = 70 + mi * 50;
                    const cy = 82;
                    return (
                      <polygon
                        key={mi}
                        points={`${cx},${cy - 9} ${cx + 9},${cy} ${cx},${cy + 9} ${cx - 9},${cy}`}
                        fill="#FDE68A"
                        opacity="0.72"
                      />
                    );
                  })}
                  <rect x="165" y="68" width="140" height="28" rx="8" fill="#FFFFFF" opacity="0.95" stroke="#881337" strokeWidth="1.5" />
                  <text x="235" y="87" textAnchor="middle" fontSize="14" fontWeight="800" fill="#881337">
                    {tr('1 m Sari Cloth', '1 m साड़ी कपड़ा', '1 m સાડી કાપડ')}
                  </text>
                </g>

                {/* Vertical Alignment Drop Lines (0 and 100 cm) */}
                <line x1="35" y1="24" x2="35" y2="146" stroke="#059669" strokeWidth="2" strokeDasharray="4 4" />
                <line x1="435" y1="24" x2="435" y2="146" stroke="#059669" strokeWidth="2" strokeDasharray="4 4" />

                {/* Aligned 0–100 cm Tailor's Scale */}
                <rect x="20" y="146" width="430" height="58" rx="10" fill="url(#introMetreRuler)" stroke="#CA8A04" strokeWidth="2.2" />
                {Array.from({ length: 11 }).map((_, idx) => {
                  const rx = 35 + idx * 40;
                  const cmVal = idx * 10;
                  return (
                    <g key={cmVal}>
                      <line x1={rx} y1="146" x2={rx} y2={idx % 5 === 0 ? 172 : 162} stroke="#0F172A" strokeWidth={idx % 5 === 0 ? 2.4 : 1.5} />
                      <text
                        x={rx}
                        y="191"
                        textAnchor="middle"
                        fontSize={idx === 0 || idx === 10 ? 13 : 11}
                        fontWeight="800"
                        fill={idx === 10 ? '#1D4ED8' : '#334155'}
                        style={{ fontVariantNumeric: 'tabular-nums' }}
                      >
                        {cmVal}
                      </text>
                    </g>
                  );
                })}
                <text x="444" y="191" fontSize="11" fontWeight="800" fill="#854D0E">cm</text>

                {/* Bottom Analogy: ₹1 = 100 paise  ·  1 m = 100 cm */}
                <g transform="translate(56, 222)" style={{ fontVariantNumeric: 'tabular-nums' }}>
                  <circle cx="14" cy="10" r="11" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
                  <text x="14" y="14.5" textAnchor="middle" fontSize="12" fontWeight="900" fill="#78350F">₹</text>
                  <text x="34" y="15" fontSize="15" fontWeight="800" fill="#334155">
                    ₹1 = 100 paise
                  </text>
                  <text x="184" y="15" textAnchor="middle" fontSize="16" fontWeight="800" fill="#94A3B8">·</text>
                  <text x="206" y="15" fontSize="15" fontWeight="800" fill="#1D4ED8">
                    1 m = 100 cm
                  </text>
                </g>
              </svg>
            </div>
          }
        />
      )}

      {currentSlide === 2 && (
        <>
          <QuestionHeader>
            {tr(
              'See how 100 cm cloth strips make metres (m) and how lengths split cleanly:',
              'देखें कैसे 100 cm कपड़े की पट्टियाँ मीटर बनाती हैं और लंबाई कैसे टूटती है:',
              'જુઓ કેવી રીતે 100 cm ની પટ્ટીઓ મીટર બનાવે છે અને લંબાઈ કેવી રીતે છૂટી પડે છે:'
            )}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-5 px-6" data-no-tap="true">
            {/* Top Interactive Zone: Continuous 1m Cloth Strips Aligned Over 0–700 cm Tailor Tape */}
            <div className="w-full max-w-[1020px] flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-baseline gap-2.5 text-2xl font-extrabold text-slate-900 tabular-nums">
                  <span className="text-emerald-700">{metres} m</span>
                  <span className="text-slate-400">=</span>
                  <span className="text-indigo-700">{metres * 100} cm</span>
                  <span className="text-sm font-semibold text-slate-500 ml-2">
                    ({metres} × 100 cm)
                  </span>
                </div>
                <div className="flex items-center gap-2 tabular-nums">
                  <button
                    type="button"
                    disabled={metres <= 1}
                    onClick={() => setMetres((m) => Math.max(1, m - 1))}
                    className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:border-slate-400 disabled:opacity-40 text-slate-800 font-semibold text-sm cursor-pointer inline-flex items-center gap-1 transition-colors"
                  >
                    <Minus size={14} /> 1 m
                  </button>
                  <button
                    type="button"
                    disabled={metres >= 7}
                    onClick={() => {
                      setMetres((m) => Math.min(7, m + 1));
                      markDone(2);
                    }}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-semibold text-sm cursor-pointer inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Plus size={14} /> 1 m (+100 cm)
                  </button>
                  <button
                    type="button"
                    onClick={() => setMetres(1)}
                    aria-label="Reset metres"
                    className="p-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-600 cursor-pointer transition-colors"
                  >
                    <RotateCcw size={15} />
                  </button>
                </div>
              </div>

              <svg viewBox="0 0 920 124" className="w-full h-auto select-none">
                <defs>
                  <linearGradient id="tapeBg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FEF9C3" />
                    <stop offset="100%" stopColor="#FDE047" />
                  </linearGradient>
                </defs>

                {/* Active Unrolled Cloth Segments (1 m = 100 cm each) */}
                {Array.from({ length: 7 }).map((_, idx) => {
                  const sx = 40 + idx * 120;
                  const active = idx < metres;
                  return (
                    <g
                      key={idx}
                      onClick={() => {
                        setMetres(idx + 1);
                        markDone(2);
                      }}
                      className="cursor-pointer"
                    >
                      {active ? (
                        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
                          <rect
                            x={sx + 1}
                            y="8"
                            width="118"
                            height="44"
                            rx="6"
                            fill={idx % 2 === 0 ? '#059669' : '#10B981'}
                            stroke="#065F46"
                            strokeWidth="1.8"
                          />
                          <line x1={sx + 5} y1="14" x2={sx + 115} y2="14" stroke="#A7F3D0" strokeWidth="2" strokeDasharray="5 4" />
                          <text x={sx + 60} y="30" textAnchor="middle" fontSize="13" fontWeight="800" fill="#FFFFFF" style={{ fontVariantNumeric: 'tabular-nums' }}>
                            1 m
                          </text>
                          <text x={sx + 60} y="45" textAnchor="middle" fontSize="11" fontWeight="700" fill="#ECFDF5" style={{ fontVariantNumeric: 'tabular-nums' }}>
                            (100 cm)
                          </text>
                        </motion.g>
                      ) : (
                        <rect
                          x={sx + 2}
                          y="12"
                          width="116"
                          height="36"
                          rx="6"
                          fill="#F8FAFC"
                          stroke="#CBD5E1"
                          strokeWidth="1.5"
                          strokeDasharray="5 4"
                        />
                      )}
                    </g>
                  );
                })}

                {/* Drop Pointer at Current Length */}
                <line
                  x1={40 + metres * 120}
                  y1="52"
                  x2={40 + metres * 120}
                  y2="70"
                  stroke="#4F46E5"
                  strokeWidth="2.5"
                  strokeDasharray="3 3"
                />

                {/* Continuous 0–700 cm Measuring Tape Below */}
                <rect x="26" y="70" width="868" height="46" rx="10" fill="url(#tapeBg)" stroke="#CA8A04" strokeWidth="2" />
                {Array.from({ length: 8 }).map((_, idx) => {
                  const tx = 40 + idx * 120;
                  const isReached = idx === metres;
                  return (
                    <g
                      key={idx}
                      onClick={() => {
                        if (idx >= 1) {
                          setMetres(idx);
                          markDone(2);
                        }
                      }}
                      className={idx >= 1 ? 'cursor-pointer' : ''}
                    >
                      <line x1={tx} y1="70" x2={tx} y2="86" stroke="#0F172A" strokeWidth="2.2" />
                      {idx < 7 && (
                        <line x1={tx + 60} y1="70" x2={tx + 60} y2="79" stroke="#64748B" strokeWidth="1.4" />
                      )}
                      <text
                        x={tx}
                        y="104"
                        textAnchor="middle"
                        fontSize={isReached ? 14 : 12.5}
                        fontWeight="800"
                        fill={isReached ? '#4338CA' : '#1E293B'}
                        style={{ fontVariantNumeric: 'tabular-nums' }}
                      >
                        {idx * 100} cm
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Bottom Interactive Zone: Clean Underlined Split-and-Join Explorer */}
            <div className="w-full max-w-[1020px] pt-3 border-t border-slate-200/90 flex flex-col items-center gap-3">
              <div className="flex items-center justify-center gap-7 border-b border-slate-200/90 tabular-nums">
                {[
                  { id: '204' as const, label: '204 cm → 2 m 4 cm' },
                  { id: '540' as const, label: '540 cm → 5 m 40 cm' },
                  { id: '750' as const, label: '6 m 150 cm → 750 cm' },
                ].map((tab) => {
                  const active = splitDemo === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setSplitDemo(tab.id);
                        markDone(2);
                      }}
                      className={`pb-2 text-sm font-bold border-b-2 -mb-px cursor-pointer transition-colors ${
                        active
                          ? 'border-indigo-600 text-indigo-700'
                          : 'border-transparent text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Proportional Visual Split Bar SVG */}
              <svg viewBox="0 0 920 108" className="w-full h-auto select-none">
                {splitDemo === '204' && (
                  <g style={{ fontVariantNumeric: 'tabular-nums' }}>
                    <rect x="60" y="14" width="340" height="44" rx="8" fill="#059669" />
                    <text x="230" y="34" textAnchor="middle" fontSize="14" fontWeight="800" fill="#FFFFFF">100 cm (1 m)</text>
                    <text x="230" y="50" textAnchor="middle" fontSize="11" fontWeight="600" fill="#D1FAE5">1st metre</text>

                    <rect x="406" y="14" width="340" height="44" rx="8" fill="#10B981" />
                    <text x="576" y="34" textAnchor="middle" fontSize="14" fontWeight="800" fill="#FFFFFF">100 cm (1 m)</text>
                    <text x="576" y="50" textAnchor="middle" fontSize="11" fontWeight="600" fill="#D1FAE5">2nd metre</text>

                    <rect x="752" y="14" width="108" height="44" rx="8" fill="#0284C7" />
                    <text x="806" y="41" textAnchor="middle" fontSize="14" fontWeight="800" fill="#FFFFFF">+ 4 cm</text>

                    <text x="460" y="88" textAnchor="middle" fontSize="20" fontWeight="800" fill="#0F172A">
                      204 cm = 200 cm (2 m) + 4 cm = <tspan fill="#059669">2 m 4 cm</tspan>
                    </text>
                  </g>
                )}

                {splitDemo === '540' && (
                  <g style={{ fontVariantNumeric: 'tabular-nums' }}>
                    {[0, 1, 2, 3, 4].map((bi) => {
                      const bx = 60 + bi * 134;
                      return (
                        <g key={bi}>
                          <rect x={bx} y="14" width="130" height="44" rx="7" fill={bi % 2 === 0 ? '#059669' : '#10B981'} />
                          <text x={bx + 65} y="34" textAnchor="middle" fontSize="13" fontWeight="800" fill="#FFFFFF">100 cm</text>
                          <text x={bx + 65} y="50" textAnchor="middle" fontSize="11" fontWeight="600" fill="#D1FAE5">1 m</text>
                        </g>
                      );
                    })}
                    <rect x="734" y="14" width="126" height="44" rx="8" fill="#0284C7" />
                    <text x="797" y="41" textAnchor="middle" fontSize="14" fontWeight="800" fill="#FFFFFF">+ 40 cm</text>

                    <text x="460" y="88" textAnchor="middle" fontSize="20" fontWeight="800" fill="#0F172A">
                      540 cm = 500 cm (5 m) + 40 cm = <tspan fill="#059669">5 m 40 cm</tspan>
                    </text>
                  </g>
                )}

                {splitDemo === '750' && (
                  <g style={{ fontVariantNumeric: 'tabular-nums' }}>
                    <rect x="60" y="14" width="560" height="44" rx="8" fill="#059669" />
                    <text x="340" y="34" textAnchor="middle" fontSize="15" fontWeight="800" fill="#FFFFFF">6 m = 600 cm</text>
                    <text x="340" y="50" textAnchor="middle" fontSize="11" fontWeight="600" fill="#D1FAE5">6 × 100 cm</text>

                    <rect x="628" y="14" width="232" height="44" rx="8" fill="#4F46E5" />
                    <text x="744" y="34" textAnchor="middle" fontSize="15" fontWeight="800" fill="#FFFFFF">+ 150 cm</text>
                    <text x="744" y="50" textAnchor="middle" fontSize="11" fontWeight="600" fill="#E0E7FF">(1 m 50 cm)</text>

                    <text x="460" y="88" textAnchor="middle" fontSize="20" fontWeight="800" fill="#0F172A">
                      6 m 150 cm = 600 cm + 150 cm = <tspan fill="#4F46E5">750 cm</tspan>{' '}
                      <tspan fontSize="15" fontWeight="700" fill="#64748B">(or 7 m 50 cm)</tspan>
                    </text>
                  </g>
                )}
              </svg>
            </div>
          </div>
        </>
      )}

      {currentSlide === 3 && (
        <>
          <QuestionHeader>
            {tr(
              'Complete Shikha and Sonu’s double number line (1 m = 100 cm):',
              'शिखा और सोनू की दोहरी संख्या रेखा पूरी करें (1 m = 100 cm):',
              'શિખા અને સોનુની બેવડી સંખ્યા રેખા પૂર્ણ કરો (1 m = 100 cm):'
            )}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-6 px-6" data-no-tap="true">
            {/* Clean 3-Band Open Double Number Line (Values Sit ABOVE & BELOW Rails — Zero Overlap) */}
            <div className="w-full max-w-[1000px] flex flex-col gap-1.5 select-none">
              {/* Band 1: Upper Centimetre (cm) Track Values */}
              <div className="grid grid-cols-5 items-center justify-items-center min-h-[56px]">
                <div className="px-5 py-2.5 rounded-2xl bg-indigo-600 text-white font-extrabold text-xl tabular-nums shadow-xs">
                  100 cm
                </div>

                <MultiDigitBox
                  boxKey="c200"
                  digits={boxes.boxDigits['c200'] ?? []}
                  isActive={boxes.activeBox === 'c200'}
                  isDropTarget={boxes.hoveredBox === 'c200'}
                  onActivate={() => boxes.setActiveBox('c200')}
                  registerRef={(el) => { boxes.boxRefs.current['c200'] = el; }}
                  startDigitDrag={boxes.startDigitDrag}
                  isChecked={dnlChecked}
                  isCorrect={boxes.getNum('c200') === 200}
                  suffix="cm"
                />

                {[400, 500, 700].map((cmVal) => (
                  <div
                    key={cmVal}
                    className="px-5 py-2.5 rounded-2xl bg-indigo-600 text-white font-extrabold text-xl tabular-nums shadow-xs"
                  >
                    {cmVal} cm
                  </div>
                ))}
              </div>

              {/* Band 2: Parallel SVG Double Rails + Vertical Conversion Bridges */}
              <svg viewBox="0 0 1000 112" className="w-full h-[112px] block pointer-events-none">
                {/* Left Unit Anchors */}
                <text x="16" y="21" fontSize="15" fontWeight="800" fill="#4338CA">cm</text>
                <text x="16" y="99" fontSize="15" fontWeight="800" fill="#047857">m</text>

                {/* Top Indigo Rail */}
                <line x1="56" y1="16" x2="958" y2="16" stroke="#4F46E5" strokeWidth="4" strokeLinecap="round" />
                <polygon points="968,16 954,10 954,22" fill="#4F46E5" />

                {/* Bottom Emerald Rail */}
                <line x1="56" y1="94" x2="958" y2="94" stroke="#059669" strokeWidth="4" strokeLinecap="round" />
                <polygon points="968,94 954,88 954,100" fill="#059669" />

                {/* 5 Aligned Stations at Exact Column Centers (100, 300, 500, 700, 900) */}
                {[
                  { x: 100, dir: 'none', label: '1 m = 100 cm', w: 96, color: '#475569', active: false, ok: true },
                  { x: 300, dir: 'up', label: '× 100', w: 66, color: '#4F46E5', active: boxes.activeBox === 'c200', ok: dnlChecked && boxes.getNum('c200') === 200 },
                  { x: 500, dir: 'down', label: '÷ 100', w: 66, color: '#059669', active: boxes.activeBox === 'm4', ok: dnlChecked && boxes.getNum('m4') === 4 },
                  { x: 700, dir: 'down', label: '÷ 100', w: 66, color: '#059669', active: boxes.activeBox === 'm5', ok: dnlChecked && boxes.getNum('m5') === 5 },
                  { x: 900, dir: 'down', label: '÷ 100', w: 66, color: '#059669', active: boxes.activeBox === 'm7', ok: dnlChecked && boxes.getNum('m7') === 7 },
                ].map((st) => (
                  <g key={st.x}>
                    {/* Dashed Vertical Bridge Between Rails */}
                    <line
                      x1={st.x}
                      y1="22"
                      x2={st.x}
                      y2="88"
                      stroke={st.active ? '#2563EB' : st.color}
                      strokeWidth={st.active ? 2.5 : 1.8}
                      strokeDasharray="4 4"
                      opacity={st.active ? 0.95 : 0.6}
                    />
                    {st.dir === 'up' && (
                      <polygon points={`${st.x},21 ${st.x - 5},30 ${st.x + 5},30`} fill={st.active ? '#2563EB' : st.color} />
                    )}
                    {st.dir === 'down' && (
                      <polygon points={`${st.x},89 ${st.x - 5},80 ${st.x + 5},80`} fill={st.active ? '#2563EB' : st.color} />
                    )}

                    {/* Station Dots on Top & Bottom Rails */}
                    <circle
                      cx={st.x}
                      cy="16"
                      r={st.active ? 7 : 5.5}
                      fill={st.active ? '#2563EB' : '#4F46E5'}
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                    <circle
                      cx={st.x}
                      cy="94"
                      r={st.active ? 7 : 5.5}
                      fill={st.active ? '#2563EB' : '#059669'}
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />

                    {/* Crisp Conversion Operator Plate Centered on Bridge */}
                    <rect
                      x={st.x - st.w / 2}
                      y="43"
                      width={st.w}
                      height="24"
                      rx="6"
                      fill="#FFFFFF"
                      stroke={st.active ? '#93C5FD' : '#CBD5E1'}
                      strokeWidth="1.4"
                    />
                    <text
                      x={st.x}
                      y="59"
                      textAnchor="middle"
                      fontSize="12"
                      fontWeight="800"
                      fill={st.active ? '#1D4ED8' : st.color}
                      style={{ fontVariantNumeric: 'tabular-nums' }}
                    >
                      {st.label}
                    </text>
                  </g>
                ))}
              </svg>

              {/* Band 3: Lower Metre (m) Track Values */}
              <div className="grid grid-cols-5 items-center justify-items-center min-h-[56px]">
                <div className="px-5 py-2.5 rounded-2xl bg-emerald-600 text-white font-extrabold text-xl tabular-nums shadow-xs">
                  1 m
                </div>
                <div className="px-5 py-2.5 rounded-2xl bg-emerald-600 text-white font-extrabold text-xl tabular-nums shadow-xs">
                  2 m
                </div>

                {([
                  { key: 'm4', expected: 4 },
                  { key: 'm5', expected: 5 },
                  { key: 'm7', expected: 7 },
                ] as const).map((col) => (
                  <MultiDigitBox
                    key={col.key}
                    boxKey={col.key}
                    digits={boxes.boxDigits[col.key] ?? []}
                    isActive={boxes.activeBox === col.key}
                    isDropTarget={boxes.hoveredBox === col.key}
                    onActivate={() => boxes.setActiveBox(col.key)}
                    registerRef={(el) => { boxes.boxRefs.current[col.key] = el; }}
                    startDigitDrag={boxes.startDigitDrag}
                    isChecked={dnlChecked}
                    isCorrect={boxes.getNum(col.key) === col.expected}
                    suffix="m"
                  />
                ))}
              </div>
            </div>

            <DigitTray onStartDrag={boxes.startDigitDrag} />

            {DNL_BLANKS.every((b) => (boxes.boxDigits[b.key]?.length ?? 0) > 0) && !dnlAllRight && (
              <button
                type="button"
                onClick={() => {
                  setDnlChecked(true);
                  if (DNL_BLANKS.every((b) => boxes.getNum(b.key) === b.expected)) {
                    markDone(3);
                  }
                }}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer transition-colors"
              >
                <Check size={16} /> {tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')}
              </button>
            )}
          </div>
        </>
      )}

      {currentSlide === 4 && (
        <>
          <QuestionHeader>
            {tr(
              `Sari Shop (${qIdx + 1}/${SARI_QUESTIONS.length}): This sari is ${curQ.cm} cm long. What will it be in metres (m)?`,
              `साड़ी की दुकान (${qIdx + 1}/${SARI_QUESTIONS.length}): यह साड़ी ${curQ.cm} cm की है — मीटर (m) में कितनी होगी?`,
              `સાડીની દુકાન (${qIdx + 1}/${SARI_QUESTIONS.length}): આ સાડી ${curQ.cm} cm ની છે — મીટર (m) માં કેટલી થશે?`
            )}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-3 px-4" data-no-tap="true">
            <div className="w-full max-w-5xl grid grid-cols-12 gap-8 items-center">
              <div className="col-span-5 h-[370px] flex items-center justify-center">
                <Sari3D cmValue={curQ.cm} designIndex={qIdx} />
              </div>

              <div className="col-span-7 flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-rose-700 tabular-nums">
                    {tr(`Sari ${qIdx + 1} of ${SARI_QUESTIONS.length}`, `साड़ी ${qIdx + 1} / ${SARI_QUESTIONS.length}`, `સાડી ${qIdx + 1} / ${SARI_QUESTIONS.length}`)}
                  </span>
                  <span className="px-3.5 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-950 font-semibold text-sm inline-flex items-center gap-1.5 tabular-nums">
                    <Percent size={14} className="text-amber-700" />
                    {tr(`Discount: ${discountPct}% OFF`, `डिस्काउंट: ${discountPct}% छूट`, `ડિસ્કાઉન્ટ: ${discountPct}% છૂટ`)}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  {curQ.options.map((opt) => {
                    const isPicked = curPicked === opt;
                    const isCorrect = opt === curQ.correct;

                    let btnStyle =
                      'bg-white border-slate-200 text-slate-900 hover:border-blue-400 hover:bg-blue-50/50';
                    if (isPicked && isCorrect) {
                      btnStyle = 'bg-emerald-500 border-emerald-600 text-white';
                    } else if (isPicked && !isCorrect) {
                      btnStyle = 'bg-rose-500 border-rose-600 text-white';
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setPickedOpt((p) => ({ ...p, [curQ.id]: opt }));
                          if (opt === curQ.correct) {
                            setSolvedMap((s) => {
                              const next = { ...s, [curQ.id]: true };
                              if (Object.values(next).filter(Boolean).length === SARI_QUESTIONS.length) {
                                markDone(4);
                                markCompleted('page-2');
                              }
                              return next;
                            });
                          }
                        }}
                        className={`py-5 px-5 rounded-2xl border-2 font-bold text-2xl tabular-nums cursor-pointer transition-colors flex items-center justify-between ${btnStyle}`}
                      >
                        <span>{opt}</span>
                        {isPicked && isCorrect && <Check size={22} />}
                        {isPicked && !isCorrect && <X size={22} />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <StepDots
              total={SARI_QUESTIONS.length}
              current={qIdx}
              onSelect={setQIdx}
            />
          </div>
        </>
      )}

      <DragGhost dragDigit={boxes.dragDigit} />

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
