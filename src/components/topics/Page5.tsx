import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Check, Compass, Plus, RotateCcw, Sparkles, X } from 'lucide-react';
import { useMascot } from '../../context/MascotContext';
import { useAppContext } from '../../context/AppContext';
import { useDoubleTapHandler } from '../../hooks/useTapNavigation';
import { useI18n } from '../../i18n/useI18n';
import { StageTopBar } from '../ui/TravelVisuals';
import { FADE_STAGE, HeroStageLayout } from '../ui/Chapter5Widgets';

// 0: Hero
// 1: Visual "Kilo = 1,000" Concept (1,000 m = 1 km)
// 2: Interactive Rope-Joiner Lab
// 3: Animated 1 km Rope Bridge Builder Game (5 Rounds: 100m, 10m, 200m, 500m, 250m)
const TOTAL_STEPS = 4;

const LAB_ROPES = [
  { len: 500, needed: 2, color: 'bg-sky-500' },
  { len: 250, needed: 4, color: 'bg-emerald-500' },
  { len: 200, needed: 5, color: 'bg-amber-500' },
  { len: 100, needed: 10, color: 'bg-violet-500' },
];

interface BridgeRound {
  id: string;
  ropeLen: number;
  correct: number;
  options: number[];
  color: string;
}

const BRIDGE_ROUNDS: BridgeRound[] = [
  { id: 'r100', ropeLen: 100, correct: 10, options: [5, 10, 20, 100], color: '#8B5CF6' },
  { id: 'r10', ropeLen: 10, correct: 100, options: [10, 50, 100, 1000], color: '#EC4899' },
  { id: 'r200', ropeLen: 200, correct: 5, options: [2, 4, 5, 10], color: '#F59E0B' },
  { id: 'r500', ropeLen: 500, correct: 2, options: [2, 4, 5, 10], color: '#0EA5E9' },
  { id: 'r250', ropeLen: 250, correct: 4, options: [2, 4, 5, 8], color: '#10B981' },
];

export const Page5: React.FC = () => {
  const { setMascot, setMascotVisible, stopTimer } = useMascot();
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { tr } = useI18n();

  const [stage, setStage] = useState(0);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  // Stage 2: Rope-Joiner Lab
  const [labIdx, setLabIdx] = useState(0);
  const [ropesAdded, setRopesAdded] = useState(1);

  // Stage 3: Rope Bridge Builder Game
  const [roundIdx, setRoundIdx] = useState(0);
  const [pickedMap, setPickedMap] = useState<Record<string, number>>({});

  const curLab = LAB_ROPES[labIdx];
  const currentTotalM = ropesAdded * curLab.len;
  const labFull = currentTotalM >= 1000;

  const curRound = BRIDGE_ROUNDS[roundIdx];
  const curPick = pickedMap[curRound.id];
  const curOk = curPick === curRound.correct;
  const allRoundsOk = BRIDGE_ROUNDS.every((r) => pickedMap[r.id] === r.correct);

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
      setMascot('happy', tr('Kilo means 1,000! So 1,000 metres = 1 kilometre (1 km)!', 'किलो का मतलब है 1,000! इसलिए 1,000 मीटर = 1 किलोमीटर (1 km)!', 'કિલો એટલે 1,000! એટલે 1,000 મીટર = 1 કિલોમીટર (1 km)!'));
    } else if (stage === 2) {
      setMascot(
        labFull ? 'dance' : 'curious',
        labFull
          ? tr(`Awesome! ${curLab.needed} ropes of ${curLab.len} m make 1,000 m = 1 km!`, `वाह! ${curLab.len} m की ${curLab.needed} रस्सियों से पूरा 1,000 m = 1 km बन गया!`, `વાહ! ${curLab.len} m ના ${curLab.needed} દોરડાંથી 1,000 m = 1 km બની ગયું!`)
          : tr(`Tap "+ Add ${curLab.len} m Rope" until the bar reaches 1,000 m (1 km)!`, `जब तक पट्टी 1,000 m (1 km) न भर जाए, "+ ${curLab.len} m रस्सी जोड़ो" दबाओ!`, `જ્યાં સુધી 1,000 m (1 km) ન ભરાય ત્યાં સુધી "+ ${curLab.len} m દોરડું" દબાવો!`)
      );
    } else if (stage === 3) {
      setMascot(
        allRoundsOk ? 'dance' : curOk ? 'happy' : 'curious',
        allRoundsOk
          ? tr('Hurray! All 5 rope bridges built! 1,000 m = 1 km mastered!', 'वाह! सभी 5 रस्सी के पुल बन गए! 1,000 m = 1 km पक्का हो गया!', 'વાહ! બધા 5 દોરડાના પુલ બની ગયા! 1,000 m = 1 km પાક્કું!')
          : curOk
            ? tr(`Bridge built! ${curRound.correct} × ${curRound.ropeLen} m = 1,000 m (1 km)!`, `पुल बन गया! ${curRound.correct} × ${curRound.ropeLen} m = 1,000 m (1 km)!`, `પુલ બની ગયો! ${curRound.correct} × ${curRound.ropeLen} m = 1,000 m (1 km)!`)
            : curPick != null
              ? tr(`${curPick} × ${curRound.ropeLen} m = ${curPick * curRound.ropeLen} m (not 1,000 m!). Try another!`, `${curPick} × ${curRound.ropeLen} m = ${curPick * curRound.ropeLen} m (1,000 m नहीं!). दूसरा चुनो!`, `${curPick} × ${curRound.ropeLen} m = ${curPick * curRound.ropeLen} m (1,000 m નથી!). બીજું પસંદ કરો!`)
              : tr(`How many ${curRound.ropeLen} m ropes build the 1 km (1,000 m) bridge?`, `1 km (1,000 m) का पुल बनाने के लिए ${curRound.ropeLen} m की कितनी रस्सियाँ लगेंगी?`, `1 km (1,000 m) નો પુલ બનાવવા ${curRound.ropeLen} m ના કેટલાં દોરડાં જોઈએ?`)
      );
    }
  }, [stage, labFull, curLab, curRound, curPick, curOk, allRoundsOk, tr, setMascot, setMascotVisible, stopTimer]);

  useEffect(() => {
    if (allRoundsOk) markCompleted('page-5');
  }, [allRoundsOk, markCompleted]);

  const clueText =
    stage === 2
      ? tr(`${curLab.len} m × ${curLab.needed} = 1,000 m (1 km)!`, `${curLab.len} m × ${curLab.needed} = 1,000 m (1 km)!`, `${curLab.len} m × ${curLab.needed} = 1,000 m (1 km)!`)
      : `${curRound.ropeLen} m × ${curRound.correct} = 1,000 m (1 km)`;

  const answerText = `${curRound.correct} ropes (${curRound.correct} × ${curRound.ropeLen} m = 1,000 m)`;

  const next = () => {
    if (stage < TOTAL_STEPS - 1) setStage((s) => s + 1);
    else {
      markCompleted('page-5');
      nextTopic();
    }
  };

  const back = () => {
    if (stage > 0) setStage((s) => s - 1);
    else prevTopic();
  };

  const rootTap = useDoubleTapHandler(next, back);

  const builtMeters = curPick != null ? curPick * curRound.ropeLen : 0;
  const bridgePct = Math.min(115, (builtMeters / 1000) * 100);

  return (
    <div
      onClick={rootTap}
      className={`w-full h-full flex flex-col justify-between relative select-none overflow-y-auto overflow-x-hidden custom-scrollbar cursor-pointer ${
        stage === 0 ? '' : 'px-5 sm:px-10 lg:px-14 py-4'
      }`}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={`ch5-p5-s${stage}`}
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
              hideHelpers={stage === 1}
            />
          )}

          {/* STAGE 0: Hero */}
          {stage === 0 && (
            <HeroStageLayout
              imageSrc="/images/km-race-track.jpg"
              imageAlt="1,000 metres equals 1 kilometre"
              badgeIcon={<Compass size={16} />}
              badgeText={tr('Page 5 · Let Us Explore (p. 59)', 'पेज 5 · आइए जानें (पेज 59)', 'પાનું 5 · ચાલો જાણીએ (પાનું 59)')}
              badgeClass="bg-amber-100/95 text-amber-950"
              heroTitle={tr('1,000 m = 1 km!', '1,000 m = 1 km!', '1,000 m = 1 km!')}
              heroSubText={tr(
                'Discover what "Kilo" means, join ropes to build 1 kilometre, and build the 1 km Rope Bridge!',
                'जानें "किलो" का क्या मतलब है, रस्सियाँ जोड़कर 1 किलोमीटर बनाएँ और 1 km रस्सी का पुल बनाएँ!',
                'જાણો "કિલો" નો અર્થ શું છે, દોરડાં જોડી 1 કિલોમીટર બનાવો અને 1 km દોરડાનો પુલ બનાવો!'
              )}
              totalSteps={TOTAL_STEPS}
              stage={stage}
              onBack={back}
              onNext={next}
            />
          )}

          {/* STAGE 1: Visual "Kilo = 1,000" Concept */}
          {stage === 1 && (
            <div className="flex-1 flex flex-col items-center justify-center text-center max-w-4xl mx-auto gap-7 pb-10">
              <span className="inline-flex items-center gap-2 px-5 py-1.5 rounded-full bg-amber-100 text-amber-950 font-black text-sm">
                <Sparkles size={16} /> {tr('Golden Word: KILO', 'सुनहरा शब्द: किलो (Kilo)', 'સોનેરી શબ્દ: કિલો (Kilo)')}
              </span>

              <h1 className="text-4xl sm:text-6xl font-black text-slate-900">
                1,000 m = <span className="text-indigo-600">1 km</span>
              </h1>

              <div className="w-full max-w-2xl space-y-3">
                <div className="w-full h-16 rounded-2xl bg-gradient-to-r from-indigo-600 to-sky-500 shadow-lg flex items-center justify-between px-6 text-white font-black text-2xl sm:text-3xl">
                  <span>🛣️ {tr('1,000 metres walked', '1,000 मीटर पैदल', '1,000 મીટર ચાલ્યા')}</span>
                  <span>1 km</span>
                </div>
              </div>

              <p className="text-xl sm:text-2xl font-bold text-slate-700 leading-relaxed max-w-2xl">
                {tr(
                  '"Kilo" means 1,000! Whenever you walk 1,000 m, you have walked 1 km. It is used to measure long distances!',
                  '"किलो" का मतलब 1,000 होता है! जब हम 1,000 m चलते हैं, तो हम कहते हैं 1 km चले। यह लंबी दूरी मापने के काम आता है!',
                  '"કિલો" એટલે 1,000! જ્યારે આપણે 1,000 m ચાલીએ, ત્યારે 1 km ચાલ્યા કહેવાય. તે લાંબું અંતર માપવા વપરાય છે!'
                )}
              </p>
            </div>
          )}

          {/* STAGE 2: Interactive Rope-Joiner Lab */}
          {stage === 2 && (
            <div className="flex-1 flex flex-col items-center justify-center gap-6 max-w-5xl mx-auto w-full pb-6" data-no-tap="true">
              <h2 className="text-2xl sm:text-4xl font-black text-slate-900 text-center">
                {tr('Join Ropes to Make 1 km (1,000 m)!', '1 km (1,000 m) बनाने के लिए रस्सियाँ जोड़ो!', '1 km (1,000 m) બનાવવા દોરડાં જોડો!')}
              </h2>

              <div className="flex flex-wrap justify-center gap-2.5">
                {LAB_ROPES.map((r, i) => (
                  <button
                    key={r.len}
                    type="button"
                    onClick={() => {
                      setLabIdx(i);
                      setRopesAdded(1);
                    }}
                    className={`px-5 py-2.5 rounded-full font-black text-base border-2 cursor-pointer transition ${
                      labIdx === i
                        ? 'bg-indigo-600 border-indigo-800 text-white shadow-md'
                        : 'bg-white border-slate-300 text-slate-800 hover:border-indigo-400'
                    }`}
                  >
                    {r.len} m {tr('rope', 'रस्सी', 'દોરડું')}
                  </button>
                ))}
              </div>

              <div className="w-full bg-white rounded-3xl border-2 border-indigo-200 p-6 sm:p-8 shadow-sm space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-2xl sm:text-3xl font-black text-slate-900">
                    {ropesAdded} × {curLab.len} m = <span className="text-indigo-600">{currentTotalM} m</span>
                    {labFull && <span className="ml-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-base">= 1 km! 🎉</span>}
                  </div>
                  <div className="flex gap-2">
                    {!labFull && (
                      <button
                        type="button"
                        onClick={() => setRopesAdded((c) => Math.min(curLab.needed, c + 1))}
                        className="px-5 py-2.5 rounded-full bg-indigo-600 text-white font-black text-sm cursor-pointer inline-flex items-center gap-1.5 shadow-md"
                      >
                        <Plus size={16} /> {tr(`Add ${curLab.len} m Rope`, `${curLab.len} m रस्सी जोड़ो`, `${curLab.len} m દોરડું ઉમેરો`)}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setRopesAdded(1)}
                      className="px-4 py-2.5 rounded-full bg-slate-100 text-slate-700 font-black cursor-pointer"
                    >
                      <RotateCcw size={16} />
                    </button>
                  </div>
                </div>

                <div className="w-full h-14 bg-slate-100 rounded-2xl border-2 border-slate-300 p-1.5 flex gap-1">
                  {Array.from({ length: curLab.needed }).map((_, idx) => {
                    const filled = idx < ropesAdded;
                    return (
                      <div
                        key={idx}
                        className={`flex-1 rounded-xl flex items-center justify-center font-black text-xs sm:text-sm transition-all ${
                          filled ? `${curLab.color} text-white shadow-xs` : 'bg-white border border-dashed border-slate-300 text-slate-400'
                        }`}
                      >
                        {curLab.len}m
                      </div>
                    );
                  })}
                </div>
                <div className="flex justify-between text-xs font-black text-slate-500">
                  <span>0 m</span>
                  <span>500 m</span>
                  <span>1,000 m = 1 km</span>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 3: Animated 1 km Rope Bridge Builder Game */}
          {stage === 3 && (
            <div className="flex-1 flex flex-col items-center justify-center gap-5 max-w-5xl mx-auto w-full pb-6" data-no-tap="true">
              {/* Round Pills */}
              <div className="flex flex-wrap justify-center gap-2">
                {BRIDGE_ROUNDS.map((r, i) => {
                  const ok = pickedMap[r.id] === r.correct;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setRoundIdx(i)}
                      className={`px-4 py-1.5 rounded-full font-black text-sm border-2 cursor-pointer transition ${
                        roundIdx === i
                          ? 'bg-indigo-600 border-indigo-800 text-white shadow-sm'
                          : ok
                            ? 'bg-emerald-100 border-emerald-400 text-emerald-900'
                            : 'bg-white border-slate-300 text-slate-700'
                      }`}
                    >
                      {ok ? '✓ ' : ''}{r.ropeLen} m
                    </button>
                  );
                })}
              </div>

              {/* 2D Animated Canyon Bridge Scene */}
              <div className="w-full rounded-3xl bg-gradient-to-b from-sky-100 via-sky-50 to-cyan-100 border-2 border-sky-200 p-6 shadow-sm relative overflow-hidden">
                <div className="flex justify-between text-sm font-black text-slate-700 mb-2">
                  <span>🚙 Start (0 m)</span>
                  <span className="px-3 py-0.5 rounded-full bg-amber-100 text-amber-950">Gap = 1,000 m (1 km)</span>
                  <span>🏁 Finish (1 km)</span>
                </div>

                {/* Bridge Visual */}
                <div className="relative h-28 flex items-center">
                  {/* Left Cliff */}
                  <div className="w-16 h-24 rounded-r-2xl bg-amber-700 border-t-4 border-emerald-500 shrink-0 z-10 flex items-start justify-center pt-1">
                    <motion.span
                      animate={{ x: curOk ? 280 : 0 }}
                      transition={{ duration: 1.1, ease: 'easeInOut' }}
                      className="text-3xl inline-block"
                    >
                      🚙
                    </motion.span>
                  </div>

                  {/* River / Canyon Gap */}
                  <div className="flex-1 h-24 relative flex flex-col justify-start pt-3">
                    {/* Stretched Rope Bridge */}
                    <div className="w-full h-5 bg-white/60 rounded-full overflow-hidden border border-slate-300">
                      <motion.div
                        key={`${curRound.id}-${curPick ?? 0}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(100, bridgePct)}%` }}
                        transition={{ type: 'spring', stiffness: 120 }}
                        className="h-full rounded-full"
                        style={{
                          backgroundColor: curOk ? '#10B981' : curPick != null ? '#EF4444' : '#CBD5E1',
                        }}
                      />
                    </div>
                    <div className="text-center font-black text-sm mt-2 text-slate-800">
                      {curPick != null
                        ? `${curPick} × ${curRound.ropeLen} m = ${builtMeters.toLocaleString()} m`
                        : tr(`Need 1,000 m using ${curRound.ropeLen} m ropes!`, `${curRound.ropeLen} m रस्सी से 1,000 m पुल बनाओ!`, `${curRound.ropeLen} m દોરડાથી 1,000 m પુલ બનાવો!`)}
                    </div>
                    {/* Water */}
                    <div className="mt-auto h-7 w-full bg-sky-400/70 rounded-md" />
                  </div>

                  {/* Right Cliff */}
                  <div className="w-16 h-24 rounded-l-2xl bg-amber-700 border-t-4 border-emerald-500 shrink-0 z-10 flex items-start justify-center pt-1 text-2xl">
                    🏁
                  </div>
                </div>
              </div>

              {/* Question + 4 Big Options */}
              <div className="w-full max-w-2xl text-center space-y-4">
                <h3 className="text-2xl sm:text-3xl font-black text-slate-900">
                  {tr(
                    `How many ${curRound.ropeLen} m ropes make 1 km (1,000 m)?`,
                    `${curRound.ropeLen} m की कितनी रस्सियों से 1 km (1,000 m) बनेगा?`,
                    `${curRound.ropeLen} m ના કેટલાં દોરડાંથી 1 km (1,000 m) બને?`
                  )}
                </h3>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {curRound.options.map((opt) => {
                    const picked = curPick === opt;
                    const isRight = opt === curRound.correct;
                    let style = 'bg-white border-slate-300 text-slate-900 hover:border-indigo-500 hover:bg-indigo-50/40';
                    if (picked && isRight) style = 'bg-emerald-500 border-emerald-700 text-white shadow-lg scale-[1.03]';
                    else if (picked && !isRight) style = 'bg-rose-500 border-rose-700 text-white shadow-lg';
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setPickedMap((p) => ({ ...p, [curRound.id]: opt }))}
                        className={`py-4 px-3 rounded-2xl border-2 border-b-4 font-black text-xl cursor-pointer transition flex items-center justify-center gap-1.5 ${style}`}
                      >
                        <span>{opt}</span>
                        {picked && isRight && <Check size={20} />}
                        {picked && !isRight && <X size={20} />}
                      </button>
                    );
                  })}
                </div>

                {curOk && roundIdx < BRIDGE_ROUNDS.length - 1 && (
                  <button
                    type="button"
                    onClick={() => setRoundIdx((i) => i + 1)}
                    className="px-7 py-2.5 rounded-full bg-indigo-600 text-white font-black text-sm shadow-md cursor-pointer inline-flex items-center gap-1.5"
                  >
                    {tr('Next Rope Bridge', 'अगला पुल बनाओ', 'આગળનો પુલ બનાવો')} <ArrowRight size={16} />
                  </button>
                )}
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
