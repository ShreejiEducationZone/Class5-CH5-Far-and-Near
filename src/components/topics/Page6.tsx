import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Droplets, Flag, Plus, RotateCcw, Trophy, Users, X } from 'lucide-react';
import { useMascot } from '../../context/MascotContext';
import { useAppContext } from '../../context/AppContext';
import { useDoubleTapHandler } from '../../hooks/useTapNavigation';
import { useI18n } from '../../i18n/useI18n';
import { StageTopBar } from '../ui/TravelVisuals';
import { FADE_STAGE, HeroStageLayout } from '../ui/Chapter5Widgets';

// 0: Hero
// 1: Convert 3 km -> 3,000 m Visual Expander
// 2: Q1 Water Stations every 500 m on 2D Track
// 3: Q2 Children every 300 m on 2D Track
// 4: Q3 Red & Blue Flags every 50 m (100 m Zoom-In Trick)
const TOTAL_STEPS = 5;

export const Page6: React.FC = () => {
  const { setMascot, setMascotVisible, stopTimer } = useMascot();
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { tr } = useI18n();

  const [stage, setStage] = useState(0);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  // Stage 1: 3 km -> 3,000 m
  const [kmExpanded, setKmExpanded] = useState(false);

  // Stage 2: Water booths every 500 m
  const [waterCount, setWaterCount] = useState(1);
  const [waterPick, setWaterPick] = useState<number | null>(null);

  // Stage 3: Children every 300 m
  const [childCount, setChildCount] = useState(1);
  const [childPick, setChildPick] = useState<number | null>(null);

  // Stage 4: Flags every 50 m
  const [flagPick, setFlagPick] = useState<string | null>(null);

  const waterRight = waterPick === 5;
  const childRight = childPick === 9;
  const flagRight = flagPick === '30-30';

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
        kmExpanded ? 'dance' : 'curious',
        kmExpanded
          ? tr('Yes! 3 km = 1,000 + 1,000 + 1,000 = 3,000 m! Now every race question is super easy!', 'हाँ! 3 km = 1,000 + 1,000 + 1,000 = 3,000 m! अब सारे सवाल बिल्कुल आसान हैं!', 'હા! 3 km = 1,000 + 1,000 + 1,000 = 3,000 m! હવે બધા પ્રશ્નો એકદમ સહેલા!')
          : tr('Step 1: Turn 3 km into metres (1 km = 1,000 m) before solving!', 'पहला कदम: हल करने से पहले 3 km को मीटर में बदलो!', 'પહેલું પગલું: 3 km ને મીટરમાં ફેરવો!')
      );
    } else if (stage === 2) {
      setMascot(
        waterRight ? 'dance' : 'happy',
        waterRight
          ? tr('Exact! 5 water stations at 500, 1,000, 1,500, 2,000, and 2,500 m along the route!', 'बिल्कुल सही! रास्ते में 500, 1,000, 1,500, 2,000 और 2,500 m पर 5 पानी के स्टॉल!', 'એકદમ સાચું! રસ્તામાં 500, 1,000, 1,500, 2,000 અને 2,500 m પર 5 પાણીના બૂથ!')
          : tr('Tap "+500 m 💧" to place water stations along the route before the Finish Line (3,000 m)!', 'फ़िनिश लाइन (3,000 m) से पहले रास्ते में "+500 m 💧" दबाकर पानी के स्टॉल लगाओ!', 'ફિનિશ લાઇન (3,000 m) પહેલાં રસ્તામાં "+500 m 💧" દબાવી પાણીના બૂથ મૂકો!')
      );
    } else if (stage === 3) {
      setMascot(
        childRight ? 'dance' : 'thinking',
        childRight
          ? tr('Exact! 9 children stand from 300 m to 2,700 m to guide runners before the finish!', 'बिल्कुल सही! 300 m से 2,700 m तक 9 बच्चे रास्ता दिखाने के लिए खड़े हैं!', 'એકદમ સાચું! 300 m થી 2,700 m સુધી 9 બાળકો રસ્તો બતાવવા ઊભા છે!')
          : tr('Tap "+300 m 🧒" to place children at 300, 600, 900... before the 3,000 m Finish Line!', '3,000 m फ़िनिश लाइन से पहले 300, 600, 900... पर "+300 m 🧒" दबाकर बच्चे खड़े करो!', '3,000 m ફિનિશ લાઇન પહેલાં 300, 600, 900... પર "+300 m 🧒" દબાવી બાળકો ઊભા રાખો!')
      );
    } else if (stage === 4) {
      setMascot(
        flagRight ? 'dance' : 'curious',
        flagRight
          ? tr('Woohoo! 30 Red + 30 Blue = 60 Flags across the 3-km race!', 'वाह! पूरे 3 km दौड़ में 30 लाल + 30 नीले = 60 झंडे!', 'વાહ! આખી 3 km દોડમાં 30 લાલ + 30 વાદળી = 60 ધજા!')
          : tr('Look at the 100 m zoom: 1 Red (50 m) + 1 Blue (100 m). How many 100s in 3,000 m?', '100 m ज़ूम देखो: 1 लाल (50 m) + 1 नीला (100 m)। 3,000 m में कितने 100 हैं?', '100 m ઝૂમ જુઓ: 1 લાલ (50 m) + 1 વાદળી (100 m). 3,000 m માં કેટલા 100 છે?')
      );
    }
  }, [stage, kmExpanded, waterRight, childRight, flagRight, tr, setMascot, setMascotVisible, stopTimer]);

  useEffect(() => {
    if (flagRight) markCompleted('page-6');
  }, [flagRight, markCompleted]);

  const clueText =
    stage === 1
      ? '3 km = 3 × 1,000 m = 3,000 m'
      : stage === 2
        ? '500, 1000, 1500, 2000, 2500 m → 5 water stations before the 3,000 m finish line'
        : stage === 3
          ? '300, 600, 900, 1200, 1500, 1800, 2100, 2400, 2700 m → 9 children before finish'
          : '3,000 m ÷ 100 m = 30 pairs → 30 Red + 30 Blue = 60 Flags!';

  const answerText =
    stage === 2
      ? '5 stations (500, 1000, 1500, 2000, 2500 m)'
      : stage === 3
        ? '9 children (300 to 2,700 m)'
        : '30 Red flags & 30 Blue flags (60 total)';

  const next = () => {
    if (stage < TOTAL_STEPS - 1) setStage((s) => s + 1);
    else {
      markCompleted('page-6');
      nextTopic();
    }
  };

  const back = () => {
    if (stage > 0) setStage((s) => s - 1);
    else prevTopic();
  };

  const rootTap = useDoubleTapHandler(next, back);

  const waterPositions = Array.from({ length: waterCount }).map((_, i) => (i + 1) * 500);
  const childPositions = Array.from({ length: childCount }).map((_, i) => (i + 1) * 300);

  return (
    <div
      onClick={rootTap}
      className={`w-full h-full flex flex-col justify-between relative select-none overflow-y-auto overflow-x-hidden custom-scrollbar cursor-pointer ${
        stage === 0 ? '' : 'px-5 sm:px-10 lg:px-14 py-4'
      }`}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={`ch5-p6-s${stage}`}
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
              imageAlt="Sheena and Jennifer organising a 3-km race"
              badgeIcon={<Trophy size={16} />}
              badgeText={tr('Page 6 · Kilometre Race (p. 60)', 'पेज 6 · किलोमीटर दौड़ (पेज 60)', 'પાનું 6 · કિલોમીટર દોડ (પાનું 60)')}
              badgeClass="bg-emerald-100/95 text-emerald-950"
              heroTitle={tr('The 3-Kilometre Race!', '3 किलोमीटर की दौड़!', '3 કિલોમીટરની દોડ!')}
              heroSubText={tr(
                'Help Sheena and Jennifer set up water stations, child helpers, and red-blue flags along the 3-km track!',
                'शीना और जेनिफ़र की मदद करें — 3 km ट्रैक पर पानी के स्टॉल, बच्चे और लाल-नीले झंडे लगाएँ!',
                'શીના અને જેનિફરની મદદ કરો — 3 km ટ્રેક પર પાણીના બૂથ, બાળકો અને લાલ-વાદળી ધજા લગાવો!'
              )}
              totalSteps={TOTAL_STEPS}
              stage={stage}
              onBack={back}
              onNext={next}
            />
          )}

          {/* STAGE 1: Convert 3 km -> 3,000 m */}
          {stage === 1 && (
            <div className="flex-1 flex flex-col items-center justify-center text-center max-w-4xl mx-auto gap-7 pb-10" data-no-tap="true">
              <h2 className="text-3xl sm:text-5xl font-black text-slate-900">
                {tr('First Step: Turn 3 km into Metres!', 'पहला कदम: 3 km को मीटर में बदलें!', 'પહેલું પગલું: 3 km ને મીટરમાં ફેરવો!')}
              </h2>

              <div className="w-full max-w-2xl space-y-4">
                <div className="p-5 rounded-3xl bg-indigo-600 text-white font-black text-3xl sm:text-4xl shadow-lg">
                  🏁 3 km Race
                </div>

                {kmExpanded ? (
                  <motion.div
                    initial={{ scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="grid grid-cols-3 gap-3"
                  >
                    {[1, 2, 3].map((n) => (
                      <div key={n} className="p-4 rounded-2xl bg-emerald-100 border-2 border-emerald-400 text-emerald-950 font-black text-xl sm:text-2xl">
                        1,000 m
                      </div>
                    ))}
                  </motion.div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setKmExpanded(true)}
                    className="px-8 py-4 rounded-full bg-amber-400 hover:bg-amber-500 border-b-4 border-amber-600 text-slate-950 font-black text-xl shadow-md cursor-pointer"
                  >
                    {tr('Tap to Split 3 km into Metres!', '3 km को मीटर में तोड़ने के लिए दबाएँ!', '3 km ને મીટરમાં છૂટા પાડવા દબાવો!')}
                  </button>
                )}

                {kmExpanded && (
                  <div className="text-2xl sm:text-3xl font-black text-emerald-700">
                    = 3,000 m {tr('Total!', 'कुल!', 'કુલ!')}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STAGE 2: Q1 Water Stations every 500 m */}
          {stage === 2 && (
            <div className="flex-1 flex flex-col items-center justify-center gap-5 max-w-5xl mx-auto w-full pb-6" data-no-tap="true">
              <div className="text-center space-y-1">
                <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-sky-100 text-sky-900 font-black text-xs">
                  <Droplets size={14} /> {tr('Question 1 · Water Stations', 'प्रश्न 1 · पानी के स्टॉल', 'પ્રશ્ન 1 · પાણીના બૂથ')}
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                  {tr('Water stations are placed every 500 m along the 3,000 m race!', '3,000 m की दौड़ में हर 500 m पर पानी का स्टॉल लगाना है!', '3,000 m ની દોડમાં દર 500 m પર પાણીનું બૂથ મૂકવું છે!')}
                </h2>
              </div>

              {/* 2D Race Track */}
              <div className="w-full bg-white rounded-3xl border-2 border-sky-200 p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-black text-slate-700">
                    {tr('Positions:', 'स्थान:', 'સ્થાન:')} <span className="text-sky-700">{waterPositions.map((p) => `${p}m`).join(', ')}</span>
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setWaterCount((c) => (c < 5 ? c + 1 : 5))}
                      className="px-4 py-2 rounded-full bg-sky-600 text-white font-black text-sm cursor-pointer inline-flex items-center gap-1"
                    >
                      <Plus size={15} /> 500 m 💧
                    </button>
                    <button
                      type="button"
                      onClick={() => setWaterCount(1)}
                      className="px-3 py-2 rounded-full bg-slate-100 text-slate-700 font-black cursor-pointer"
                    >
                      <RotateCcw size={15} />
                    </button>
                  </div>
                </div>

                <div className="relative w-full h-16 bg-slate-100 rounded-full border-2 border-slate-300 px-3 flex items-center">
                  {waterPositions.map((pos) => (
                    <motion.div
                      key={pos}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      style={{ left: `${(pos / 3000) * 92 + 2}%` }}
                      className="absolute flex flex-col items-center -translate-x-1/2"
                    >
                      <span className="text-2xl">💧</span>
                      <span className="text-[10px] font-black text-sky-900">{pos}</span>
                    </motion.div>
                  ))}
                </div>
                <div className="flex justify-between text-xs font-black text-slate-500">
                  <span>0 m (Start)</span>
                  <span>1,500 m</span>
                  <span>3,000 m (Finish 🏁)</span>
                </div>
              </div>

              {/* Clean Options */}
              <div className="text-center space-y-3">
                <div className="font-black text-lg text-slate-800">
                  {tr('How many water stations are set up?', 'कुल कितने पानी के स्टॉल लगेंगे?', 'કુલ કેટલા પાણીના બૂથ બનશે?')}
                </div>
                <div className="flex flex-wrap justify-center gap-3">
                  {[4, 5, 6, 8].map((opt) => {
                    const sel = waterPick === opt;
                    const ok = sel && opt === 5;
                    const bad = sel && opt !== 5;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setWaterPick(opt)}
                        className={`px-7 py-3.5 rounded-2xl border-2 border-b-4 font-black text-xl cursor-pointer transition flex items-center gap-2 ${
                          ok ? 'bg-emerald-500 border-emerald-700 text-white' : bad ? 'bg-rose-500 border-rose-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                        }`}
                      >
                        {opt} {ok && <Check size={20} />} {bad && <X size={20} />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STAGE 3: Q2 Children every 300 m */}
          {stage === 3 && (
            <div className="flex-1 flex flex-col items-center justify-center gap-5 max-w-5xl mx-auto w-full pb-6" data-no-tap="true">
              <div className="text-center space-y-1">
                <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-amber-100 text-amber-900 font-black text-xs">
                  <Users size={14} /> {tr('Question 2 · Child Volunteers', 'प्रश्न 2 · मददगार बच्चे', 'પ્રશ્ન 2 · મદદગાર બાળકો')}
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                  {tr('Children stand every 300 m to guide runners!', 'धावकों को रास्ता दिखाने के लिए हर 300 m पर बच्चे खड़े हैं!', 'દોડવીરોને રસ્તો બતાવવા દર 300 m પર બાળકો ઊભા છે!')}
                </h2>
              </div>

              <div className="w-full bg-white rounded-3xl border-2 border-amber-200 p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-black text-sm sm:text-base text-slate-700">
                    {tr('Positions:', 'स्थान:', 'સ્થાન:')} <span className="text-amber-700">{childPositions.map((p) => `${p}m`).join(', ')}</span>
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setChildCount((c) => (c < 9 ? c + 1 : 9))}
                      className="px-4 py-2 rounded-full bg-amber-500 text-white font-black text-sm cursor-pointer inline-flex items-center gap-1"
                    >
                      <Plus size={15} /> 300 m 🧒
                    </button>
                    <button
                      type="button"
                      onClick={() => setChildCount(1)}
                      className="px-3 py-2 rounded-full bg-slate-100 text-slate-700 font-black cursor-pointer"
                    >
                      <RotateCcw size={15} />
                    </button>
                  </div>
                </div>

                <div className="relative w-full h-16 bg-amber-50 rounded-full border-2 border-amber-200 px-3 flex items-center">
                  {childPositions.map((pos) => (
                    <motion.div
                      key={pos}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      style={{ left: `${(pos / 3000) * 92 + 2}%` }}
                      className="absolute flex flex-col items-center -translate-x-1/2"
                    >
                      <span className="text-xl sm:text-2xl">🧒</span>
                      <span className="text-[10px] font-black text-amber-900">{pos}</span>
                    </motion.div>
                  ))}
                </div>
              </div>

              <div className="text-center space-y-3">
                <div className="font-black text-lg text-slate-800">
                  {tr('How many children are needed?', 'कुल कितने बच्चे चाहिए?', 'કુલ કેટલાં બાળકો જોઈએ?')}
                </div>
                <div className="flex flex-wrap justify-center gap-3">
                  {[6, 9, 10, 12].map((opt) => {
                    const sel = childPick === opt;
                    const ok = sel && opt === 9;
                    const bad = sel && opt !== 9;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setChildPick(opt)}
                        className={`px-7 py-3.5 rounded-2xl border-2 border-b-4 font-black text-xl cursor-pointer transition flex items-center gap-2 ${
                          ok ? 'bg-emerald-500 border-emerald-700 text-white' : bad ? 'bg-rose-500 border-rose-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                        }`}
                      >
                        {opt} {ok && <Check size={20} />} {bad && <X size={20} />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STAGE 4: Q3 Red & Blue Flags every 50 m (100 m Zoom Trick!) */}
          {stage === 4 && (
            <div className="flex-1 flex flex-col items-center justify-center gap-5 max-w-4xl mx-auto w-full pb-6" data-no-tap="true">
              <div className="text-center space-y-1">
                <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-rose-100 text-rose-900 font-black text-xs">
                  <Flag size={14} /> {tr('Question 3 · Red & Blue Flags Every 50 m', 'प्रश्न 3 · हर 50 m पर लाल और नीला झंडा', 'પ્રશ્ન 3 · દર 50 m પર લાલ અને વાદળી ધજા')}
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                  {tr('Easy 100 m Trick for Red & Blue Flags!', 'लाल और नीले झंडे गिनने की आसान 100 m ट्रिक!', 'લાલ અને વાદળી ધજા ગણવાની સહેલી 100 m રીત!')}
                </h2>
              </div>

              {/* 100 m Zoom Visual */}
              <div className="w-full bg-white rounded-3xl border-2 border-indigo-200 p-6 shadow-sm space-y-4">
                <div className="grid grid-cols-3 items-center text-center bg-slate-50 rounded-2xl p-4 border border-slate-200">
                  <div>
                    <div className="text-2xl">🏁</div>
                    <div className="font-black text-sm">0 m</div>
                  </div>
                  <div>
                    <div className="text-3xl">🚩</div>
                    <div className="font-black text-rose-600">50 m · 1 Red</div>
                  </div>
                  <div>
                    <div className="text-3xl">🟦</div>
                    <div className="font-black text-blue-600">100 m · 1 Blue</div>
                  </div>
                </div>
                <div className="text-center font-black text-indigo-900 text-base sm:text-lg">
                  {tr(
                    'Every 100 m has 1 Red + 1 Blue! Since 3,000 m has thirty (30) 100-m parts:',
                    'हर 100 m में 1 लाल + 1 नीला! 3,000 m में तीस (30) हिस्से हैं, तो:',
                    'દર 100 m માં 1 લાલ + 1 વાદળી! 3,000 m માં ત્રીસ (30) ભાગ છે, તો:'
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 w-full">
                {[
                  { id: '30-30', label: '30 Red flags & 30 Blue flags (60 total)' },
                  { id: '15-15', label: '15 Red flags & 15 Blue flags (30 total)' },
                  { id: '50-50', label: '50 Red flags & 50 Blue flags (100 total)' },
                  { id: '60-60', label: '60 Red flags & 60 Blue flags (120 total)' },
                ].map((opt) => {
                  const sel = flagPick === opt.id;
                  const ok = sel && opt.id === '30-30';
                  const bad = sel && opt.id !== '30-30';
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setFlagPick(opt.id)}
                      className={`py-4 px-5 rounded-2xl border-2 border-b-4 font-black text-base sm:text-lg cursor-pointer transition flex items-center justify-between ${
                        ok ? 'bg-emerald-500 border-emerald-700 text-white shadow-lg' : bad ? 'bg-rose-500 border-rose-700 text-white' : 'bg-white border-slate-300 text-slate-900 hover:border-indigo-400'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {ok && <Check size={22} />}
                      {bad && <X size={22} />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
