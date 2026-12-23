import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, ArrowRightLeft, Check, X } from 'lucide-react';
import { useMascot } from '../../context/MascotContext';
import { useAppContext } from '../../context/AppContext';
import { useDoubleTapHandler } from '../../hooks/useTapNavigation';
import { useI18n } from '../../i18n/useI18n';
import { StageTopBar } from '../ui/TravelVisuals';
import { FADE_STAGE, HeroStageLayout } from '../ui/Chapter5Widgets';

// 0: Hero
// 1: Double Number Line 1(a) cm <-> mm (x10) — Clean Track + 4 MCQ Options
// 2: Double Number Line 1(b) m <-> cm (x100) — Clean Track + 4 MCQ Options
// 3: Double Number Line 1(c) km <-> m (x1000) — Clean Track + 4 MCQ Options
// 4: Let Us Do Q2 (a)-(g) + 89 mm worked example — 2D Split Visual + 4 MCQ Options
const TOTAL_STEPS = 5;

interface DnlNode {
  key?: string;
  topText: string;
  botText: string;
  missing?: 'top' | 'bot';
  expectedText?: string;
  options?: string[];
}

const DNL_1A: DnlNode[] = [
  { topText: '1 cm', botText: '10 mm' },
  { key: 'a1', topText: '7 cm', botText: '? mm', missing: 'bot', expectedText: '70 mm', options: ['70 mm', '700 mm', '17 mm', '7 mm'] },
  { key: 'a2', topText: '15 cm', botText: '? mm', missing: 'bot', expectedText: '150 mm', options: ['15 mm', '150 mm', '1,500 mm', '25 mm'] },
  { key: 'a3', topText: '? cm', botText: '250 mm', missing: 'top', expectedText: '25 cm', options: ['2.5 cm', '25 cm', '250 cm', '2,500 cm'] },
  { key: 'a4', topText: '? cm', botText: '320 mm', missing: 'top', expectedText: '32 cm', options: ['32 cm', '320 cm', '3,200 cm', '30 cm'] },
  { key: 'a5', topText: '? cm', botText: '450 mm', missing: 'top', expectedText: '45 cm', options: ['450 cm', '45 cm', '40 cm', '54 cm'] },
  { key: 'a6', topText: '50 cm', botText: '? mm', missing: 'bot', expectedText: '500 mm', options: ['5 mm', '50 mm', '500 mm', '5,000 mm'] },
];

const DNL_1B: DnlNode[] = [
  { topText: '1 m', botText: '100 cm' },
  { key: 'b1', topText: '4 m', botText: '? cm', missing: 'bot', expectedText: '400 cm', options: ['40 cm', '400 cm', '4,000 cm', '140 cm'] },
  { key: 'b2', topText: '10 m', botText: '? cm', missing: 'bot', expectedText: '1,000 cm', options: ['100 cm', '1,000 cm', '10,000 cm', '110 cm'] },
  { key: 'b3', topText: '? m', botText: '1,200 cm', missing: 'top', expectedText: '12 m', options: ['120 m', '12 m', '1,200 m', '21 m'] },
  { key: 'b4', topText: '? m', botText: '1,400 cm', missing: 'top', expectedText: '14 m', options: ['14 m', '140 m', '1,400 m', '41 m'] },
  { key: 'b5', topText: '? m', botText: '1,700 cm', missing: 'top', expectedText: '17 m', options: ['170 m', '17 m', '71 m', '1,700 m'] },
  { key: 'b6', topText: '21 m', botText: '? cm', missing: 'bot', expectedText: '2,100 cm', options: ['210 cm', '2,100 cm', '21,000 cm', '120 cm'] },
];

const DNL_1C: DnlNode[] = [
  { topText: '1 km', botText: '1,000 m' },
  { key: 'c1', topText: '9 km', botText: '? m', missing: 'bot', expectedText: '9,000 m', options: ['90 m', '900 m', '9,000 m', '90,000 m'] },
  { key: 'c2', topText: '25 km', botText: '? m', missing: 'bot', expectedText: '25,000 m', options: ['250 m', '2,500 m', '25,000 m', '250,000 m'] },
  { key: 'c3', topText: '? km', botText: '41,000 m', missing: 'top', expectedText: '41 km', options: ['41 km', '410 km', '4,100 km', '14 km'] },
  { key: 'c4', topText: '? km', botText: '55,000 m', missing: 'top', expectedText: '55 km', options: ['550 km', '55 km', '5,500 km', '50 km'] },
  { key: 'c5', topText: '? km', botText: '67,000 m', missing: 'top', expectedText: '67 km', options: ['67 km', '670 km', '76 km', '6,700 km'] },
  { key: 'c6', topText: '82 km', botText: '? m', missing: 'bot', expectedText: '82,000 m', options: ['820 m', '8,200 m', '82,000 m', '820,000 m'] },
];

interface Q2Item {
  id: string;
  label: string;
  correct: string;
  options: string[];
  rule: string;
  partA: string;
  partB: string;
}

const Q2_ITEMS: Q2Item[] = [
  { id: '2a', label: '4 cm 5 mm =', correct: '45 mm', options: ['45 mm', '405 mm', '9 mm', '450 mm'], rule: '1 cm = 10 mm', partA: '40 mm', partB: '+ 5 mm' },
  { id: '2b', label: '89 mm =', correct: '8 cm 9 mm', options: ['8 cm 9 mm', '89 cm', '80 cm 9 mm', '9 cm 8 mm'], rule: '10 mm = 1 cm', partA: '80 mm → 8 cm', partB: '9 mm' },
  { id: '2c', label: '234 cm =', correct: '2,340 mm', options: ['23.4 mm', '2,340 mm', '234 mm', '23,400 mm'], rule: '1 cm = 10 mm', partA: '234 × 10', partB: '2,340 mm' },
  { id: '2d', label: '514 mm =', correct: '51 cm 4 mm', options: ['5 cm 14 mm', '51 cm 4 mm', '510 cm 4 mm', '51 cm 40 mm'], rule: '10 mm = 1 cm', partA: '510 mm → 51 cm', partB: '4 mm' },
  { id: '2e', label: '6 m 34 cm =', correct: '634 cm', options: ['634 cm', '6,034 cm', '63.4 cm', '643 cm'], rule: '1 m = 100 cm', partA: '600 cm', partB: '+ 34 cm' },
  { id: '2f', label: '20 m 12 cm =', correct: '2,012 cm', options: ['212 cm', '2,012 cm', '20,012 cm', '2,120 cm'], rule: '1 m = 100 cm', partA: '2,000 cm', partB: '+ 12 cm' },
  { id: '2g', label: '397 m =', correct: '39,700 cm', options: ['3,970 cm', '39,700 cm', '397 cm', '397,000 cm'], rule: '1 m = 100 cm', partA: '397 × 100', partB: '39,700 cm' },
];

export const Page9: React.FC = () => {
  const { setMascot, setMascotVisible, stopTimer } = useMascot();
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { tr } = useI18n();

  const [stage, setStage] = useState(0);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const [activeSlotIdx, setActiveSlotIdx] = useState<number>(1);
  const [dnlPicks, setDnlPicks] = useState<Record<string, string>>({});
  const [q2Idx, setQ2Idx] = useState(0);
  const [q2Picks, setQ2Picks] = useState<Record<string, string>>({});

  const curNodes = stage === 1 ? DNL_1A : stage === 2 ? DNL_1B : DNL_1C;
  const activeNode = curNodes[activeSlotIdx] ?? curNodes[1];

  const isNodeCorrect = (n: DnlNode) => !!n.key && dnlPicks[n.key] === n.expectedText;

  const curQ2 = Q2_ITEMS[q2Idx];
  const curQ2Ok = q2Picks[curQ2.id] === curQ2.correct;
  const allQ2Ok = Q2_ITEMS.every((item) => q2Picks[item.id] === item.correct);

  useEffect(() => {
    setShowClue(false);
    setShowAnswer(false);
    if (stage >= 1 && stage <= 3) setActiveSlotIdx(1);
  }, [stage]);

  useEffect(() => {
    stopTimer();
    if (stage === 0) {
      setMascotVisible(false);
      return;
    }
    setMascotVisible(true);
    if (stage === 1) {
      setMascot('happy', tr('Tap any blank on the cm ↔ mm line, then pick the matching option below! (1 cm = 10 mm)', 'cm ↔ mm लाइन पर किसी खाली जगह पर टैप करें और नीचे सही विकल्प चुनें! (1 cm = 10 mm)', 'cm ↔ mm લાઇન પર કોઈ ખાલી જગ્યા પર ટૅપ કરી નીચે સાચો વિકલ્પ પસંદ કરો!'));
    } else if (stage === 2) {
      setMascot('curious', tr('1 m = 100 cm! Tap any blank on the track and pick the right value!', '1 m = 100 cm! लाइन पर खाली जगह चुनें और सही उत्तर पर टैप करें!', '1 m = 100 cm! લાઇન પર ખાલી જગ્યા પસંદ કરી સાચો જવાબ ચૂંટો!'));
    } else if (stage === 3) {
      setMascot('thinking', tr('1 km = 1,000 m! Pick the right km or m conversion below!', '1 km = 1,000 m! नीचे सही km या m विकल्प चुनें!', '1 km = 1,000 m! નીચે સાચો km કે m વિકલ્પ પસંદ કરો!'));
    } else if (stage === 4) {
      setMascot(curQ2Ok ? 'dance' : 'happy', curQ2Ok ? tr('Spot on! Try all tabs (a) through (g)!', 'बिल्कुल सही! (a) से (g) तक सभी सवाल हल करो!', 'એકદમ સાચું! (a) થી (g) બધા દાખલા ગણો!') : tr('Example: 89 mm = 80 mm + 9 mm = 8 cm 9 mm! Pick the right answer!', 'उदाहरण: 89 mm = 80 mm + 9 mm = 8 cm 9 mm! सही विकल्प चुनो!', 'ઉદાહરણ: 89 mm = 80 mm + 9 mm = 8 cm 9 mm! સાચો વિકલ્પ પસંદ કરો!'));
    }
  }, [stage, curQ2Ok, tr, setMascot, setMascotVisible, stopTimer]);

  useEffect(() => {
    if (allQ2Ok) markCompleted('page-9');
  }, [allQ2Ok, markCompleted]);

  const clueText =
    stage === 1
      ? '1 cm = 10 mm → multiply by 10 or divide by 10'
      : stage === 2
        ? '1 m = 100 cm → multiply by 100 or divide by 100'
        : stage === 3
          ? '1 km = 1,000 m → multiply by 1,000 or divide by 1,000'
          : '89 mm = 80 mm + 9 mm = 8 cm 9 mm';

  const answerText =
    stage === 1
      ? '70 mm, 150 mm, 25 cm, 32 cm, 45 cm, 500 mm'
      : stage === 2
        ? '400 cm, 1,000 cm, 12 m, 14 m, 17 m, 2,100 cm'
        : stage === 3
          ? '9,000 m, 25,000 m, 41 km, 55 km, 67 km, 82,000 m'
          : '45 mm · 8 cm 9 mm · 2,340 mm · 51 cm 4 mm · 634 cm · 2,012 cm · 39,700 cm';

  const next = () => {
    if (stage < TOTAL_STEPS - 1) setStage((s) => s + 1);
    else {
      markCompleted('page-9');
      nextTopic();
    }
  };

  const back = () => {
    if (stage > 0) setStage((s) => s - 1);
    else prevTopic();
  };

  const rootTap = useDoubleTapHandler(
    () => next(),
    () => back()
  );

  const renderDnlStage = (title: string, factorLabel: string, accentBorder: string) => (
    <div className="flex-1 flex flex-col items-center justify-center gap-6 max-w-5xl mx-auto w-full pb-6" onClick={(e) => e.stopPropagation()}>
      <div className="text-center space-y-1">
        <span className="px-4 py-1 rounded-full bg-amber-100 text-amber-950 font-black text-xs">{factorLabel}</span>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900">{title}</h2>
      </div>

      {/* Spacious Visual Double Number Line Track */}
      <div className={`w-full bg-white rounded-3xl border-2 ${accentBorder} p-5 sm:p-7 shadow-sm overflow-x-auto`}>
        <div className="min-w-[680px] relative py-2">
          <div className="absolute left-6 right-6 top-[26px] h-1 bg-indigo-200 rounded-full" />
          <div className="absolute left-6 right-6 bottom-[26px] h-1 bg-emerald-200 rounded-full" />

          <div className="grid grid-cols-7 gap-2 relative z-10 text-center">
            {curNodes.map((node, idx) => {
              const isBlank = !!node.key;
              const isSel = idx === activeSlotIdx;
              const solved = isNodeCorrect(node);
              const topDisplay = node.missing === 'top' ? (solved ? node.expectedText : node.topText) : node.topText;
              const botDisplay = node.missing === 'bot' ? (solved ? node.expectedText : node.botText) : node.botText;

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={!isBlank}
                  onClick={() => isBlank && setActiveSlotIdx(idx)}
                  className={`flex flex-col items-center gap-5 py-1.5 rounded-2xl transition ${
                    isBlank ? 'cursor-pointer hover:bg-slate-50' : 'cursor-default'
                  } ${isSel ? 'bg-indigo-50/80 ring-2 ring-indigo-500' : ''}`}
                >
                  <span
                    className={`px-2.5 py-1 rounded-xl text-sm font-black border ${
                      node.missing === 'top'
                        ? solved
                          ? 'bg-emerald-500 border-emerald-700 text-white'
                          : isSel
                            ? 'bg-indigo-600 border-indigo-800 text-white'
                            : 'bg-white border-indigo-300 text-indigo-700'
                        : 'bg-indigo-50 border-indigo-200 text-indigo-950'
                    }`}
                  >
                    {topDisplay}
                  </span>

                  <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />

                  <span
                    className={`px-2.5 py-1 rounded-xl text-sm font-black border ${
                      node.missing === 'bot'
                        ? solved
                          ? 'bg-emerald-500 border-emerald-700 text-white'
                          : isSel
                            ? 'bg-indigo-600 border-indigo-800 text-white'
                            : 'bg-white border-emerald-400 text-emerald-800'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-950'
                    }`}
                  >
                    {botDisplay}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Focused Single-Blank 4 MCQ Options */}
      {activeNode.key && activeNode.options && (
        <div className="w-full max-w-2xl flex flex-col items-center gap-4">
          <div className="text-xl sm:text-2xl font-black text-slate-900">
            {activeNode.missing === 'bot' ? `${activeNode.topText} = ?` : `${activeNode.botText} = ?`}
          </div>
          <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-3">
            {activeNode.options.map((opt) => {
              const isPicked = dnlPicks[activeNode.key!] === opt;
              const isCorrect = opt === activeNode.expectedText;
              let style = 'bg-white border-slate-300 text-slate-900 hover:border-indigo-500';
              if (isPicked && isCorrect) style = 'bg-emerald-500 border-emerald-700 text-white shadow-lg';
              else if (isPicked && !isCorrect) style = 'bg-rose-500 border-rose-700 text-white shadow-lg';

              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    setDnlPicks((p) => ({ ...p, [activeNode.key!]: opt }));
                    if (isCorrect && activeSlotIdx < curNodes.length - 1) {
                      window.setTimeout(() => setActiveSlotIdx((i) => Math.min(curNodes.length - 1, i + 1)), 450);
                    }
                  }}
                  className={`py-3.5 px-4 rounded-2xl border-2 border-b-4 font-black text-lg cursor-pointer transition flex items-center justify-center gap-1.5 ${style}`}
                >
                  <span>{opt}</span>
                  {isPicked && isCorrect && <Check size={18} />}
                  {isPicked && !isCorrect && <X size={18} />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div
      onClick={rootTap}
      className={`w-full h-full flex flex-col justify-between relative select-none overflow-y-auto overflow-x-hidden custom-scrollbar cursor-pointer ${
        stage === 0 ? '' : 'px-5 sm:px-10 lg:px-14 py-4'
      }`}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={`ch5-p9-s${stage}`}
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

          {stage === 0 && (
            <HeroStageLayout
              imageSrc="/images/long-distance-tools.jpg"
              imageAlt="Double number lines and unit conversions"
              badgeIcon={<ArrowRightLeft size={16} />}
              badgeText={tr('Page 9 · Double Number Lines (p. 63)', 'पेज 9 · दोहरी संख्या रेखा (पेज 63)', 'પાનું 9 · બેવડી સંખ્યા રેખા')}
              badgeClass="bg-sky-100/95 text-sky-950"
              heroTitle={tr('Double Number Lines!', 'दोहरी संख्या रेखा!', 'બેવડી સંખ્યા રેખા!')}
              heroSubText={tr(
                'Jump smoothly between mm, cm, m, and km using ×10, ×100, and ×1,000 double number lines!',
                '×10, ×100 और ×1,000 की मदद से mm, cm, m और km के बीच आसानी से बदलना सीखो!',
                '×10, ×100 અને ×1,000 ની મદદથી mm, cm, m અને km વચ્ચે ફેરફાર શીખો!'
              )}
              totalSteps={TOTAL_STEPS}
              stage={stage}
              onBack={back}
              onNext={next}
            />
          )}

          {stage === 1 && renderDnlStage('1 (a) Double Number Line: cm ↔ mm', '1 cm = 10 mm (×10)', 'border-amber-200')}
          {stage === 2 && renderDnlStage('1 (b) Double Number Line: m ↔ cm', '1 m = 100 cm (×100)', 'border-sky-200')}
          {stage === 3 && renderDnlStage('1 (c) Double Number Line: km ↔ m', '1 km = 1,000 m (×1,000)', 'border-emerald-200')}

          {stage === 4 && (
            <div className="flex-1 flex flex-col items-center justify-center gap-6 max-w-5xl mx-auto w-full pb-6" onClick={(e) => e.stopPropagation()}>
              <div className="flex flex-wrap justify-center gap-2">
                {Q2_ITEMS.map((item, i) => {
                  const ok = q2Picks[item.id] === item.correct;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setQ2Idx(i)}
                      className={`px-4 py-1.5 rounded-full text-sm font-black border-2 cursor-pointer transition ${
                        q2Idx === i ? 'bg-indigo-600 border-indigo-800 text-white' : ok ? 'bg-emerald-100 border-emerald-400 text-emerald-900' : 'bg-white border-slate-300 text-slate-700'
                      }`}
                    >
                      ({String.fromCharCode(97 + i)}) {ok && '✓'}
                    </button>
                  );
                })}
              </div>

              <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                {/* Left: Clean Box-Free Place-Value Split Visual */}
                <div className="lg:col-span-5 flex flex-col items-center justify-center">
                  <svg viewBox="0 0 380 220" className="w-full max-w-[390px] overflow-visible">
                    <rect x="65" y="16" width="250" height="48" rx="24" fill="#eef2ff" stroke="#6366f1" strokeWidth="3" />
                    <text x="190" y="46" textAnchor="middle" className="fill-indigo-950 font-black text-[22px]">
                      {curQ2.label.replace(' =', '')}
                    </text>

                    <path d="M140 64 C140 96, 95 92, 95 120" fill="none" stroke="#6366f1" strokeWidth="3" strokeDasharray="5 4" />
                    <path d="M240 64 C240 96, 285 92, 285 120" fill="none" stroke="#f59e0b" strokeWidth="3" strokeDasharray="5 4" />

                    <rect x="125" y="76" width="130" height="24" rx="12" fill="#fef3c7" />
                    <text x="190" y="92" textAnchor="middle" className="fill-amber-900 font-black text-[11px]">{curQ2.rule}</text>

                    <rect x="18" y="122" width="154" height="58" rx="18" fill="#eef2ff" stroke="#6366f1" strokeWidth="2.5" />
                    <text x="95" y="156" textAnchor="middle" className="fill-indigo-950 font-black text-[15px]">
                      {curQ2Ok || showAnswer ? curQ2.partA : '?'}
                    </text>

                    <rect x="208" y="122" width="154" height="58" rx="18" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2.5" />
                    <text x="285" y="156" textAnchor="middle" className="fill-amber-950 font-black text-[15px]">
                      {curQ2Ok || showAnswer ? curQ2.partB : '?'}
                    </text>

                    <text x="190" y="206" textAnchor="middle" className="fill-slate-600 font-extrabold text-[13px]">
                      {curQ2Ok ? `= ${curQ2.correct} ✓` : 'Example: 89 mm = 80 mm + 9 mm = 8 cm 9 mm'}
                    </text>
                  </svg>
                </div>

                {/* Right: Question & 4 Crisp MCQ Options */}
                <div className="lg:col-span-7 flex flex-col gap-5">
                  <span className="inline-flex w-fit items-center gap-1.5 px-4 py-1.5 rounded-full bg-indigo-100 text-indigo-950 text-xs font-extrabold">
                    {tr('Let Us Do: Convert Units (a) – (g)', 'आओ करें: इकाइयाँ बदलो (a) – (g)', 'ચાલો કરીએ: એકમો ફેરવો (a) – (g)')}
                  </span>
                  <h2 className="text-3xl sm:text-4xl font-black text-slate-900">{curQ2.label} ?</h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {curQ2.options.map((opt) => {
                      const isPicked = q2Picks[curQ2.id] === opt;
                      const isCorrect = opt === curQ2.correct;
                      let style = 'bg-white border-slate-300 text-slate-900 hover:border-indigo-500';
                      if (isPicked && isCorrect) style = 'bg-emerald-500 border-emerald-700 text-white shadow-lg';
                      else if (isPicked && !isCorrect) style = 'bg-rose-500 border-rose-700 text-white shadow-lg';

                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setQ2Picks((p) => ({ ...p, [curQ2.id]: opt }))}
                          className={`py-4 px-5 rounded-2xl border-2 border-b-4 font-black text-xl cursor-pointer transition flex items-center justify-between ${style}`}
                        >
                          <span>{opt}</span>
                          {isPicked && isCorrect && <Check size={22} />}
                          {isPicked && !isCorrect && <X size={22} />}
                        </button>
                      );
                    })}
                  </div>

                  {curQ2Ok && q2Idx < Q2_ITEMS.length - 1 && (
                    <button
                      type="button"
                      onClick={() => setQ2Idx((i) => i + 1)}
                      className="w-fit px-6 py-2.5 rounded-full bg-indigo-600 text-white font-black text-sm cursor-pointer inline-flex items-center gap-1.5 shadow-md"
                    >
                      {tr('Next Conversion', 'अगला सवाल', 'આગળનો દાખલો')} <ArrowRight size={16} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
