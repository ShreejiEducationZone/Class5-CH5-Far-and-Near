import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Check, Mountain, Scale, Shirt, X } from 'lucide-react';
import { useMascot } from '../../context/MascotContext';
import { useAppContext } from '../../context/AppContext';
import { useDoubleTapHandler } from '../../hooks/useTapNavigation';
import { useI18n } from '../../i18n/useI18n';
import { StageTopBar } from '../ui/TravelVisuals';
import {
  CartoonCalculator,
  FADE_STAGE,
  HeroStageLayout,
  LText,
} from '../ui/Chapter5Widgets';

const TOTAL_STEPS = 6;

interface CompareDiff {
  id: string;
  left: string;
  leftVal: number;
  right: string;
  rightVal: number;
  bigger: 'left' | 'right';
  diff: string;
  diffOpts: string[];
  note: LText;
}

const Q4_PAIRS: CompareDiff[] = [
  { id: '4a', left: '11 mm', leftVal: 11, right: '1 cm', rightVal: 10, bigger: 'left', diff: '1 mm', diffOpts: ['1 mm', '10 mm', '2 mm', '5 mm'], note: { en: '1 cm = 10 mm → 11 − 10 = 1 mm', hi: '1 cm = 10 mm → 11 − 10 = 1 mm', gu: '1 cm = 10 mm → 11 − 10 = 1 mm' } },
  { id: '4b', left: '26 mm', leftVal: 26, right: '2 cm', rightVal: 20, bigger: 'left', diff: '6 mm', diffOpts: ['4 mm', '6 mm', '16 mm', '24 mm'], note: { en: '2 cm = 20 mm → 26 − 20 = 6 mm', hi: '2 cm = 20 mm → 26 − 20 = 6 mm', gu: '2 cm = 20 mm → 26 − 20 = 6 mm' } },
  { id: '4c', left: '20 cm', leftVal: 200, right: '201 mm', rightVal: 201, bigger: 'right', diff: '1 mm', diffOpts: ['1 mm', '10 mm', '19 mm', '181 mm'], note: { en: '20 cm = 200 mm → 201 − 200 = 1 mm', hi: '20 cm = 200 mm → 201 − 200 = 1 mm', gu: '20 cm = 200 mm → 201 − 200 = 1 mm' } },
  { id: '4d', left: '1,020 mm', leftVal: 1020, right: '1 m', rightVal: 1000, bigger: 'left', diff: '20 mm', diffOpts: ['2 mm', '20 mm', '200 mm', '19 mm'], note: { en: '1 m = 1,000 mm → 1,020 − 1,000 = 20 mm', hi: '1 m = 1,000 mm → 1,020 − 1,000 = 20 mm', gu: '1 m = 1,000 mm → 1,020 − 1,000 = 20 mm' } },
  { id: '4e', left: '2 m', leftVal: 200, right: '245 cm', rightVal: 245, bigger: 'right', diff: '45 cm', diffOpts: ['25 cm', '45 cm', '55 cm', '243 cm'], note: { en: '2 m = 200 cm → 245 − 200 = 45 cm', hi: '2 m = 200 cm → 245 − 200 = 45 cm', gu: '2 m = 200 cm → 245 − 200 = 45 cm' } },
  { id: '4f', left: '5,678 m', leftVal: 5678, right: '6 km', rightVal: 6000, bigger: 'right', diff: '322 m', diffOpts: ['322 m', '422 m', '332 m', '5,672 m'], note: { en: '6 km = 6,000 m → 6,000 − 5,678 = 322 m', hi: '6 km = 6,000 m → 6,000 − 5,678 = 322 m', gu: '6 km = 6,000 m → 6,000 − 5,678 = 322 m' } },
  { id: '4g', left: '6 km 1,480 m', leftVal: 7480, right: '7 km 479 m', rightVal: 7479, bigger: 'left', diff: '1 m', diffOpts: ['1 m', '1,001 m', '999 m', '100 m'], note: { en: '6 km 1,480 m = 7,480 m vs 7,479 m → 1 m!', hi: '6 km 1,480 m = 7,480 m बनाम 7,479 m → 1 m!', gu: '6 km 1,480 m = 7,480 m વિરુદ્ધ 7,479 m → 1 m!' } },
];

export const Page12: React.FC = () => {
  const { setMascot, setMascotVisible, stopTimer } = useMascot();
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { tr } = useI18n();

  const [stage, setStage] = useState(0);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const [q4Idx, setQ4Idx] = useState(0);
  const [q4Choice, setQ4Choice] = useState<Record<string, 'left' | 'right'>>({});
  const [q4DiffPick, setQ4DiffPick] = useState<Record<string, string>>({});

  const [shirtPick, setShirtPick] = useState<string | null>(null);

  const [wordPicks, setWordPicks] = useState<Record<string, string>>({});

  const cur4 = Q4_PAIRS[q4Idx];
  const cur4Ok = q4Choice[cur4.id] === cur4.bigger && q4DiffPick[cur4.id] === cur4.diff;
  const shirtOk = shirtPick === '36 m';

  const w1Ok = wordPicks['q1'] === '6 m';
  const w2Ok = wordPicks['q2'] === '30 km 800 m';
  const w3Ok = wordPicks['q3'] === '4 km 950 m';
  const curWordOk = stage === 3 ? w1Ok : stage === 4 ? w2Ok : stage === 5 ? w3Ok : false;

  useEffect(() => {
    setShowClue(false);
    setShowAnswer(false);
  }, [stage, q4Idx]);

  useEffect(() => {
    stopTimer();
    if (stage === 0) {
      setMascotVisible(false);
      return;
    }
    setMascotVisible(true);
    if (stage === 1) {
      setMascot(cur4Ok ? 'dance' : 'curious', cur4Ok ? tr('Great comparison! Check (g): 6 km 1,480 m = 7,480 m is 1 m bigger!', 'बहुत बढ़िया! (g) देखो: 6 km 1,480 m = 7,480 m बड़ा है!', 'ખૂબ સરસ! (g) જુઓ: 6 km 1,480 m = 7,480 m મોટું છે!') : tr('First convert both to the same unit, pick the bigger one, then find the difference!', 'पहले दोनों को एक ही इकाई में बदलो, बड़ा चुनो, और अंतर निकालो!', 'પહેલાં બંનેને એક જ એકમમાં ફેરવો, મોટું પસંદ કરો અને તફાવત શોધો!'));
    } else if (stage === 2) {
      setMascot(shirtOk ? 'dance' : 'happy', shirtOk ? tr('20 × 1 m 80 cm = 20 m + 1,600 cm = 36 m!', '20 × 1 m 80 cm = 20 m + 16 m = 36 m!', '20 × 1 m 80 cm = 20 m + 16 m = 36 m!') : tr('Break 1 m 80 cm into m and cm, multiply both by 20, then combine!', '1 m 80 cm को अलग-अलग 20 से गुणा करके जोड़ो!', '1 m 80 cm ને અલગ અલગ 20 વડે ગુણીને ઉમેરો!'));
    } else if (stage >= 3) {
      setMascot(curWordOk ? 'dance' : 'thinking', curWordOk ? tr('Awesome! Look how clean that calculation is!', 'वाह! बिल्कुल सही उत्तर!', 'વાહ! એકદમ સાચો જવાબ!') : tr('Look at the 2D visual on the left and pick the right answer!', 'बाईं तरफ़ का चित्र देखो और सही विकल्प चुनो!', 'ડાબી બાજુનું ચિત્ર જુઓ અને સાચો વિકલ્પ પસંદ કરો!'));
    }
  }, [stage, cur4Ok, shirtOk, curWordOk, tr, setMascot, setMascotVisible, stopTimer]);

  useEffect(() => {
    if (w1Ok && w2Ok && w3Ok) markCompleted('page-12');
  }, [w1Ok, w2Ok, w3Ok, markCompleted]);

  const clueText =
    stage === 1
      ? tr(cur4.note.en, cur4.note.hi, cur4.note.gu)
      : stage === 2
        ? tr('20 × 1 m = 20 m, 20 × 80 cm = 1,600 cm = 16 m.', '20 × 1 m = 20 m, 20 × 80 cm = 1,600 cm = 16 m.', '20 × 1 m = 20 m, 20 × 80 cm = 1,600 cm = 16 m.')
        : tr('Q1: 6 m · Q2: 48 km 700 m − 17 km 900 m = 30 km 800 m · Q3: 4 km 950 m.', 'Q1: 6 m · Q2: 30 km 800 m · Q3: 4 km 950 m.', 'Q1: 6 m · Q2: 30 km 800 m · Q3: 4 km 950 m.');

  const answerText =
    stage === 1
      ? `${cur4.bigger === 'left' ? cur4.left : cur4.right} is bigger by ${cur4.diff}`
      : stage === 2
        ? '36 m'
        : 'Q1: 6 m · Q2: 30 km 800 m · Q3: 4 km 950 m';

  const next = () => {
    if (stage < TOTAL_STEPS - 1) setStage((s) => s + 1);
    else {
      markCompleted('page-12');
      nextTopic();
    }
  };

  const back = () => {
    if (stage > 0) setStage((s) => s - 1);
    else prevTopic();
  };

  const tapHandler = useDoubleTapHandler(
    () => next(),
    () => back()
  );

  if (stage === 0) {
    return (
      <div onClick={tapHandler} className="w-full h-full select-none">
        <HeroStageLayout
          imageSrc="/images/vivek-express.jpg"
          imageAlt="Comparing lengths, multiplying, and Gulmarg Gondola"
          badgeIcon={<Mountain size={15} />}
          badgeText={tr('Page 10 · Compare, Multiply & Trips', 'पेज 10 · तुलना, गुणा और यात्राएँ', 'પાનું 10 · સરખામણી, ગુણાકાર અને મુસાફરી')}
          badgeClass="bg-indigo-100/95 text-indigo-950"
          heroTitle={tr('Compare, Multiply & Real-World Trips!', 'तुलना, गुणा और असली यात्राओं के सवाल!', 'સરખામણી, ગુણાકાર અને મુસાફરીના દાખલા!')}
          heroSubText={tr(
            'Pick the bigger length, multiply cloth for 20 shirts, and solve Rani’s ribbon, Bhopal–Sanchi, and Gulmarg Gondola!',
            'बड़ी लंबाई पहचानो, 20 शर्ट का कपड़ा गुणा करो, और रानी का रिबन, भोपाल–साँची व गुलमर्ग गोंडोला हल करो!',
            'મોટી લંબાઈ ઓળખો, 20 શર્ટનું કાપડ ગુણો, અને રાનીની રિબન, ભોપાલ–સાંચી તથા ગુલમર્ગ ગોંડોલા ઉકેલો!'
          )}
          totalSteps={TOTAL_STEPS}
          stage={stage}
          onBack={back}
          onNext={next}
        />
      </div>
    );
  }

  return (
    <div onClick={tapHandler} className="w-full h-full flex flex-col justify-between px-5 sm:px-10 lg:px-14 py-5 select-none overflow-y-auto">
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
      />

      <AnimatePresence mode="wait">
        <motion.div key={stage} {...FADE_STAGE} className="flex-1 flex flex-col items-center justify-center py-2 max-w-5xl w-full mx-auto">
          {stage === 1 && (() => {
            const maxV = Math.max(cur4.leftVal, cur4.rightVal);
            const leftPct = Math.round((cur4.leftVal / maxV) * 100);
            const rightPct = Math.round((cur4.rightVal / maxV) * 100);
            const bigPick = q4Choice[cur4.id];
            const diffPick = q4DiffPick[cur4.id];

            return (
              <div className="w-full flex flex-col items-center gap-4" onClick={(e) => e.stopPropagation()}>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-2">
                  <Scale size={24} className="text-indigo-600" /> {tr('Q4. Tap the Bigger Length & Difference (a)–(g)', 'प्र.4 बड़ी लंबाई और अंतर चुनो (a)–(g)', 'પ્ર.4 મોટી લંબાઈ અને તફાવત પસંદ કરો (a)–(g)')}
                </h2>
                <div className="flex flex-wrap justify-center gap-2">
                  {Q4_PAIRS.map((p, i) => {
                    const solved = q4Choice[p.id] === p.bigger && q4DiffPick[p.id] === p.diff;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setQ4Idx(i)}
                        className={`px-4 py-1.5 rounded-full text-sm font-black border-2 cursor-pointer ${
                          q4Idx === i ? 'bg-indigo-600 border-indigo-800 text-white' : solved ? 'bg-emerald-100 border-emerald-400 text-emerald-900' : 'bg-white border-slate-300 text-slate-700'
                        }`}
                      >
                        {solved ? '✓ ' : ''}({String.fromCharCode(97 + i)})
                      </button>
                    );
                  })}
                </div>

                <div className="w-full max-w-3xl space-y-5 pt-2">
                  {/* Step 1: Pick Bigger Length with Visual Proportional Bars */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {(['left', 'right'] as const).map((side) => {
                      const label = side === 'left' ? cur4.left : cur4.right;
                      const pct = side === 'left' ? leftPct : rightPct;
                      const picked = bigPick === side;
                      const isRight = cur4.bigger === side;
                      return (
                        <button
                          key={side}
                          type="button"
                          onClick={() => setQ4Choice((p) => ({ ...p, [cur4.id]: side }))}
                          className={`p-5 rounded-3xl border-2 border-b-4 text-left cursor-pointer transition space-y-3 ${
                            picked && isRight
                              ? 'bg-emerald-500 border-emerald-700 text-white shadow-lg'
                              : picked && !isRight
                                ? 'bg-rose-500 border-rose-700 text-white shadow-lg'
                                : 'bg-white border-slate-300 text-slate-900 hover:border-indigo-500'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-2xl sm:text-3xl font-black">{label}</span>
                            {picked && isRight && <Check size={24} />}
                            {picked && !isRight && <X size={24} />}
                          </div>
                          <div className="w-full h-3.5 rounded-full bg-black/10 overflow-hidden">
                            <div className={`h-full rounded-full ${picked ? 'bg-white/80' : side === 'left' ? 'bg-indigo-500' : 'bg-amber-500'}`} style={{ width: `${pct}%` }} />
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Step 2: Pick Difference (4 Clean MCQ Chips) */}
                  <div className="space-y-2 text-center">
                    <div className="font-black text-slate-700">{tr('Difference:', 'अंतर:', 'તફાવત:')}</div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {cur4.diffOpts.map((opt) => {
                        const picked = diffPick === opt;
                        const isRight = opt === cur4.diff;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setQ4DiffPick((p) => ({ ...p, [cur4.id]: opt }))}
                            className={`py-3.5 px-4 rounded-2xl border-2 border-b-4 font-black text-lg cursor-pointer transition flex items-center justify-center gap-1.5 ${
                              picked && isRight
                                ? 'bg-emerald-500 border-emerald-700 text-white shadow-md'
                                : picked && !isRight
                                  ? 'bg-rose-500 border-rose-700 text-white shadow-md'
                                  : 'bg-white border-slate-300 text-slate-900 hover:border-indigo-500'
                            }`}
                          >
                            <span>{opt}</span>
                            {picked && isRight && <Check size={18} />}
                            {picked && !isRight && <X size={18} />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {cur4Ok && (
                    <div className="flex flex-wrap items-center justify-center gap-3">
                      <span className="px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-900 font-black text-sm">{tr(cur4.note.en, cur4.note.hi, cur4.note.gu)}</span>
                      {q4Idx < Q4_PAIRS.length - 1 && (
                        <button type="button" onClick={() => setQ4Idx((i) => i + 1)} className="px-5 py-2 rounded-full bg-indigo-600 text-white font-black text-sm cursor-pointer inline-flex items-center gap-1">
                          {tr('Next', 'अगला', 'આગળ')} <ArrowRight size={15} />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {stage === 2 && (
            <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center" onClick={(e) => e.stopPropagation()}>
              {/* Left: Clean Box-Free 2D Shirt & Cloth Roll Visual */}
              <div className="lg:col-span-6 flex flex-col items-center justify-center">
                <svg viewBox="0 0 420 260" className="w-full max-w-[430px] overflow-visible">
                  {/* Cloth roll unwinding */}
                  <rect x="30" y="176" width="350" height="28" rx="14" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.5" />
                  <motion.rect
                    x="30"
                    y="176"
                    width="350"
                    height="28"
                    rx="14"
                    fill="#38bdf8"
                    initial={{ width: 70 }}
                    animate={{ width: shirtOk ? 350 : 190 }}
                    transition={{ duration: 0.6 }}
                  />
                  {/* Fabric roll end */}
                  <ellipse cx="38" cy="190" rx="12" ry="18" fill="#0284c7" />
                  <ellipse cx="38" cy="190" rx="5" ry="9" fill="#bae6fd" />
                  {/* Ruler tick marks on cloth */}
                  {[80, 140, 200, 260, 320].map((tx) => (
                    <line key={tx} x1={tx} y1="176" x2={tx} y2="188" stroke="#0369a1" strokeWidth="2" />
                  ))}
                  <text x="205" y="228" textAnchor="middle" className="fill-sky-900 font-black text-[15px]">
                    1 m 80 cm × 20 {tr('shirts', 'शर्ट', 'શર્ટ')} = {shirtOk ? '36 m' : '? m'}
                  </text>

                  {/* Single Shirt Illustration */}
                  <g transform="translate(88, 22)">
                    <path
                      d="M42 18 L72 6 L96 24 L120 6 L150 18 L172 56 L146 70 L138 52 L138 128 L54 128 L54 52 L46 70 L20 56 Z"
                      fill="#6366f1"
                      stroke="#312e81"
                      strokeWidth="3"
                      strokeLinejoin="round"
                    />
                    <path d="M72 6 L96 34 L120 6" fill="#eef2ff" stroke="#312e81" strokeWidth="2.5" strokeLinejoin="round" />
                    <circle cx="96" cy="54" r="3.5" fill="#fff" />
                    <circle cx="96" cy="76" r="3.5" fill="#fff" />
                    <circle cx="96" cy="98" r="3.5" fill="#fff" />
                    <text x="96" y="150" textAnchor="middle" className="fill-indigo-900 font-black text-[13px]">
                      1 {tr('Shirt', 'शर्ट', 'શર્ટ')} = 1 m 80 cm
                    </text>
                  </g>

                  {/* × 20 Multiplier Badge */}
                  <motion.g
                    animate={{ scale: shirtOk ? [1, 1.08, 1] : 1 }}
                    transition={{ duration: 0.45 }}
                    transform="translate(278, 52)"
                  >
                    <circle cx="48" cy="48" r="42" fill="#fef3c7" stroke="#f59e0b" strokeWidth="3.5" />
                    <text x="48" y="45" textAnchor="middle" className="fill-amber-900 font-black text-[24px]">× 20</text>
                    <text x="48" y="66" textAnchor="middle" className="fill-amber-800 font-extrabold text-[12px]">{tr('Shirts', 'शर्ट', 'શર્ટ')}</text>
                  </motion.g>
                </svg>
              </div>

              {/* Right: Clean Question, 4 MCQ Options & Post-Answer Method Breakdown */}
              <div className="lg:col-span-6 flex flex-col gap-5">
                <div className="inline-flex w-fit items-center gap-1.5 px-4 py-1.5 rounded-full bg-sky-100 text-sky-900 text-xs font-extrabold">
                  <Shirt size={14} /> {tr('Multiplying Lengths', 'लंबाई का गुणा', 'લંબાઈનો ગુણાકાર')}
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-snug">
                  {tr('1 shirt needs 1 m 80 cm cloth. How much cloth is needed for 20 shirts?', '1 शर्ट के लिए 1 m 80 cm कपड़ा लगता है। 20 शर्ट के लिए कितना कपड़ा लगेगा?', '1 શર્ટ માટે 1 m 80 cm કાપડ જોઈએ. 20 શર્ટ માટે કેટલું કાપડ જોઈએ?')}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {['20 m 80 cm', '36 m', '26 m', '3,600 m'].map((opt) => {
                    const isPicked = shirtPick === opt;
                    const isCorrect = opt === '36 m';
                    let style = 'bg-white border-slate-300 text-slate-900 hover:border-indigo-500';
                    if (isPicked && isCorrect) style = 'bg-emerald-500 border-emerald-700 text-white shadow-lg';
                    else if (isPicked && !isCorrect) style = 'bg-rose-500 border-rose-700 text-white shadow-lg';

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setShirtPick(opt)}
                        className={`py-4 px-5 rounded-2xl border-2 border-b-4 font-black text-xl cursor-pointer transition flex items-center justify-between ${style}`}
                      >
                        <span>{opt}</span>
                        {isPicked && isCorrect && <Check size={22} />}
                        {isPicked && !isCorrect && <X size={22} />}
                      </button>
                    );
                  })}
                </div>

                {(shirtOk || showAnswer) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm font-bold">
                    <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200 space-y-1">
                      <div className="text-[11px] font-black uppercase text-sky-700">{tr('Method 1: Break into m & cm', 'तरीका 1: m और cm में तोड़ें', 'રીત 1: m અને cm છૂટા પાડો')}</div>
                      <div>20 × 1 m = 20 m · 20 × 80 cm = 1,600 cm = 16 m → <span className="font-black text-sky-900">36 m</span></div>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 space-y-1">
                      <div className="text-[11px] font-black uppercase text-amber-700">{tr('Method 2: Convert to cm', 'तरीका 2: cm में बदलकर गुणा', 'રીત 2: cm માં ફેરવી ગુણો')}</div>
                      <div>1 m 80 cm = 180 cm · 20 × 180 cm = 3,600 cm = <span className="font-black text-amber-900">36 m</span></div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STAGES 3, 4, 5: Clean 2D Visual Word Problems with 4 Crisp MCQ Options */}
          {stage >= 3 && (() => {
            const configs = {
              3: {
                id: 'q1',
                badge: tr('Question 1 · Rani’s Ribbon', 'प्रश्न 1 · रानी का रिबन', 'પ્રશ્ન 1 · રાનીની રિબન'),
                prompt: tr('Rani has two red ribbon rolls: 3 m 75 cm and 2 m 25 cm. How much ribbon does she have in total?', 'रानी के पास 3 m 75 cm और 2 m 25 cm के दो लाल रिबन हैं। उसके पास कुल कितना रिबन है?', 'રાની પાસે 3 m 75 cm અને 2 m 25 cm ની બે લાલ રિબન છે. કુલ કેટલી રિબન છે?'),
                options: ['5 m', '6 m', '5 m 50 cm', '6 m 25 cm'],
                correct: '6 m',
              },
              4: {
                id: 'q2',
                badge: tr('Question 2 · Bhopal to Sanchi', 'प्रश्न 2 · भोपाल से साँची', 'પ્રશ્ન 2 · ભોપાલથી સાંચી'),
                prompt: tr('Bhopal to Sanchi is 48 km 700 m. Bhadbhada Ghat waterfall is 17 km 900 m from Bhopal. How far is Sanchi from the waterfall?', 'भोपाल से साँची 48 km 700 m है। भदभदा घाट झरना भोपाल से 17 km 900 m दूर है। झरने से साँची कितनी दूर है?', 'ભોપાલથી સાંચી 48 km 700 m છે. ભદભદા ઘાટ ધોધ ભોપાલથી 17 km 900 m દૂર છે. ધોધથી સાંચી કેટલું દૂર?'),
                options: ['30 km 800 m', '31 km 200 m', '30 km 200 m', '66 km 600 m'],
                correct: '30 km 800 m',
              },
              5: {
                id: 'q3',
                badge: tr('Question 3 · Gulmarg Gondola', 'प्रश्न 3 · गुलमर्ग गोंडोला', 'પ્રશ્ન 3 · ગુલમર્ગ ગોંડોલા'),
                prompt: tr('Gulmarg Gondola covers 2 km 300 m in Section 1 and 2 km 650 m in Section 2. What is the total distance?', 'गुलमर्ग गोंडोला पहले भाग में 2 km 300 m और दूसरे भाग में 2 km 650 m चलती है। कुल दूरी कितनी है?', 'ગુલમર્ગ ગોંડોલા પહેલા ભાગમાં 2 km 300 m અને બીજામાં 2 km 650 m જાય છે. કુલ અંતર કેટલું?'),
                options: ['4 km 850 m', '4 km 950 m', '5 km 50 m', '3 km 950 m'],
                correct: '4 km 950 m',
              },
            } as const;
            const cfg = configs[stage as 3 | 4 | 5];
            const picked = wordPicks[cfg.id];

            return (
              <div className="w-full max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                {/* Left: Clean Box-Free 2D Visual */}
                <div className="md:col-span-5 h-[280px] sm:h-[360px] flex items-center justify-center">
                  {stage === 3 && (
                    <svg viewBox="0 0 340 260" className="w-full h-full max-h-[340px] overflow-visible drop-shadow-sm">
                      {/* Roll 1 */}
                      <circle cx="70" cy="78" r="34" fill="#EF4444" stroke="#991B1B" strokeWidth="4" />
                      <circle cx="70" cy="78" r="12" fill="#FEE2E2" />
                      <motion.rect animate={{ width: [110, 175, 110] }} transition={{ duration: 3, repeat: Infinity }} x="92" y="88" height="22" rx="6" fill="#F87171" stroke="#B91C1C" strokeWidth="2.5" />
                      <text x="175" y="72" textAnchor="middle" fontSize="15" fontWeight="900" fill="#991B1B">3 m 75 cm</text>
                      {/* Roll 2 */}
                      <circle cx="70" cy="182" r="30" fill="#E11D48" stroke="#9F1239" strokeWidth="4" />
                      <circle cx="70" cy="182" r="10" fill="#FFE4E6" />
                      <motion.rect animate={{ width: [85, 130, 85] }} transition={{ duration: 3, repeat: Infinity }} x="92" y="190" height="22" rx="6" fill="#FB7185" stroke="#BE123C" strokeWidth="2.5" />
                      <text x="160" y="176" textAnchor="middle" fontSize="15" fontWeight="900" fill="#9F1239">2 m 25 cm</text>
                    </svg>
                  )}

                  {stage === 4 && (
                    <svg viewBox="0 0 340 260" className="w-full h-full max-h-[340px] overflow-visible drop-shadow-sm">
                      <line x1="36" y1="130" x2="304" y2="130" stroke="#94A3B8" strokeWidth="10" strokeLinecap="round" />
                      <line x1="36" y1="130" x2="304" y2="130" stroke="#FFFFFF" strokeWidth="2.5" strokeDasharray="8 6" />
                      <circle cx="44" cy="130" r="14" fill="#4F46E5" />
                      <text x="44" y="168" textAnchor="middle" fontSize="13" fontWeight="900" fill="#1E293B">Bhopal</text>
                      <text x="44" y="184" textAnchor="middle" fontSize="11" fontWeight="800" fill="#64748B">0 km</text>
                      <circle cx="145" cy="130" r="14" fill="#0EA5E9" />
                      <text x="145" y="102" textAnchor="middle" fontSize="13" fontWeight="900" fill="#0369A1">💧 Waterfall</text>
                      <text x="145" y="168" textAnchor="middle" fontSize="12" fontWeight="900" fill="#0284C7">17 km 900 m</text>
                      <circle cx="292" cy="130" r="14" fill="#10B981" />
                      <text x="292" y="168" textAnchor="middle" fontSize="13" fontWeight="900" fill="#047857">Sanchi</text>
                      <text x="292" y="184" textAnchor="middle" fontSize="12" fontWeight="900" fill="#059669">48 km 700 m</text>
                    </svg>
                  )}

                  {stage === 5 && (
                    <svg viewBox="0 0 340 260" className="w-full h-full max-h-[340px] overflow-visible drop-shadow-sm">
                      {/* Snowy Mountains */}
                      <polygon points="10,240 110,80 210,240" fill="#CBD5E1" />
                      <polygon points="140,240 245,45 340,240" fill="#94A3B8" />
                      <polygon points="222,92 245,45 268,92 254,84 245,96 236,84" fill="#FFFFFF" />
                      {/* Cable Wire */}
                      <line x1="30" y1="190" x2="290" y2="55" stroke="#1E293B" strokeWidth="4" />
                      {/* Animated Gondola Cabin */}
                      <motion.g animate={{ x: [0, 120, 0], y: [0, -62, 0] }} transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}>
                        <line x1="90" y1="158" x2="90" y2="178" stroke="#0F172A" strokeWidth="3" />
                        <rect x="70" y="178" width="40" height="30" rx="8" fill="#F59E0B" stroke="#B45309" strokeWidth="3" />
                        <rect x="77" y="184" width="26" height="12" rx="3" fill="#E0F2FE" />
                      </motion.g>
                      <text x="85" y="246" fontSize="13" fontWeight="900" fill="#0F172A">Sec 1: 2 km 300 m + Sec 2: 2 km 650 m</text>
                    </svg>
                  )}
                </div>

                {/* Right: Plain Question + 4 Clean MCQ Options */}
                <div className="md:col-span-7 flex flex-col gap-5" onClick={(e) => e.stopPropagation()}>
                  <span className="self-start px-4 py-1.5 rounded-full bg-indigo-100 text-indigo-800 font-black text-sm">
                    {cfg.badge}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-snug">
                    {cfg.prompt}
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {cfg.options.map((opt) => {
                      const isPicked = picked === opt;
                      const isCorrect = opt === cfg.correct;
                      let style = 'bg-white border-slate-300 text-slate-900 hover:border-indigo-500 hover:bg-indigo-50/40';
                      if (isPicked && isCorrect) style = 'bg-emerald-500 border-emerald-700 text-white shadow-lg scale-[1.02]';
                      else if (isPicked && !isCorrect) style = 'bg-rose-500 border-rose-700 text-white shadow-lg';

                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setWordPicks((p) => ({ ...p, [cfg.id]: opt }))}
                          className={`py-4 px-5 rounded-2xl border-2 border-b-4 font-black text-xl cursor-pointer transition flex items-center justify-between ${style}`}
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
            );
          })()}

        </motion.div>
      </AnimatePresence>
    </div>
  );
};

