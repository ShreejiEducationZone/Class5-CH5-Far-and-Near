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
  StepDots,
} from '../ui/LessonStage';

// Slide 1: Intro
// Slide 2: Ritika's Animated Rod Duel (5 sub-steps via StepDots)
// Slide 3: World's Tallest Statues Skyline Explorer
// Slides 4..7: 4 Statue Questions 2(a)..2(d) one per slide
const TOTAL_SLIDES = 7;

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
      en: 'Both equal 350 cm! Equal lengths → =!',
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
  image: string;
}

const STATUES: StatueInfo[] = [
  { id: 'unity', name: { en: 'Statue of Unity', hi: 'स्टैच्यू ऑफ़ यूनिटी', gu: 'સ્ટેચ્યુ ઓફ યુનિટી' }, country: 'India', height: 182, image: 'images/statues/unity.png' },
  { id: 'buddha', name: { en: 'Spring Temple Buddha', hi: 'स्प्रिंग टेम्पल बुद्ध', gu: 'સ્પ્રિંગ ટેમ્પલ બુદ્ધ' }, country: 'China', height: 128, image: 'images/statues/buddha.png' },
  { id: 'guanyin', name: { en: 'Guanyin of Nanshan', hi: 'गुआनयिन ऑफ़ नानशान', gu: 'ગુઆનયિન ઓફ નાનશાન' }, country: 'China', height: 108, image: 'images/statues/guanyin.png' },
  { id: 'liberty', name: { en: 'Statue of Liberty', hi: 'स्टैच्यू ऑफ़ लिबर्टी', gu: 'સ્ટેચ્યુ ઓફ લિબર્ટી' }, country: 'USA', height: 93, image: 'images/statues/liberty.png' },
  { id: 'motherland', name: { en: 'The Motherland Calls', hi: 'द मदरलैंड कॉल्स', gu: 'ધ મધરલેન્ડ કોલ્સ' }, country: 'Russia', height: 91, image: 'images/statues/motherland.png' },
  { id: 'christ', name: { en: 'Christ the Redeemer', hi: 'क्राइस्ट द रिडीमर', gu: 'ક્રાઇસ્ટ ધ રિડીમર' }, country: 'Brazil', height: 38, image: 'images/statues/christ.png' },
];

const statueImgUrl = (path: string) => `${import.meta.env.BASE_URL}${path}`;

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
      en: 'Q2 (a): What is the difference between the height of the tallest statue in the world and the Statue of Liberty?',
      hi: 'प्रश्न 2 (a): दुनिया की सबसे ऊँची मूर्ति (182 m) और स्टैच्यू ऑफ़ लिबर्टी (93 m) की ऊँचाई में कितना अंतर है?',
      gu: 'પ્રશ્ન 2 (a): દુનિયાની સૌથી ઊંચી પ્રતિમા (182 m) અને સ્ટેચ્યુ ઓફ લિબર્ટી (93 m) ની ઊંચાઈમાં કેટલો તફાવત છે?',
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
      en: 'Q2 (b): Identify the statues whose heights have the least difference.',
      hi: 'प्रश्न 2 (b): उन मूर्तियों की पहचान करें जिनकी ऊँचाई में सबसे कम अंतर है।',
      gu: 'પ્રશ્ન 2 (b): એવી પ્રતિમાઓ ઓળખો જેમની ઊંચાઈમાં સૌથી ઓછો તફાવત છે.',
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
      en: 'Q2 (c): Identify the statues whose heights have the largest difference.',
      hi: 'प्रश्न 2 (c): उन मूर्तियों की पहचान करें जिनकी ऊँचाई में सबसे ज़्यादा अंतर है।',
      gu: 'પ્રશ્ન 2 (c): એવી પ્રતિમાઓ ઓળખો જેમની ઊંચાઈમાં સૌથી વધુ તફાવત છે.',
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
      en: 'Q2 (d): The height of which statue will be equal to the height of the Statue of Unity, if it is doubled?',
      hi: 'प्रश्न 2 (d): किस मूर्ति की ऊँचाई को दोगुना करने पर वह स्टैच्यू ऑफ़ यूनिटी (182 m) के बराबर होगी?',
      gu: 'પ્રશ્ન 2 (d): કઈ પ્રતિમાની ઊંચાઈ બમણી કરવાથી તે સ્ટેચ્યુ ઓફ યુનિટી (182 m) જેટલી થશે?',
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

const StatuePairVisual: React.FC<{
  leftId: string;
  rightId: string;
  doubled?: boolean;
  lang: 'en' | 'hi' | 'gu';
}> = ({ leftId, rightId, doubled, lang }) => {
  const left = STATUES.find((s) => s.id === leftId) ?? STATUES[0];
  const right = STATUES.find((s) => s.id === rightId) ?? STATUES[3];

  const renderTower = (st: StatueInfo, showDouble: boolean) => {
    const hVal = showDouble ? st.height * 2 : st.height;
    const targetPx = Math.max(66, Math.round((hVal / 182) * 265));
    return (
      <div className="flex-1 h-full flex flex-col items-center justify-end gap-2">
        <div className="flex-1 w-full flex flex-col items-center justify-end border-b-2 border-slate-300/90 pb-0">
          <div className="mb-2 px-3 py-0.5 rounded-full bg-slate-900 text-white font-bold text-xs tabular-nums shadow-xs">
            {showDouble ? `${st.height} m × 2 = ${hVal} m` : `${st.height} m`}
          </div>
          <motion.div
            key={`${st.id}-${showDouble}`}
            initial={{ height: 32 }}
            animate={{ height: targetPx }}
            transition={{ type: 'spring', stiffness: 120, damping: 16 }}
            className="w-full flex items-end justify-center overflow-hidden"
          >
            <img
              src={statueImgUrl(st.image)}
              alt={st.name.en}
              referrerPolicy="no-referrer"
              className="h-full w-auto max-w-[165px] object-contain object-bottom drop-shadow-[0_8px_16px_rgba(15,23,42,0.16)] select-none"
            />
          </motion.div>
        </div>
        <div className="text-center pt-1.5">
          <div className="font-bold text-slate-900 text-base leading-snug">
            {pick(lang, st.name.en, st.name.hi, st.name.gu)}
          </div>
          <div className="text-sm font-semibold text-slate-600 mt-0.5">{st.country}</div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full h-[390px] px-4 py-2 flex items-end justify-center gap-8">
      {renderTower(left, false)}
      {renderTower(right, !!doubled)}
    </div>
  );
};

export const Page3: React.FC = () => {
  const { nextTopic, markCompleted } = useAppContext();
  const { tr, lang } = useI18n();

  const [currentSlide, setCurrentSlide] = useState(1);
  const [completedSlides, setCompletedSlides] = useState<number[]>([]);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  // Slide 2: Rod Duel
  const [rodIdx, setRodIdx] = useState(0);
  const [rodPicks, setRodPicks] = useState<Record<string, '<' | '=' | '>'>>({});
  const [showCmBars, setShowCmBars] = useState(true);

  // Slide 3: Skyline Explorer
  const [pickedStatues, setPickedStatues] = useState<string[]>(['unity', 'liberty']);
  const [doubleTestId, setDoubleTestId] = useState<string | null>(null);

  // Slides 4..7: Statue MCQs
  const [mcqPicks, setMcqPicks] = useState<Record<string, string>>({});

  const curRod = ROD_PROBLEMS[rodIdx];
  const curRodPicked = rodPicks[curRod.id];
  const curRodOk = curRodPicked === curRod.ans;
  const allRodsOk = ROD_PROBLEMS.every((r) => rodPicks[r.id] === r.ans);

  const curMcq = currentSlide >= 4 && currentSlide <= 7 ? STATUE_MCQS[currentSlide - 4] : null;
  const curMcqPicked = curMcq ? mcqPicks[curMcq.id] : undefined;
  const curMcqOk = curMcq ? curMcqPicked === curMcq.correct : false;

  const s1 = STATUES.find((s) => s.id === pickedStatues[0]) ?? STATUES[0];
  const s2 = STATUES.find((s) => s.id === pickedStatues[1]) ?? STATUES[3];
  const diffStatues = Math.abs(s1.height - s2.height);

  const markDone = (s: number) => {
    setCompletedSlides((p) => (p.includes(s) ? p : [...p, s]));
  };

  const selectSlide = (s: number) => {
    setCurrentSlide(s);
    setShowClue(false);
    setShowAnswer(false);
  };

  const handleReset = () => {
    setShowClue(false);
    setShowAnswer(false);
    if (currentSlide === 1) {
      setRodIdx(0);
      setRodPicks({});
      setPickedStatues(['unity', 'liberty']);
      setDoubleTestId(null);
      setMcqPicks({});
      setCompletedSlides([]);
    } else if (currentSlide === 2) {
      setRodIdx(0);
      setRodPicks({});
      setCompletedSlides((p) => p.filter((s) => s !== 2));
    } else if (currentSlide === 3) {
      setPickedStatues(['unity', 'liberty']);
      setDoubleTestId(null);
    } else if (curMcq) {
      setMcqPicks((p) => {
        const next = { ...p };
        delete next[curMcq.id];
        return next;
      });
      setCompletedSlides((p) => p.filter((s) => s !== currentSlide));
    }
  };

  const handleAction = () => {
    if (currentSlide === 1) {
      markDone(1);
      selectSlide(2);
      return;
    }
    if (currentSlide === 2) {
      if (rodIdx < ROD_PROBLEMS.length - 1) {
        setRodIdx((i) => i + 1);
      } else {
        markDone(2);
        selectSlide(3);
      }
      return;
    }
    if (currentSlide === 3) {
      markDone(3);
      selectSlide(4);
      return;
    }
    if (currentSlide < TOTAL_SLIDES) {
      selectSlide(currentSlide + 1);
    } else {
      markCompleted('page-3');
      nextTopic();
    }
  };

  const handlePrevious = () => {
    if (currentSlide === 2 && rodIdx > 0) {
      setRodIdx((i) => i - 1);
      return;
    }
    if (currentSlide > 1) {
      selectSlide(currentSlide - 1);
    }
  };

  const clueText =
    currentSlide === 2
      ? pick(lang, curRod.why.en, curRod.why.hi, curRod.why.gu)
      : currentSlide === 3
        ? tr('Unity = 182 m, Liberty = 93 m, Motherland = 91 m, Christ = 38 m.', 'यूनिटी = 182 m, लिबर्टी = 93 m, मदरलैंड = 91 m, क्राइस्ट = 38 m.', 'યુનિટી = 182 m, લિબર્ટી = 93 m, મધરલેન્ડ = 91 m, ક્રાઇસ્ટ = 38 m.')
        : curMcq
          ? pick(lang, curMcq.why.en, curMcq.why.hi, curMcq.why.gu)
          : '';

  const answerText =
    currentSlide === 2
      ? `${curRod.leftText} ${curRod.ans} ${curRod.rightText}`
      : curMcq
        ? curMcq.correct
        : 'Unity 182 m · Liberty 93 m · Motherland 91 m · Christ 38 m';

  const feedback =
    currentSlide === 1
      ? tr('Compare Ritika’s rods and heights of the world’s tallest statues!', 'रीतिका की छड़ों और दुनिया की सबसे ऊँची मूर्तियों की तुलना करें!', 'રીતિકાની લાકડીઓ અને દુનિયાની સૌથી ઊંચી પ્રતિમાઓ સરખાવો!')
      : currentSlide === 2
        ? allRodsOk
          ? tr('All 5 rod pairs compared accurately!', 'सभी 5 छड़ें बिल्कुल सही मिलाईं!', 'બધી 5 લાકડીઓ સાચી સરખાવી!')
          : curRodPicked
            ? pick(lang, curRod.why.en, curRod.why.hi, curRod.why.gu)
            : tr('Pick <, =, or > between the two rod lengths.', 'दोनों छड़ों की लंबाई के बीच <, =, या > चुनें।', 'બંને લાકડીની લંબાઈ વચ્ચે <, =, કે > પસંદ કરો.')
        : currentSlide === 3
          ? tr(
              `${pick(lang, s1.name.en, s1.name.hi, s1.name.gu)} (${s1.height} m) vs ${pick(lang, s2.name.en, s2.name.hi, s2.name.gu)} (${s2.height} m) — Difference: ${diffStatues} m`,
              `अंतर: ${diffStatues} m`,
              `તફાવત: ${diffStatues} m`
            )
          : curMcqOk && curMcq
            ? pick(lang, curMcq.why.en, curMcq.why.hi, curMcq.why.gu)
            : curMcqPicked
              ? tr('Compare the statue heights on the left and try again.', 'बाईं तरफ़ मूर्तियों की ऊँचाई देखकर फिर से चुनें।', 'ડાબી બાજુ પ્રતિમાઓની ઊંચાઈ જોઈને ફરી પ્રયાસ કરો.')
              : tr('Compare the two statues on the left and choose the correct answer.', 'बाईं तरफ़ दोनों मूर्तियों की तुलना करें और सही उत्तर चुनें।', 'ડાબી બાજુ બંને પ્રતિમાઓની સરખામણી કરી સાચો જવાબ પસંદ કરો.');

  const mascotMood =
    currentSlide === 1
      ? 'wave'
      : currentSlide === 2
        ? allRodsOk || curRodOk
          ? 'dance'
          : curRodPicked
            ? 'thinking'
            : 'curious'
        : currentSlide === 3
          ? 'happy'
          : curMcqOk
            ? 'dance'
            : curMcqPicked
              ? 'thinking'
              : 'curious';

  const feedbackTone =
    (currentSlide === 2 && curRodOk) || (curMcq && curMcqOk)
      ? 'success'
      : (currentSlide === 2 && curRodPicked && !curRodOk) || (curMcq && curMcqPicked && !curMcqOk)
        ? 'error'
        : 'neutral';

  const actionLabel =
    currentSlide === 1
      ? tr('Start Activity', 'गतिविधि शुरू करें', 'પ્રવૃત્તિ શરૂ કરો')
      : currentSlide === 2 && rodIdx < ROD_PROBLEMS.length - 1
        ? tr('Next Step', 'अगला चरण', 'આગળનું પગલું')
        : currentSlide < TOTAL_SLIDES
          ? tr('Next Slide', 'अगली स्लाइड', 'આગળની સ્લાઇડ')
          : tr('Next Page', 'अगला पृष्ठ', 'આગળનું પાનું');

  const topBarLabels =
    currentSlide === 2
      ? { section: 'Let Us Compare', part: 'Rods (cm & m)' }
      : currentSlide >= 3
        ? { section: 'World’s Tallest Statues', part: 'Compare Heights' }
        : { section: 'Let Us Compare', part: 'Rods & Statues' };

  return (
    <LessonStage>
      <LessonTopBar
        sectionLabel={topBarLabels.section}
        partLabel={topBarLabels.part}
        subtitle={tr('Book p. 58', 'पृष्ठ 58', 'પાનું 58')}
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
          imageSrc="/images/tallest-statues.jpg"
          imageAlt="World's tallest statues comparison"
          headline={tr('Let Us Compare!', 'आइए तुलना करें!', 'ચાલો સરખાવીએ!')}
          body={tr(
            'Ritika compares rods measured in cm and m. Then explore the World’s Tallest Statues and compare their heights!',
            'रीतिका cm और m में मापी गई छड़ों की तुलना करती है। फिर दुनिया की सबसे ऊँची मूर्तियों की ऊँचाई की तुलना करें!',
            'રીતિકા cm અને m માં માપેલી લાકડીઓ સરખાવે છે. પછી દુનિયાની સૌથી ઊંચી પ્રતિમાઓની ઊંચાઈ સરખાવો!'
          )}
          highlightNote={tr('Statue of Unity: 182 m tall', 'स्टैच्यू ऑफ़ यूनिटी: 182 m ऊँची', 'સ્ટેચ્યુ ઓફ યુનિટી: 182 m ઊંચી')}
        />
      )}

      {currentSlide === 2 && (
        <>
          <QuestionHeader>
            {tr(
              `Q1 ${curRod.label}: Compare using <, = or > (${curRod.leftText} and ${curRod.rightText})`,
              `प्रश्न 1 ${curRod.label}: <, = या > से तुलना करें (${curRod.leftText} और ${curRod.rightText})`,
              `પ્રશ્ન 1 ${curRod.label}: <, = કે > વડે સરખાવો (${curRod.leftText} અને ${curRod.rightText})`
            )}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4 px-4" data-no-tap="true">
            <div className="w-full max-w-4xl flex justify-end">
              <button
                type="button"
                onClick={() => setShowCmBars((v) => !v)}
                className="px-4 py-1.5 rounded-full font-semibold text-xs bg-amber-100 border border-amber-300 text-amber-950 cursor-pointer"
              >
                {showCmBars
                  ? tr('Hide cm Helper', 'cm मदद छिपाएँ', 'cm મદદ છુપાવો')
                  : tr('Show cm Helper', 'cm मदद दिखाएँ', 'cm મદદ બતાવો')}
              </button>
            </div>

            <div className="w-full max-w-4xl bg-white/90 rounded-3xl border border-slate-200/80 p-8 shadow-xs space-y-6">
              <div className="grid grid-cols-11 gap-4 items-center">
                <div className="col-span-4 space-y-2.5 text-center">
                  <div className="text-2xl font-bold text-slate-900 tabular-nums">{curRod.leftText}</div>
                  {showCmBars && (
                    <div className="inline-block px-3 py-0.5 rounded-full bg-sky-100 text-sky-900 font-semibold text-xs tabular-nums">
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

                <div className="col-span-3 flex items-center justify-center gap-3">
                  {(['<', '=', '>'] as const).map((sym) => {
                    const picked = curRodPicked === sym;
                    const isRight = sym === curRod.ans;
                    let style =
                      'bg-slate-50 border-slate-200 text-slate-800 hover:border-blue-400 hover:bg-blue-50';
                    if (picked && isRight) style = 'bg-emerald-500 border-emerald-600 text-white';
                    else if (picked && !isRight) style = 'bg-rose-500 border-rose-600 text-white';
                    return (
                      <button
                        key={sym}
                        type="button"
                        onClick={() => {
                          setRodPicks((p) => {
                            const next = { ...p, [curRod.id]: sym };
                            if (ROD_PROBLEMS.every((r) => next[r.id] === r.ans)) markDone(2);
                            return next;
                          });
                        }}
                        className={`w-16 h-16 rounded-2xl border-2 font-bold text-3xl cursor-pointer transition-colors ${style}`}
                      >
                        {sym}
                      </button>
                    );
                  })}
                </div>

                <div className="col-span-4 space-y-2.5 text-center">
                  <div className="text-2xl font-bold text-slate-900 tabular-nums">{curRod.rightText}</div>
                  {showCmBars && (
                    <div className="inline-block px-3 py-0.5 rounded-full bg-amber-100 text-amber-900 font-semibold text-xs tabular-nums">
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
            </div>

            <StepDots total={ROD_PROBLEMS.length} current={rodIdx} onSelect={setRodIdx} />
          </div>
        </>
      )}

      {currentSlide === 3 && (
        <>
          <QuestionHeader>
            {tr(
              'Explore the heights of the World’s Tallest Statues (tap any two to compare, or tap ×2):',
              'दुनिया की सबसे ऊँची मूर्तियों की ऊँचाई देखें (तुलना के लिए कोई 2 चुनें, या ×2 दबाएँ):',
              'દુનિયાની સૌથી ઊંચી પ્રતિમાઓની ઊંચાઈ જુઓ (સરખાવવા કોઈ 2 પસંદ કરો, અથવા ×2 દબાવો):'
            )}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center px-6" data-no-tap="true">
            <div className="w-full max-w-[1140px] mx-auto px-2 pt-2 pb-1">
              {/* Skyline Elevation Stage directly on clean background */}
              <div className="relative h-[340px] border-b-2 border-slate-300/90">
                {[50, 100, 150, 182].map((m) => {
                  const bottomPx = Math.round((m / 182) * 282);
                  return (
                    <div
                      key={m}
                      style={{ bottom: `${bottomPx}px` }}
                      className="pointer-events-none absolute inset-x-0 border-t border-dashed border-slate-300/65 flex items-center"
                    >
                      <span className="text-xs font-semibold text-slate-500/80 pr-2 -mt-3 tabular-nums">
                        {m} m
                      </span>
                    </div>
                  );
                })}

                <div className="relative z-10 grid grid-cols-6 gap-5 items-end h-full pl-12">
                  {STATUES.map((st) => {
                    const isPicked = pickedStatues.includes(st.id);
                    const isDoubled = doubleTestId === st.id;
                    const displayH = isDoubled ? st.height * 2 : st.height;
                    const statuePx = Math.max(60, Math.min(286, Math.round((displayH / 182) * 282)));

                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() =>
                          setPickedStatues((prev) =>
                            prev.includes(st.id) ? prev : [prev[1] ?? prev[0], st.id]
                          )
                        }
                        className={`h-full pt-2 px-2 flex flex-col items-center justify-end cursor-pointer rounded-t-2xl transition-colors ${
                          isPicked
                            ? 'bg-blue-500/[0.07] ring-1 ring-inset ring-blue-300/70'
                            : 'hover:bg-slate-900/[0.03]'
                        }`}
                      >
                        <span
                          className={`mb-1.5 px-3 py-0.5 rounded-full text-xs font-bold tabular-nums transition-colors ${
                            isPicked
                              ? 'bg-blue-600 text-white shadow-xs'
                              : 'bg-white/85 text-slate-800 border border-slate-200/90'
                          }`}
                        >
                          {displayH} m{isDoubled ? ' (×2)' : ''}
                        </span>
                        <motion.div
                          initial={false}
                          animate={{ height: statuePx }}
                          transition={{ type: 'spring', stiffness: 130, damping: 18 }}
                          className="w-full flex items-end justify-center overflow-hidden"
                        >
                          <img
                            src={statueImgUrl(st.image)}
                            alt={st.name.en}
                            referrerPolicy="no-referrer"
                            className={`h-full w-auto max-w-full object-contain object-bottom select-none transition-opacity ${
                              isPicked
                                ? 'opacity-100 drop-shadow-[0_8px_16px_rgba(37,99,235,0.22)]'
                                : 'opacity-90 drop-shadow-[0_5px_12px_rgba(15,23,42,0.14)]'
                            }`}
                          />
                        </motion.div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Statue Names, Countries & ×2 Comparison Toggle */}
              <div className="grid grid-cols-6 gap-5 pt-3.5 pl-12 text-center">
                {STATUES.map((st) => {
                  const isPicked = pickedStatues.includes(st.id);
                  return (
                    <div key={st.id} className="flex flex-col items-center gap-1">
                      <span
                        className={`text-[15px] font-bold leading-snug ${
                          isPicked ? 'text-blue-700' : 'text-slate-900'
                        }`}
                      >
                        {pick(lang, st.name.en, st.name.hi, st.name.gu)}
                      </span>
                      <span className="text-[13px] font-semibold text-slate-600">{st.country}</span>
                      {st.id !== 'unity' && (
                        <button
                          type="button"
                          onClick={() => setDoubleTestId((cur) => (cur === st.id ? null : st.id))}
                          className={`mt-1 px-3 py-0.5 rounded-full text-xs font-bold border cursor-pointer tabular-nums transition-colors ${
                            doubleTestId === st.id
                              ? 'bg-blue-600 border-blue-700 text-white'
                              : 'bg-white/90 border-slate-300 text-slate-700 hover:bg-white'
                          }`}
                        >
                          ×2
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}

      {curMcq && (
        <>
          <QuestionHeader>
            {pick(lang, curMcq.question.en, curMcq.question.hi, curMcq.question.gu)}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex items-center justify-center px-6" data-no-tap="true">
            <div className="w-full max-w-[1140px] grid grid-cols-12 gap-8 items-center">
              <div className="col-span-5 flex items-center justify-center">
                <StatuePairVisual
                  leftId={curMcq.leftStatueId}
                  rightId={curMcq.rightStatueId}
                  doubled={curMcq.doubled && curMcqOk}
                  lang={lang}
                />
              </div>

              <div className="col-span-7 flex flex-col gap-3">
                {curMcq.options.map((opt) => {
                  const picked = curMcqPicked === opt;
                  const isCorrect = opt === curMcq.correct;

                  let btnStyle =
                    'bg-white border-slate-200 text-slate-900 hover:border-blue-400 hover:bg-blue-50/50';
                  if (picked && isCorrect) {
                    btnStyle = 'bg-emerald-500 border-emerald-600 text-white';
                  } else if (picked && !isCorrect) {
                    btnStyle = 'bg-rose-500 border-rose-600 text-white';
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setMcqPicks((p) => ({ ...p, [curMcq.id]: opt }));
                        if (opt === curMcq.correct) {
                          markDone(currentSlide);
                          if (currentSlide === TOTAL_SLIDES) markCompleted('page-3');
                        }
                      }}
                      className={`w-full py-4 px-5 rounded-2xl border-2 font-semibold text-lg tabular-nums text-left cursor-pointer transition-colors flex items-center justify-between gap-3 ${btnStyle}`}
                    >
                      <span>{opt}</span>
                      {picked && isCorrect && <Check size={20} className="shrink-0" />}
                      {picked && !isCorrect && <X size={20} className="shrink-0" />}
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
