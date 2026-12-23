import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Award, Check, Percent, Plus, RotateCcw, Ruler, ShoppingBag, Sparkles, X } from 'lucide-react';
import { useMascot } from '../../context/MascotContext';
import { useAppContext } from '../../context/AppContext';
import { useDoubleTapHandler } from '../../hooks/useTapNavigation';
import { pick, useI18n } from '../../i18n/useI18n';
import { StageTopBar } from '../ui/TravelVisuals';
import { Sari3D } from '../ui/Sari3D';
import {
  DigitTray,
  DragGhost,
  FADE_STAGE,
  HeroStageLayout,
  LText,
  MultiDigitBox,
  useDigitBoxes,
} from '../ui/Chapter5Widgets';

// 0: Visual Story Hook (1 Sari = 1 m = 100 cm)
// 1: Interactive Visual Block Lab (100 cm blocks -> m, plus Split Trick)
// 2: Shikha & Sonu's Double Number Line (1 m = 100 cm)
// 3: Story Intro Card for Sari Shop Discount Game
// 4: Three.js 3D Sari Shop Game (5 Questions, 4 Options each, changing 3D sari designs)
const TOTAL_STEPS = 5;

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
  const { setMascot, setMascotVisible, stopTimer } = useMascot();
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { tr, lang } = useI18n();

  const [stage, setStage] = useState(0);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  // Stage 1: Visual 1m = 100cm block builder + Split demo
  const [metres, setMetres] = useState<number>(1);
  const [splitDemo, setSplitDemo] = useState<'204' | '750'>('204');

  // Stage 2: Double Number Line
  const boxes = useDigitBoxes('c200', 3);
  const [dnlChecked, setDnlChecked] = useState(false);

  // Stage 4: 3D Sari Shop Game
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

  useEffect(() => {
    setShowClue(false);
    setShowAnswer(false);
    if (stage === 2) boxes.setActiveBox('c200');
  }, [stage]);

  useEffect(() => {
    stopTimer();
    if (stage === 0 || stage === 3) {
      setMascotVisible(false);
      return;
    }
    setMascotVisible(true);
    if (stage === 1) {
      setMascot(
        'happy',
        tr(
          'Every 100 cm block IS 1 metre! Tap +1 m to see how metres and centimetres grow together!',
          'हर 100 cm का डिब्बा = 1 मीटर! +1 m दबाकर देखो कि दोनों कैसे साथ बढ़ते हैं!',
          'દરેક 100 cm નું ખાનું = 1 મીટર! +1 m દબાવીને જુઓ કે બંને કેવી રીતે સાથે વધે છે!'
        )
      );
    } else if (stage === 2) {
      setMascot(
        dnlAllRight ? 'dance' : 'thinking',
        dnlAllRight
          ? tr('Awesome! 1 m = 100 cm, 2 m = 200 cm, 4 m = 400 cm, 5 m = 500 cm, 7 m = 700 cm!', 'शाबाश! 1 m = 100 cm, 2 m = 200 cm, 4 m = 400 cm, 5 m = 500 cm, 7 m = 700 cm!', 'શાબાશ! 1 m = 100 cm, 2 m = 200 cm, 4 m = 400 cm, 5 m = 500 cm, 7 m = 700 cm!')
          : tr('Easy trick: m → cm adds two zeros (00)! cm → m hides two zeros!', 'आसान ट्रिक: m से cm में दो ज़ीरो (00) लगाओ! cm से m में दो ज़ीरो हटाओ!', 'સહેલી રીત: m માંથી cm માટે બે 00 મૂકો! cm માંથી m માટે બે 00 કાઢો!')
      );
    } else if (stage === 4) {
      setMascot(
        allGameDone ? 'dance' : curSolved ? 'happy' : 'curious',
        allGameDone
          ? tr('Woohoo! You won the full 50% OFF Sari Shop Discount!', 'वाह! आपने पूरे 50% डिस्काउंट कूपन जीत लिया!', 'વાહ! તમે પૂરું 50% ડિસ્કાઉન્ટ કૂપન જીતી લીધું!')
          : curSolved
            ? tr('10% Discount unlocked! Tap Next Sari for the next design!', '10% डिस्काउंट मिला! अगली साड़ी देखने के लिए Next Sari दबाओ!', '10% ડિસ્કાઉન્ટ મળ્યું! આગળની સાડી માટે Next Sari દબાવો!')
            : tr('Look at the cm length on the waving 3D sari and pick its matching metre length!', 'लहराती 3D साड़ी पर लिखी cm लंबाई देखो और सही मीटर वाला विकल्प चुनो!', 'લહેરાતી 3D સાડી પર લખેલી cm લંબાઈ જુઓ અને સાચો મીટર વિકલ્પ પસંદ કરો!')
      );
    }
  }, [stage, dnlAllRight, allGameDone, curSolved, tr, setMascot, setMascotVisible, stopTimer]);

  useEffect(() => {
    if (allGameDone) {
      markCompleted('page-2');
    }
  }, [allGameDone, markCompleted]);

  const clueText =
    stage === 1
      ? tr('1 m = 100 cm. So 2 m = 200 cm, 5 m = 500 cm!', '1 m = 100 cm. तो 2 m = 200 cm, 5 m = 500 cm!', '1 m = 100 cm. એટલે 2 m = 200 cm, 5 m = 500 cm!')
      : stage === 2
        ? tr('2 m = 200 cm · 400 cm = 4 m · 500 cm = 5 m · 700 cm = 7 m', '2 m = 200 cm · 400 cm = 4 m · 500 cm = 5 m · 700 cm = 7 m', '2 m = 200 cm · 400 cm = 4 m · 500 cm = 5 m · 700 cm = 7 m')
        : pick(lang, curQ.hint.en, curQ.hint.hi, curQ.hint.gu);

  const answerText =
    stage === 2
      ? '200 cm, 4 m, 5 m, 7 m'
      : `${curQ.cm} cm = ${curQ.correct}`;

  const next = () => {
    if (stage < TOTAL_STEPS - 1) setStage((s) => s + 1);
    else {
      markCompleted('page-2');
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

  return (
    <div
      onClick={rootTap}
      className={`w-full h-full flex flex-col justify-between relative select-none overflow-y-auto overflow-x-hidden custom-scrollbar cursor-pointer ${
        stage === 3 ? '' : 'px-5 sm:px-10 lg:px-14 py-4'
      }`}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={`ch5-p2-s${stage}`}
          {...FADE_STAGE}
          className={
            stage === 3
              ? 'w-full h-full relative flex flex-col justify-between'
              : 'w-full max-w-[1440px] mx-auto flex-1 flex flex-col justify-between gap-4'
          }
        >
          {stage !== 3 && (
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
              hideHelpers={stage === 0}
            />
          )}

          {/* STAGE 0: Super Simple Visual Story Hook */}
          {stage === 0 && (
            <div className="flex-1 flex flex-col items-center justify-center text-center max-w-4xl mx-auto gap-7 pb-10">
              <span className="inline-flex items-center gap-2 px-5 py-1.5 rounded-full bg-emerald-100 text-emerald-900 font-black text-sm">
                <Ruler size={16} /> {tr('Different Units, Same Measure', 'अलग इकाइयाँ, लेकिन वही माप', 'અલગ એકમો, પણ એક જ માપ')}
              </span>

              <h1 className="text-3xl sm:text-5xl font-black text-slate-900 leading-tight">
                {tr('1 Sari = Two Ways to Write Its Length!', '1 साड़ी = लंबाई लिखने के दो तरीके!', '1 સાડી = લંબાઈ લખવાની બે રીત!')}
              </h1>

              <div className="w-full max-w-2xl space-y-3">
                <motion.div
                  initial={{ scaleX: 0.4, opacity: 0 }}
                  animate={{ scaleX: 1, opacity: 1 }}
                  transition={{ duration: 0.6 }}
                  className="w-full h-16 rounded-2xl bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 shadow-lg flex items-center justify-between px-6 text-white font-black text-2xl sm:text-3xl border-b-4 border-rose-700"
                >
                  <span>🧣 {tr('Same Sari!', 'वही साड़ी!', 'એ જ સાડી!')}</span>
                  <span>1 m</span>
                </motion.div>

                <div className="text-2xl font-black text-slate-400">=</div>

                <motion.div
                  initial={{ scaleX: 0.4, opacity: 0 }}
                  animate={{ scaleX: 1, opacity: 1 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  className="w-full h-16 rounded-2xl bg-gradient-to-r from-indigo-500 to-sky-500 shadow-lg flex items-center justify-between px-6 text-white font-black text-2xl sm:text-3xl border-b-4 border-indigo-700"
                >
                  <span>📏 {tr('Same Length!', 'वही लंबाई!', 'એ જ લંબાઈ!')}</span>
                  <span>100 cm</span>
                </motion.div>
              </div>

              <p className="text-lg sm:text-2xl font-bold text-slate-700">
                {tr(
                  'Just like 1 Rupee = 100 Paise, 1 Metre = 100 Centimetres!',
                  'जैसे 1 रुपया = 100 पैसे, वैसे ही 1 मीटर = 100 सेंटीमीटर!',
                  'જેમ 1 રૂપિયો = 100 પૈસા, તેમ 1 મીટર = 100 સેન્ટિમીટર!'
                )}
              </p>
            </div>
          )}

          {/* STAGE 1: Ultra-Clear Visual Block Explorer */}
          {stage === 1 && (
            <div className="flex-1 flex flex-col items-center justify-center gap-6 max-w-5xl mx-auto w-full pb-6" data-no-tap="true">
              <div className="text-center space-y-1">
                <h2 className="text-2xl sm:text-4xl font-black text-slate-900">
                  {tr('See How 100 cm Blocks Make Metres!', 'देखो कैसे 100 cm के डिब्बे मीटर बनाते हैं!', 'જુઓ કેવી રીતે 100 cm ના ખાનાં મીટર બનાવે છે!')}
                </h2>
              </div>

              <div className="w-full bg-white rounded-3xl border-2 border-indigo-200 p-6 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-2xl sm:text-3xl font-black text-slate-900">
                    <span className="text-emerald-600">{metres} m</span> = <span className="text-indigo-600">{metres * 100} cm</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setMetres((m) => (m < 7 ? m + 1 : 7))}
                      className="px-5 py-2 rounded-full bg-indigo-600 text-white font-black text-sm cursor-pointer inline-flex items-center gap-1"
                    >
                      <Plus size={16} /> 1 m (+100 cm)
                    </button>
                    <button
                      type="button"
                      onClick={() => setMetres(1)}
                      className="px-4 py-2 rounded-full bg-slate-100 text-slate-700 font-black text-sm cursor-pointer"
                    >
                      <RotateCcw size={15} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
                  {Array.from({ length: metres }).map((_, i) => (
                    <motion.div
                      key={i}
                      initial={{ scale: 0.7, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="p-3 rounded-2xl bg-gradient-to-b from-emerald-50 to-indigo-50 border-2 border-indigo-300 text-center"
                    >
                      <div className="text-sm font-black text-emerald-700">1 m</div>
                      <div className="border-t border-indigo-200 my-1" />
                      <div className="text-sm font-black text-indigo-700">100 cm</div>
                    </motion.div>
                  ))}
                </div>
              </div>

              <div className="w-full bg-amber-50/90 rounded-3xl border-2 border-amber-300 p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="font-black text-lg sm:text-xl text-amber-950 inline-flex items-center gap-2">
                    <Sparkles size={20} className="text-amber-600" />
                    {tr('Magic Split Trick (For the Sari Shop Game!)', 'जादुई टुकड़ा ट्रिक (साड़ी शॉप गेम के लिए!)', 'જાદુઈ ભાગની રીત (સાડી શોપ ગેમ માટે!)')}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setSplitDemo('204')}
                      className={`px-4 py-1.5 rounded-full font-black text-sm border-2 cursor-pointer ${splitDemo === '204' ? 'bg-amber-600 border-amber-800 text-white' : 'bg-white border-amber-300 text-amber-900'}`}
                    >
                      204 cm
                    </button>
                    <button
                      type="button"
                      onClick={() => setSplitDemo('750')}
                      className={`px-4 py-1.5 rounded-full font-black text-sm border-2 cursor-pointer ${splitDemo === '750' ? 'bg-amber-600 border-amber-800 text-white' : 'bg-white border-amber-300 text-amber-900'}`}
                    >
                      6 m 150 cm = 750 cm
                    </button>
                  </div>
                </div>

                {splitDemo === '204' ? (
                  <div className="flex flex-wrap items-center justify-center gap-3 text-lg sm:text-xl font-black">
                    <span className="px-4 py-2 rounded-xl bg-white border-2 border-indigo-300 text-indigo-900">204 cm</span>
                    <span>=</span>
                    <span className="px-4 py-2 rounded-xl bg-emerald-100 border-2 border-emerald-400 text-emerald-900">200 cm (2 m)</span>
                    <span>+</span>
                    <span className="px-4 py-2 rounded-xl bg-sky-100 border-2 border-sky-400 text-sky-900">4 cm</span>
                    <span>=</span>
                    <span className="px-4 py-2 rounded-xl bg-emerald-600 text-white">2 m 4 cm</span>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-center gap-3 text-lg sm:text-xl font-black">
                    <span className="px-4 py-2 rounded-xl bg-white border-2 border-rose-300 text-rose-900">6 m 150 cm</span>
                    <span>=</span>
                    <span className="px-4 py-2 rounded-xl bg-emerald-100 border-2 border-emerald-400 text-emerald-900">600 cm</span>
                    <span>+</span>
                    <span className="px-4 py-2 rounded-xl bg-sky-100 border-2 border-sky-400 text-sky-900">150 cm</span>
                    <span>=</span>
                    <span className="px-4 py-2 rounded-xl bg-indigo-600 text-white">750 cm</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STAGE 2: Shikha & Sonu's Double Number Line */}
          {stage === 2 && (
            <div className="flex-1 flex flex-col items-center justify-center gap-5 pb-8 max-w-6xl mx-auto w-full" data-no-tap="true">
              <div className="text-center space-y-1">
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                  {tr('Shikha & Sonu’s Double Number Line (1 m = 100 cm)', 'शिखा और सोनू की डबल नंबर लाइन (1 m = 100 cm)', 'શિખા અને સોનુની ડબલ નંબર લાઇન (1 m = 100 cm)')}
                </h2>
                <p className="text-sm sm:text-base font-bold text-slate-600">
                  {tr('Tap a blank box and drag digits from 0–9 to complete the double track!', 'खाली बॉक्स चुनें और 0–9 अंक खींचकर भरें!', 'ખાલી બોક્સ દબાવો અને 0–9 અંકો ખેંચીને ભરો!')}
                </p>
              </div>

              <div className="w-full rounded-3xl bg-white/95 border-2 border-indigo-100 p-5 sm:p-7 space-y-6 shadow-xs overflow-x-auto">
                <div className="min-w-[660px] space-y-5">
                  <div className="grid grid-cols-5 gap-3 items-center text-center">
                    <div className="text-xl font-black text-indigo-800 bg-indigo-50 py-3 rounded-2xl border border-indigo-200">100 cm</div>
                    <div className="flex flex-col items-center">
                      <MultiDigitBox
                        boxKey="c200"
                        digits={boxes.boxDigits['c200'] ?? []}
                        isActive={boxes.activeBox === 'c200'}
                        onActivate={() => boxes.setActiveBox('c200')}
                        registerRef={(el) => { boxes.boxRefs.current['c200'] = el; }}
                        startDigitDrag={boxes.startDigitDrag}
                        isChecked={dnlChecked}
                        isCorrect={boxes.getNum('c200') === 200}
                        suffix="cm"
                      />
                    </div>
                    <div className="text-xl font-black text-indigo-800 bg-indigo-50 py-3 rounded-2xl border border-indigo-200">400 cm</div>
                    <div className="text-xl font-black text-indigo-800 bg-indigo-50 py-3 rounded-2xl border border-indigo-200">500 cm</div>
                    <div className="text-xl font-black text-indigo-800 bg-indigo-50 py-3 rounded-2xl border border-indigo-200">700 cm</div>
                  </div>

                  <div className="grid grid-cols-5 gap-3 items-center text-center py-1">
                    {['×100', '×100', '÷100', '÷100', '÷100'].map((op, i) => (
                      <div key={i} className="flex flex-col items-center">
                        <div className="w-full h-1.5 bg-slate-200 rounded-full relative flex items-center justify-center">
                          <span className="px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-400 text-amber-950 font-mono text-xs font-black">
                            {op}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-5 gap-3 items-center text-center">
                    <div className="text-xl font-black text-emerald-800 bg-emerald-50 py-3 rounded-2xl border border-emerald-200">1 m</div>
                    <div className="text-xl font-black text-emerald-800 bg-emerald-50 py-3 rounded-2xl border border-emerald-200">2 m</div>
                    {(['m4', 'm5', 'm7'] as const).map((k) => {
                      const expected = k === 'm4' ? 4 : k === 'm5' ? 5 : 7;
                      return (
                        <div key={k} className="flex justify-center">
                          <MultiDigitBox
                            boxKey={k}
                            digits={boxes.boxDigits[k] ?? []}
                            isActive={boxes.activeBox === k}
                            onActivate={() => boxes.setActiveBox(k)}
                            registerRef={(el) => { boxes.boxRefs.current[k] = el; }}
                            startDigitDrag={boxes.startDigitDrag}
                            isChecked={dnlChecked}
                            isCorrect={boxes.getNum(k) === expected}
                            suffix="m"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <DigitTray onStartDrag={boxes.startDigitDrag} />

              <div className="flex flex-wrap items-center gap-3">
                {DNL_BLANKS.every((b) => (boxes.boxDigits[b.key]?.length ?? 0) > 0) && !dnlAllRight && (
                  <button
                    type="button"
                    onClick={() => setDnlChecked(true)}
                    className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-base font-extrabold shadow-md cursor-pointer"
                  >
                    <Check size={18} /> {tr('Check Answer', 'उत्तर जाँचें', 'જવાબ ચકાસો')}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setDnlChecked(false);
                    boxes.clearBoxes(DNL_BLANKS.map((b) => b.key));
                  }}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white border-2 border-slate-300 text-slate-700 text-sm font-extrabold cursor-pointer"
                >
                  <RotateCcw size={15} /> {tr('Reset', 'रीसेट', 'રીસેટ')}
                </button>
                {dnlAllRight && (
                  <span className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-emerald-100 text-emerald-900 font-black">
                    <Check size={18} /> {tr('Double Number Line Complete!', 'डबल नंबर लाइन पूरी हुई!', 'ડબલ નંબર લાઇન પૂરી!')}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* STAGE 3: Storybook Intro Card for the Sari Shop Discount Game */}
          {stage === 3 && (
            <HeroStageLayout
              imageSrc="/images/far-near-hero.jpg"
              imageAlt="Shikha and Sonu's Village Sari Shop"
              badgeIcon={<ShoppingBag size={16} />}
              badgeText={tr('Let’s Play a Game · Sari Shop', 'चलो खेलें · साड़ी की दुकान', 'ચાલો રમીએ · સાડીની દુકાન')}
              badgeClass="bg-rose-100/95 text-rose-950"
              heroTitle={tr('Win a Big Sari Discount!', 'साड़ी पर बड़ा डिस्काउंट जीतें!', 'સાડી પર મોટું ડિસ્કાઉન્ટ જીતો!')}
              heroSubText={tr(
                'You are at the Sari Shop! Each hanging sari shows its length in cm — tell the shopkeeper its length in metres (m) to win up to 50% OFF!',
                'आप साड़ी की दुकान पर आए हैं! हर लटकती साड़ी पर cm में माप लिखा है — दुकानदार को मीटर (m) में बताओ और 50% तक छूट पाओ!',
                'તમે સાડીની દુકાને આવ્યા છો! દરેક સાડી પર cm માં માપ લખ્યું છે — દુકાનદારને મીટર (m) માં કહો અને 50% સુધી છૂટ મેળવો!'
              )}
              totalSteps={TOTAL_STEPS}
              stage={stage}
              onBack={back}
              onNext={next}
            />
          )}

          {/* STAGE 4: Three.js 3D Hanging Waving Sari Shop Discount Game */}
          {stage === 4 && (
            <div className="flex-1 flex flex-col items-center justify-center max-w-6xl mx-auto w-full pb-4" data-no-tap="true">
              <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 items-center">
                {/* Left: Real Three.js 3D Waving Sari (changes design & cm tag every question!) */}
                <div className="md:col-span-5 w-full h-[340px] sm:h-[430px] flex items-center justify-center">
                  <Sari3D cmValue={curQ.cm} designIndex={qIdx} />
                </div>

                {/* Right: Discount Meter, Question & 4 Options */}
                <div className="md:col-span-7 flex flex-col gap-5">
                  {/* Top Discount & Progress Pills */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {SARI_QUESTIONS.map((q, idx) => (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => setQIdx(idx)}
                          className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-black border-2 cursor-pointer transition ${
                            idx === qIdx
                              ? 'bg-indigo-600 border-indigo-800 text-white'
                              : solvedMap[q.id]
                                ? 'bg-emerald-100 border-emerald-400 text-emerald-900'
                                : 'bg-white border-slate-300 text-slate-700'
                          }`}
                        >
                          {solvedMap[q.id] ? '✓ ' : ''}#{idx + 1}
                        </button>
                      ))}
                    </div>

                    <span className="px-4 py-1.5 rounded-full bg-amber-100 border-2 border-amber-400 text-amber-950 font-black text-sm inline-flex items-center gap-1.5">
                      <Percent size={15} className="text-amber-700" />
                      {tr(`Discount: ${discountPct}% OFF`, `डिस्काउंट: ${discountPct}% छूट`, `ડિસ્કાઉન્ટ: ${discountPct}% છૂટ`)}
                    </span>
                  </div>

                  {/* Question Prompt */}
                  <div className="space-y-1">
                    <div className="text-xs font-black uppercase tracking-wider text-rose-600">
                      {tr(`Sari #${qIdx + 1} of ${SARI_QUESTIONS.length}`, `साड़ी #${qIdx + 1} / ${SARI_QUESTIONS.length}`, `સાડી #${qIdx + 1} / ${SARI_QUESTIONS.length}`)}
                    </div>
                    <h2 className="text-2xl sm:text-4xl font-black text-slate-900 leading-snug">
                      {tr(
                        `This sari is ${curQ.cm} cm long. What will it be in metres (m)?`,
                        `यह साड़ी ${curQ.cm} cm की है — तो मीटर (m) में कितनी होगी?`,
                        `આ સાડી ${curQ.cm} cm ની છે — તો મીટર (m) માં કેટલી થશે?`
                      )}
                    </h2>
                  </div>

                  {/* 4 Big Tactile Options */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {curQ.options.map((opt) => {
                      const isPicked = curPicked === opt;
                      const isCorrect = opt === curQ.correct;

                      let btnStyle = 'bg-white border-slate-300 text-slate-900 hover:border-indigo-500 hover:bg-indigo-50/40';
                      if (isPicked && isCorrect) {
                        btnStyle = 'bg-emerald-500 border-emerald-700 text-white shadow-lg scale-[1.02]';
                      } else if (isPicked && !isCorrect) {
                        btnStyle = 'bg-rose-500 border-rose-700 text-white shadow-lg';
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setPickedOpt((p) => ({ ...p, [curQ.id]: opt }));
                            if (opt === curQ.correct) {
                              setSolvedMap((s) => ({ ...s, [curQ.id]: true }));
                            }
                          }}
                          className={`py-4 px-5 rounded-2xl border-2 border-b-[5px] font-black text-2xl cursor-pointer transition-all flex items-center justify-between ${btnStyle}`}
                        >
                          <span>{opt}</span>
                          {isPicked && isCorrect && <Check size={24} />}
                          {isPicked && !isCorrect && <X size={24} />}
                        </button>
                      );
                    })}
                  </div>

                  {/* Instant Feedback + Next Sari / Coupon */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1 min-h-[48px]">
                    {curSolved ? (
                      <div className="px-4 py-2 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-emerald-950 font-black text-sm">
                        🎉 {pick(lang, curQ.hint.en, curQ.hint.hi, curQ.hint.gu)}
                      </div>
                    ) : curPicked ? (
                      <div className="px-4 py-2 rounded-2xl bg-rose-50 border-2 border-rose-300 text-rose-950 font-black text-sm">
                        💡 {tr('Hint:', 'संकेत:', 'ચાવી:')} {pick(lang, curQ.hint.en, curQ.hint.hi, curQ.hint.gu)}
                      </div>
                    ) : (
                      <span className="text-sm font-bold text-slate-500">
                        {tr('Pick the right metre measure to unlock +10% discount!', '+10% डिस्काउंट पाने के लिए सही मीटर वाला विकल्प चुनें!', '+10% ડિસ્કાઉન્ટ મેળવવા સાચો મીટર વિકલ્પ પસંદ કરો!')}
                      </span>
                    )}

                    {curSolved && qIdx < SARI_QUESTIONS.length - 1 && (
                      <button
                        type="button"
                        onClick={() => setQIdx((i) => i + 1)}
                        className="px-6 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm shadow-md cursor-pointer inline-flex items-center gap-1.5"
                      >
                        {tr('Next Sari', 'अगली साड़ी', 'આગળની સાડી')} <ArrowRight size={16} />
                      </button>
                    )}

                    {allGameDone && (
                      <div className="px-5 py-2 rounded-full bg-amber-100 border-2 border-amber-400 text-amber-950 font-black text-sm inline-flex items-center gap-1.5">
                        <Award size={18} className="text-amber-700" />
                        {tr('50% OFF Sari Coupon Won!', '50% छूट कूपन जीता!', '50% છૂટ કૂપન જીત્યું!')}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          <DragGhost dragDigit={boxes.dragDigit} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
