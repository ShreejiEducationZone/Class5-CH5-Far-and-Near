import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Check, Landmark, Scale, X } from 'lucide-react';
import { useMascot } from '../../context/MascotContext';
import { useAppContext } from '../../context/AppContext';
import { useDoubleTapHandler } from '../../hooks/useTapNavigation';
import { pick, useI18n } from '../../i18n/useI18n';
import { StageTopBar } from '../ui/TravelVisuals';
import { FADE_STAGE, HeroStageLayout, LText } from '../ui/Chapter5Widgets';

// 0: Hero
// 1: Ritika's Animated Rod Duel (a..e)
// 2: Interactive 6-Statue Skyline Explorer
// 3..6: 4 Clean Statue MCQ Stages (2a, 2b, 2c, 2d) — Left: Big 2D Statues, Right: Plain Question + 4 MCQs
const TOTAL_STEPS = 7;

interface RodProblem {
  id: string;
  label: string;
  leftText: string;
  leftCm: number;
  leftSplit: string;
  rightText: string;
  rightCm: number;
  rightSplit: string;
  ans: '<' | '=' | '>';
  why: LText;
}

const ROD_PROBLEMS: RodProblem[] = [
  {
    id: 'a',
    label: '(a)',
    leftText: '456 cm',
    leftCm: 456,
    leftSplit: '456 cm',
    rightText: '5 m',
    rightCm: 500,
    rightSplit: '500 cm',
    ans: '<',
    why: {
      en: '5 m = 500 cm. Since 456 cm is shorter than 500 cm, 456 cm < 5 m!',
      hi: '5 m = 500 cm होता है। 456 cm, 500 cm से छोटा है, इसलिए 456 cm < 5 m!',
      gu: '5 m = 500 cm થાય. 456 cm એ 500 cm કરતાં નાનું છે, એટલે 456 cm < 5 m!',
    },
  },
  {
    id: 'b',
    label: '(b)',
    leftText: '55 cm + 200 cm',
    leftCm: 255,
    leftSplit: '255 cm',
    rightText: '200 cm + 54 cm',
    rightCm: 254,
    rightSplit: '254 cm',
    ans: '>',
    why: {
      en: '255 cm is 1 cm longer than 254 cm, so >!',
      hi: '255 cm, 254 cm से 1 cm बड़ा है, इसलिए >!',
      gu: '255 cm એ 254 cm કરતાં 1 cm મોટું છે, એટલે >!',
    },
  },
  {
    id: 'c',
    label: '(c)',
    leftText: '6 m 5 cm',
    leftCm: 605,
    leftSplit: '605 cm',
    rightText: '6 m 50 cm',
    rightCm: 650,
    rightSplit: '650 cm',
    ans: '<',
    why: {
      en: '6 m 5 cm = 605 cm, while 6 m 50 cm = 650 cm → 605 < 650!',
      hi: '6 m 5 cm = 605 cm और 6 m 50 cm = 650 cm → 605 < 650!',
      gu: '6 m 5 cm = 605 cm અને 6 m 50 cm = 650 cm → 605 < 650!',
    },
  },
  {
    id: 'd',
    label: '(d)',
    leftText: '2 m 150 cm',
    leftCm: 350,
    leftSplit: '200 + 150 = 350 cm',
    rightText: '3 m 50 cm',
    rightCm: 350,
    rightSplit: '300 + 50 = 350 cm',
    ans: '=',
    why: {
      en: 'Both equal 350 cm! Twin rods → =!',
      hi: 'दोनों बराबर 350 cm हैं! एक जैसी लंबाई → =!',
      gu: 'બંને સરખા 350 cm છે! સરખી લંબાઈ → =!',
    },
  },
  {
    id: 'e',
    label: '(e)',
    leftText: '238 cm',
    leftCm: 238,
    leftSplit: '238 cm',
    rightText: '138 cm + 1 m',
    rightCm: 238,
    rightSplit: '138 + 100 = 238 cm',
    ans: '=',
    why: {
      en: '1 m = 100 cm, so 138 + 100 = 238 cm! Both are equal (=)!',
      hi: '1 m = 100 cm, तो 138 + 100 = 238 cm! दोनों बराबर (=)!',
      gu: '1 m = 100 cm, એટલે 138 + 100 = 238 cm! બંને સરખા (=)!',
    },
  },
];

interface StatueInfo {
  id: string;
  name: LText;
  country: string;
  height: number;
  color: string;
  emoji: string;
}

const STATUES: StatueInfo[] = [
  { id: 'unity', name: { en: 'Statue of Unity', hi: 'स्टैच्यू ऑफ़ यूनिटी', gu: 'સ્ટેચ્યુ ઓફ યુનિટી' }, country: 'India', height: 182, color: 'from-amber-500 to-orange-600', emoji: '🗽' },
  { id: 'buddha', name: { en: 'Spring Temple Buddha', hi: 'स्प्रिंग टेम्पल बुद्ध', gu: 'સ્પ્રિંગ ટેમ્પલ બુદ્ધ' }, country: 'China', height: 128, color: 'from-yellow-500 to-amber-600', emoji: '🧘' },
  { id: 'guanyin', name: { en: 'Guanyin of Nanshan', hi: 'गुआनयिन ऑफ़ नानशान', gu: 'ગુઆનયિન ઓફ નાનશાન' }, country: 'China', height: 108, color: 'from-teal-500 to-emerald-600', emoji: '🕊️' },
  { id: 'liberty', name: { en: 'Statue of Liberty', hi: 'स्टैच्यू ऑफ़ लिबर्टी', gu: 'સ્ટેચ્યુ ઓફ લિબર્ટી' }, country: 'USA', height: 93, color: 'from-emerald-500 to-teal-600', emoji: '🗽' },
  { id: 'motherland', name: { en: 'The Motherland Calls', hi: 'द मदरलैंड कॉल्स', gu: 'ધ મધરલેન્ડ કોલ્સ' }, country: 'Russia', height: 91, color: 'from-sky-500 to-indigo-600', emoji: '⚔️' },
  { id: 'christ', name: { en: 'Christ the Redeemer', hi: 'क्राइस्ट द रिडीमर', gu: 'ક્રાઇસ્ટ ધ રિડીમર' }, country: 'Brazil', height: 38, color: 'from-slate-500 to-slate-700', emoji: '✝️' },
];

interface StatueMCQ {
  id: 'a' | 'b' | 'c' | 'd';
  question: LText;
  options: string[];
  correct: string;
  why: LText;
  leftStatueId: string;
  rightStatueId: string;
  doubled?: boolean;
}

const STATUE_MCQS: StatueMCQ[] = [
  {
    id: 'a',
    question: {
      en: 'What is the difference between the height of the tallest statue in the world and the Statue of Liberty?',
      hi: 'दुनिया की सबसे ऊँची मूर्ति (182 m) और स्टैच्यू ऑफ़ लिबर्टी (93 m) की ऊँचाई में कितना अंतर है?',
      gu: 'દુનિયાની સૌથી ઊંચી પ્રતિમા (182 m) અને સ્ટેચ્યુ ઓફ લિબર્ટી (93 m) ની ઊંચાઈમાં કેટલો તફાવત છે?',
    },
    options: ['89 m', '99 m', '79 m', '91 m'],
    correct: '89 m',
    why: {
      en: '182 m − 93 m = 89 m!',
      hi: '182 m − 93 m = 89 m!',
      gu: '182 m − 93 m = 89 m!',
    },
    leftStatueId: 'unity',
    rightStatueId: 'liberty',
  },
  {
    id: 'b',
    question: {
      en: 'Identify the statues whose heights have the least difference.',
      hi: 'उन मूर्तियों की पहचान करें जिनकी ऊँचाई में सबसे कम अंतर है।',
      gu: 'એવી પ્રતિમાઓ ઓળખો જેમની ઊંચાઈમાં સૌથી ઓછો તફાવત છે.',
    },
    options: [
      'Statue of Liberty (93 m) & The Motherland Calls (91 m)',
      'Spring Temple Buddha (128 m) & Guanyin (108 m)',
      'Statue of Unity (182 m) & Spring Temple Buddha (128 m)',
      'The Motherland Calls (91 m) & Christ the Redeemer (38 m)',
    ],
    correct: 'Statue of Liberty (93 m) & The Motherland Calls (91 m)',
    why: {
      en: '93 m − 91 m = only 2 m difference — the smallest gap!',
      hi: '93 m − 91 m = केवल 2 m का अंतर — सबसे कम!',
      gu: '93 m − 91 m = માત્ર 2 m નો તફાવત — સૌથી ઓછો!',
    },
    leftStatueId: 'liberty',
    rightStatueId: 'motherland',
  },
  {
    id: 'c',
    question: {
      en: 'Identify the statues whose heights have the largest difference.',
      hi: 'उन मूर्तियों की पहचान करें जिनकी ऊँचाई में सबसे ज़्यादा अंतर है।',
      gu: 'એવી પ્રતિમાઓ ઓળખો જેમની ઊંચાઈમાં સૌથી વધુ તફાવત છે.',
    },
    options: [
      'Statue of Unity (182 m) & Statue of Liberty (93 m)',
      'Statue of Unity (182 m) & Christ the Redeemer (38 m)',
      'Spring Temple Buddha (128 m) & Christ the Redeemer (38 m)',
      'Guanyin of Nanshan (108 m) & Christ the Redeemer (38 m)',
    ],
    correct: 'Statue of Unity (182 m) & Christ the Redeemer (38 m)',
    why: {
      en: 'Tallest (182 m) minus Shortest (38 m) = 144 m — the largest difference!',
      hi: 'सबसे ऊँची (182 m) − सबसे छोटी (38 m) = 144 m — सबसे बड़ा अंतर!',
      gu: 'સૌથી ઊંચી (182 m) − સૌથી નાની (38 m) = 144 m — સૌથી મોટો તફાવત!',
    },
    leftStatueId: 'unity',
    rightStatueId: 'christ',
  },
  {
    id: 'd',
    question: {
      en: 'The height of which statue will be equal to the height of the Statue of Unity, if it is doubled?',
      hi: 'किस मूर्ति की ऊँचाई को दोगुना करने पर वह स्टैच्यू ऑफ़ यूनिटी (182 m) के बराबर होगी?',
      gu: 'કઈ પ્રતિમાની ઊંચાઈ બમણી કરવાથી તે સ્ટેચ્યુ ઓફ યુનિટી (182 m) જેટલી થશે?',
    },
    options: [
      'Statue of Liberty (93 m)',
      'The Motherland Calls (91 m)',
      'Guanyin of Nanshan (108 m)',
      'Christ the Redeemer (38 m)',
    ],
    correct: 'The Motherland Calls (91 m)',
    why: {
      en: '91 m × 2 = 182 m (Statue of Unity)!',
      hi: '91 m × 2 = 182 m (स्टैच्यू ऑफ़ यूनिटी)!',
      gu: '91 m × 2 = 182 m (સ્ટેચ્યુ ઓફ યુનિટી)!',
    },
    leftStatueId: 'unity',
    rightStatueId: 'motherland',
    doubled: true,
  },
];

const StatuePairVisual: React.FC<{ leftId: string; rightId: string; doubled?: boolean; lang: 'en' | 'hi' | 'gu' }> = ({
  leftId,
  rightId,
  doubled,
  lang,
}) => {
  const left = STATUES.find((s) => s.id === leftId) ?? STATUES[0];
  const right = STATUES.find((s) => s.id === rightId) ?? STATUES[3];

  const renderTower = (st: StatueInfo, showDouble: boolean) => {
    const hVal = showDouble ? st.height * 2 : st.height;
    const pct = Math.max(22, Math.min(100, (hVal / 182) * 100));
    return (
      <div className="flex-1 h-full flex flex-col items-center justify-end gap-2">
        <div className="px-3.5 py-1 rounded-full bg-white border-2 border-slate-300 font-black text-slate-900 text-base sm:text-lg shadow-xs">
          {showDouble ? `${st.height} m × 2 = ${hVal} m` : `${st.height} m`}
        </div>
        <motion.div
          key={`${st.id}-${showDouble}`}
          initial={{ height: 24 }}
          animate={{ height: `${pct * 0.72}%` }}
          transition={{ type: 'spring', stiffness: 120 }}
          className={`w-24 sm:w-28 rounded-t-3xl bg-gradient-to-t ${st.color} shadow-lg flex flex-col items-center justify-start pt-4 text-white`}
        >
          <span className="text-4xl sm:text-5xl drop-shadow">{st.emoji}</span>
        </motion.div>
        <div className="text-center">
          <div className="font-black text-slate-900 text-sm sm:text-base leading-tight">
            {pick(lang, st.name.en, st.name.hi, st.name.gu)}
          </div>
          <div className="text-xs font-bold text-slate-500">{st.country}</div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full h-[320px] sm:h-[400px] flex items-end justify-center gap-6 sm:gap-10 px-4 pb-2 border-b-4 border-amber-700/35">
      {renderTower(left, false)}
      {renderTower(right, !!doubled)}
    </div>
  );
};

export const Page3: React.FC = () => {
  const { setMascot, setMascotVisible, stopTimer } = useMascot();
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { tr, lang } = useI18n();

  const [stage, setStage] = useState(0);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  // Stage 1: Rod Duel
  const [rodIdx, setRodIdx] = useState(0);
  const [rodPicks, setRodPicks] = useState<Record<string, '<' | '=' | '>'>>({});
  const [showCmBars, setShowCmBars] = useState(true);

  // Stage 2: Interactive Skyline Explorer
  const [pickedStatues, setPickedStatues] = useState<string[]>(['unity', 'liberty']);
  const [doubleTestId, setDoubleTestId] = useState<string | null>(null);

  // Stages 3..6: 4 Clean Statue MCQ Stages
  const [mcqPicks, setMcqPicks] = useState<Record<string, string>>({});

  const curRod = ROD_PROBLEMS[rodIdx];
  const curRodPicked = rodPicks[curRod.id];
  const curRodOk = curRodPicked === curRod.ans;
  const allRodsOk = ROD_PROBLEMS.every((r) => rodPicks[r.id] === r.ans);

  const curMcq = stage >= 3 && stage <= 6 ? STATUE_MCQS[stage - 3] : null;
  const curMcqPicked = curMcq ? mcqPicks[curMcq.id] : undefined;
  const curMcqOk = curMcq ? curMcqPicked === curMcq.correct : false;

  useEffect(() => {
    setShowClue(false);
    setShowAnswer(false);
  }, [stage]);

  useEffect(() => {
    stopTimer();
    if (stage === 0) {
      setMascotVisible(false);
      return;
    }
    setMascotVisible(true);
    if (stage === 1) {
      setMascot(
        allRodsOk ? 'dance' : curRodOk ? 'happy' : 'curious',
        allRodsOk
          ? tr('All 5 rods compared! You are a length-duel champion!', 'सभी 5 छड़ें बिल्कुल सही मिलाईं! शाबाश!', 'બધી 5 લાકડીઓ સાચી સરખાવી! શાબાશ!')
          : curRodOk
            ? pick(lang, curRod.why.en, curRod.why.hi, curRod.why.gu)
            : tr('Look at the two colourful rods! Pick <, =, or > in the middle!', 'दोनों रंगीन छड़ों की लंबाई देखो! बीच में <, =, या > चुनो!', 'બંને રંગીન લાકડીની લંબાઈ જુઓ! વચ્ચે <, =, કે > પસંદ કરો!')
      );
    } else if (stage === 2) {
      setMascot('happy', tr('Tap any TWO statues to compare their heights, or tap "×2" to see which doubles to 182 m!', 'किन्हीं दो मूर्तियों पर टैप करके ऊँचाई का अंतर देखो, या "×2" दबाओ!', 'કોઈપણ બે પ્રતિમા પર ટૅપ કરી ઊંચાઈનો તફાવત જુઓ, અથવા "×2" દબાવો!'));
    } else if (curMcq) {
      setMascot(
        curMcqOk ? 'dance' : curMcqPicked ? 'thinking' : 'curious',
        curMcqOk
          ? pick(lang, curMcq.why.en, curMcq.why.hi, curMcq.why.gu)
          : tr('Compare the two statues on the left and pick the right answer!', 'बाईं तरफ़ दोनों मूर्तियों को देखो और सही विकल्प चुनो!', 'ડાબી બાજુ બંને પ્રતિમાઓ જુઓ અને સાચો વિકલ્પ પસંદ કરો!')
      );
    }
  }, [stage, allRodsOk, curRodOk, curRod, curMcq, curMcqOk, curMcqPicked, tr, lang, setMascot, setMascotVisible, stopTimer]);

  useEffect(() => {
    if (stage === 6 && curMcqOk) {
      markCompleted('page-3');
    }
  }, [stage, curMcqOk, markCompleted]);

  const clueText =
    stage === 1
      ? pick(lang, curRod.why.en, curRod.why.hi, curRod.why.gu)
      : stage === 2
        ? tr('Unity = 182 m, Liberty = 93 m, Motherland = 91 m, Christ = 38 m.', 'यूनिटी = 182 m, लिबर्टी = 93 m, मदरलैंड = 91 m, क्राइस्ट = 38 m.', 'યુનિટી = 182 m, લિબર્ટી = 93 m, મધરલેન્ડ = 91 m, ક્રાઇસ્ટ = 38 m.')
        : curMcq
          ? pick(lang, curMcq.why.en, curMcq.why.hi, curMcq.why.gu)
          : '';

  const answerText =
    stage === 1
      ? `${curRod.leftText} ${curRod.ans} ${curRod.rightText}`
      : curMcq
        ? curMcq.correct
        : 'Unity 182 m · Liberty 93 m · Motherland 91 m · Christ 38 m';

  const next = () => {
    if (stage < TOTAL_STEPS - 1) setStage((s) => s + 1);
    else {
      markCompleted('page-3');
      nextTopic();
    }
  };

  const back = () => {
    if (stage > 0) setStage((s) => s - 1);
    else prevTopic();
  };

  const rootTap = useDoubleTapHandler(next, back);

  const s1 = STATUES.find((s) => s.id === pickedStatues[0]) ?? STATUES[0];
  const s2 = STATUES.find((s) => s.id === pickedStatues[1]) ?? STATUES[3];
  const diffStatues = Math.abs(s1.height - s2.height);

  return (
    <div
      onClick={rootTap}
      className={`w-full h-full flex flex-col justify-between relative select-none overflow-y-auto overflow-x-hidden custom-scrollbar cursor-pointer ${
        stage === 0 ? '' : 'px-5 sm:px-10 lg:px-14 py-4'
      }`}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={`ch5-p3-s${stage}`}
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
            />
          )}

          {/* STAGE 0: Hero */}
          {stage === 0 && (
            <HeroStageLayout
              imageSrc="/images/tallest-statues.jpg"
              imageAlt="World's tallest statues comparison"
              badgeIcon={<Landmark size={16} />}
              badgeText={tr('Page 3 · Let Us Compare (p. 58)', 'पेज 3 · आइए तुलना करें (पेज 58)', 'પાનું 3 · ચાલો સરખાવીએ (પાનું 58)')}
              badgeClass="bg-amber-100/95 text-amber-950"
              heroTitle={tr('Let Us Compare!', 'आइए तुलना करें!', 'ચાલો સરખાવીએ!')}
              heroSubText={tr(
                'Compare Ritika’s rods with <, =, > and explore the World’s Tallest Statues!',
                'रीतिका की छड़ों की <, =, > से तुलना करें और दुनिया की सबसे ऊँची मूर्तियों के सवाल हल करें!',
                'રીતિકાની લાકડીઓને <, =, > થી સરખાવો અને દુનિયાની સૌથી ઊંચી પ્રતિમાઓના પ્રશ્નો ઉકેલો!'
              )}
              totalSteps={TOTAL_STEPS}
              stage={stage}
              onBack={back}
              onNext={next}
            />
          )}

          {/* STAGE 1: Ritika's Animated Rod-Length Duel */}
          {stage === 1 && (
            <div className="flex-1 flex flex-col items-center justify-center gap-5 max-w-5xl mx-auto w-full pb-6" data-no-tap="true">
              <div className="text-center space-y-1">
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 inline-flex items-center gap-2">
                  <Scale size={24} className="text-indigo-600" />
                  {tr('Ritika’s Rod Duel: Pick <, =, or >', 'रीतिका की छड़ों की तुलना: <, =, या > चुनें', 'રીતિકાની લાકડીઓની સરખામણી: <, =, કે > પસંદ કરો')}
                </h2>
              </div>

              <div className="flex flex-wrap justify-center gap-2">
                {ROD_PROBLEMS.map((r, i) => {
                  const ok = rodPicks[r.id] === r.ans;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setRodIdx(i)}
                      className={`px-4 py-1.5 rounded-full font-black text-sm border-2 cursor-pointer transition ${
                        rodIdx === i
                          ? 'bg-indigo-600 border-indigo-800 text-white shadow-sm'
                          : ok
                            ? 'bg-emerald-100 border-emerald-400 text-emerald-900'
                            : 'bg-white border-slate-300 text-slate-700'
                      }`}
                    >
                      {ok ? '✓ ' : ''}{r.label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setShowCmBars((v) => !v)}
                  className="px-4 py-1.5 rounded-full font-black text-xs bg-amber-100 border-2 border-amber-300 text-amber-950 cursor-pointer"
                >
                  {showCmBars ? tr('Hide cm Helper', 'cm मदद छिपाएँ', 'cm મદદ છુપાવો') : tr('Show cm Helper', 'cm मदद दिखाएँ', 'cm મદદ બતાવો')}
                </button>
              </div>

              <div className="w-full bg-white rounded-3xl border-2 border-indigo-200 p-6 shadow-sm space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center">
                  <div className="md:col-span-4 space-y-2 text-center">
                    <div className="text-xl sm:text-2xl font-black text-slate-900">{curRod.leftText}</div>
                    {showCmBars && (
                      <div className="inline-block px-3 py-0.5 rounded-full bg-sky-100 text-sky-900 font-black text-xs">
                        {curRod.leftSplit}
                      </div>
                    )}
                    <div className="w-full h-9 bg-slate-100 rounded-full p-1 flex items-center">
                      <motion.div
                        key={`l-${curRod.id}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(100, (curRod.leftCm / 700) * 100)}%` }}
                        transition={{ type: 'spring', stiffness: 120 }}
                        className="h-full rounded-full bg-gradient-to-r from-sky-500 to-indigo-600"
                      />
                    </div>
                  </div>

                  <div className="md:col-span-3 flex items-center justify-center gap-2.5">
                    {(['<', '=', '>'] as const).map((sym) => {
                      const picked = curRodPicked === sym;
                      const isRight = sym === curRod.ans;
                      let style = 'bg-slate-50 border-slate-300 text-slate-800 hover:border-indigo-500';
                      if (picked && isRight) style = 'bg-emerald-500 border-emerald-700 text-white scale-110 shadow-lg';
                      else if (picked && !isRight) style = 'bg-rose-500 border-rose-700 text-white';
                      return (
                        <button
                          key={sym}
                          type="button"
                          onClick={() => setRodPicks((p) => ({ ...p, [curRod.id]: sym }))}
                          className={`w-14 h-14 rounded-2xl border-2 border-b-4 font-black text-3xl cursor-pointer transition ${style}`}
                        >
                          {sym}
                        </button>
                      );
                    })}
                  </div>

                  <div className="md:col-span-4 space-y-2 text-center">
                    <div className="text-xl sm:text-2xl font-black text-slate-900">{curRod.rightText}</div>
                    {showCmBars && (
                      <div className="inline-block px-3 py-0.5 rounded-full bg-amber-100 text-amber-900 font-black text-xs">
                        {curRod.rightSplit}
                      </div>
                    )}
                    <div className="w-full h-9 bg-slate-100 rounded-full p-1 flex items-center">
                      <motion.div
                        key={`r-${curRod.id}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(100, (curRod.rightCm / 700) * 100)}%` }}
                        transition={{ type: 'spring', stiffness: 120 }}
                        className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-600"
                      />
                    </div>
                  </div>
                </div>

                {curRodPicked && (
                  <div className={`p-3.5 rounded-2xl border-2 text-center font-bold text-sm sm:text-base ${curRodOk ? 'bg-emerald-50 border-emerald-300 text-emerald-950' : 'bg-rose-50 border-rose-300 text-rose-950'}`}>
                    {curRodOk ? '✓ ' : '✗ '}{pick(lang, curRod.why.en, curRod.why.hi, curRod.why.gu)}
                    {curRodOk && rodIdx < ROD_PROBLEMS.length - 1 && (
                      <button
                        type="button"
                        onClick={() => setRodIdx((i) => i + 1)}
                        className="ml-3 px-4 py-1 rounded-full bg-emerald-600 text-white font-black text-xs cursor-pointer inline-flex items-center gap-1"
                      >
                        {tr('Next', 'अगला', 'આગળ')} <ArrowRight size={13} />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STAGE 2: Interactive 6-Statue Skyline Explorer */}
          {stage === 2 && (
            <div className="flex-1 flex flex-col items-center justify-center gap-4 max-w-6xl mx-auto w-full pb-4" data-no-tap="true">
              <div className="text-center space-y-1">
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                  {tr('World’s Tallest Statues Skyline (Tap Any 2 to Compare!)', 'दुनिया की सबसे ऊँची मूर्तियाँ (तुलना करने के लिए कोई 2 चुनें!)', 'દુનિયાની સૌથી ઊંચી પ્રતિમાઓ (સરખાવવા કોઈપણ 2 પસંદ કરો!)')}
                </h2>
              </div>

              <div className="w-full bg-gradient-to-b from-sky-50 to-amber-50/60 rounded-3xl border-2 border-amber-200 p-5 shadow-sm">
                <div className="grid grid-cols-6 gap-2 sm:gap-4 items-end h-56 sm:h-64 pt-4 border-b-4 border-amber-700/40">
                  {STATUES.map((st) => {
                    const isPicked = pickedStatues.includes(st.id);
                    const isDoubled = doubleTestId === st.id;
                    const displayH = isDoubled ? st.height * 2 : st.height;
                    const barPct = Math.min(100, (displayH / 182) * 100);
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => {
                          setPickedStatues((prev) => (prev.includes(st.id) ? prev : [prev[1] ?? prev[0], st.id]));
                        }}
                        className="h-full flex flex-col items-center justify-end gap-1 cursor-pointer group"
                      >
                        <span className="text-xs sm:text-sm font-black text-slate-900">
                          {displayH} m{isDoubled ? ' (×2!)' : ''}
                        </span>
                        <motion.div
                          animate={{ height: `${barPct}%` }}
                          transition={{ type: 'spring', stiffness: 130 }}
                          className={`w-full max-w-[72px] rounded-t-2xl bg-gradient-to-t ${st.color} flex flex-col items-center justify-start pt-2 text-white shadow-md transition ${
                            isPicked ? 'ring-4 ring-indigo-600 scale-[1.03]' : 'opacity-85 group-hover:opacity-100'
                          }`}
                        >
                          <span className="text-xl sm:text-2xl">{st.emoji}</span>
                        </motion.div>
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-6 gap-2 sm:gap-4 pt-2 text-center">
                  {STATUES.map((st) => (
                    <div key={st.id} className="flex flex-col items-center gap-1">
                      <span className="text-[11px] sm:text-xs font-black text-slate-800 leading-tight">
                        {pick(lang, st.name.en, st.name.hi, st.name.gu)}
                      </span>
                      <span className="text-[10px] font-bold text-slate-500">{st.country}</span>
                      {st.id !== 'unity' && (
                        <button
                          type="button"
                          onClick={() => setDoubleTestId((cur) => (cur === st.id ? null : st.id))}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-black border cursor-pointer ${
                            doubleTestId === st.id ? 'bg-indigo-600 border-indigo-800 text-white' : 'bg-white border-slate-300 text-slate-700'
                          }`}
                        >
                          ×2
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="w-full max-w-3xl bg-white rounded-2xl border-2 border-indigo-200 px-5 py-3 flex flex-wrap items-center justify-between gap-3 font-black">
                <span className="text-slate-800">
                  {pick(lang, s1.name.en, s1.name.hi, s1.name.gu)} ({s1.height} m) vs {pick(lang, s2.name.en, s2.name.hi, s2.name.gu)} ({s2.height} m)
                </span>
                <span className="px-4 py-1.5 rounded-full bg-indigo-100 text-indigo-950 text-base">
                  {tr('Difference:', 'अंतर:', 'તફાવત:')} {diffStatues} m
                </span>
              </div>
            </div>
          )}

          {/* STAGES 3..6: Clean Side-by-Side Statues (Left) + Plain Question & 4 MCQs (Right) */}
          {curMcq && (
            <div className="flex-1 flex flex-col items-center justify-center max-w-6xl mx-auto w-full pb-6">
              <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 items-center">
                {/* Left: Clean Box-Free Side-by-Side Statues */}
                <div className="md:col-span-5 flex items-center justify-center">
                  <StatuePairVisual
                    leftId={curMcq.leftStatueId}
                    rightId={curMcq.rightStatueId}
                    doubled={curMcq.doubled && curMcqOk}
                    lang={lang}
                  />
                </div>

                {/* Right: Plain Question + 4 Clean MCQ Options */}
                <div className="md:col-span-7 flex flex-col gap-5" data-no-tap="true">
                  <span className="self-start px-4 py-1 rounded-full bg-indigo-100 text-indigo-800 font-black text-sm">
                    {tr(`Question 2 (${curMcq.id})`, `प्रश्न 2 (${curMcq.id})`, `પ્રશ્ન 2 (${curMcq.id})`)}
                  </span>

                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-snug">
                    {pick(lang, curMcq.question.en, curMcq.question.hi, curMcq.question.gu)}
                  </h2>

                  <div className="grid grid-cols-1 gap-3">
                    {curMcq.options.map((opt) => {
                      const picked = curMcqPicked === opt;
                      const isCorrect = opt === curMcq.correct;

                      let btnStyle = 'bg-white border-slate-300 text-slate-900 hover:border-indigo-500 hover:bg-indigo-50/40';
                      if (picked && isCorrect) {
                        btnStyle = 'bg-emerald-500 border-emerald-700 text-white shadow-lg';
                      } else if (picked && !isCorrect) {
                        btnStyle = 'bg-rose-500 border-rose-700 text-white shadow-lg';
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setMcqPicks((p) => ({ ...p, [curMcq.id]: opt }))}
                          className={`w-full py-4 px-5 rounded-2xl border-2 border-b-4 font-black text-base sm:text-lg text-left cursor-pointer transition flex items-center justify-between gap-3 ${btnStyle}`}
                        >
                          <span>{opt}</span>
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
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
