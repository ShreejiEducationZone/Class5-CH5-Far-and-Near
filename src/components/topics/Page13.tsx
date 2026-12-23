import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Construction, IndianRupee, Scissors, Sparkles, X } from 'lucide-react';
import { useMascot } from '../../context/MascotContext';
import { useAppContext } from '../../context/AppContext';
import { useDoubleTapHandler } from '../../hooks/useTapNavigation';
import { useI18n } from '../../i18n/useI18n';
import { StageTopBar } from '../ui/TravelVisuals';
import { FADE_STAGE, HeroStageLayout } from '../ui/Chapter5Widgets';

const TOTAL_STEPS = 4;

interface ClothSlot {
  key: string;
  topText: string;
  botText: string;
  missing: 'top' | 'bot';
  expected: string;
  options: string[];
}

const CLOTH_SLOTS: ClothSlot[] = [
  { key: 'c10', topText: '10 m', botText: '? ₹', missing: 'bot', expected: '₹200', options: ['₹150', '₹200', '₹250', '₹300'] },
  { key: 'c20', topText: '20 m', botText: '? ₹', missing: 'bot', expected: '₹400', options: ['₹300', '₹400', '₹500', '₹600'] },
  { key: 'c40', topText: '40 m', botText: '? ₹', missing: 'bot', expected: '₹800', options: ['₹600', '₹800', '₹1,000', '₹1,200'] },
  { key: 'm2000', topText: '? m', botText: '₹2,000', missing: 'top', expected: '100 m', options: ['80 m', '100 m', '120 m', '200 m'] },
];

const SARI_OPTIONS = ['10 m · ₹500', '5 m · ₹250', '10 m · ₹250', '20 m · ₹1,000'];
const ROAD_OPTIONS = ['2 km 100 m', '2 km 600 m', '1 km 200 m', '2 km 10 m'];

export const Page13: React.FC = () => {
  const { setMascot, setMascotVisible, stopTimer } = useMascot();
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { tr } = useI18n();

  const [stage, setStage] = useState(0);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const [slotIdx, setSlotIdx] = useState(0);
  const [clothPicks, setClothPicks] = useState<Record<string, string>>({});
  const [sariPick, setSariPick] = useState<string | null>(null);
  const [roadPick, setRoadPick] = useState<string | null>(null);

  const s1Ok = CLOTH_SLOTS.every((s) => clothPicks[s.key] === s.expected);
  const s2Ok = sariPick === '10 m · ₹500';
  const s3Ok = roadPick === '2 km 100 m';

  const activeSlot = CLOTH_SLOTS[slotIdx];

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
      setMascot(s1Ok ? 'dance' : 'happy', s1Ok ? tr('Super! 1 m = ₹20, so 10 m = ₹200, 20 m = ₹400, 40 m = ₹800, 100 m = ₹2,000!', 'शाबाश! 1 m = ₹20, तो 100 m = ₹2,000!', 'શાબાશ! 1 m = ₹20, તો 100 m = ₹2,000!') : tr('5 m cloth costs ₹100 → 1 m costs ₹20! Tap each blank and pick the matching cost or length!', '5 m = ₹100 → 1 m = ₹20! हर खाली जगह के लिए सही उत्तर चुनो!', '5 m = ₹100 → 1 m = ₹20! દરેક ખાલી જગ્યા માટે સાચો જવાબ પસંદ કરો!'));
    } else if (stage === 2) {
      setMascot(s2Ok ? 'dance' : 'curious', s2Ok ? tr('10 m thread costs ₹500! Anita’s sari embroidery is ready!', '10 m धागे की कीमत ₹500! अनीता की कढ़ाई तैयार!', '10 m દોરાની કિંમત ₹500! અનિતાનું ભરતકામ તૈયાર!') : tr('50 cm sari needs 1 m thread, so 5 m (500 cm) sari needs 10 m thread! Pick the thread & cost!', '50 cm साड़ी के लिए 1 m धागा, तो 5 m के लिए 10 m धागा! सही उत्तर चुनो!', '50 cm સાડી માટે 1 m દોરો, તો 5 m માટે 10 m દોરો! સાચો જવાબ પસંદ કરો!'));
    } else if (stage === 3) {
      setMascot(s3Ok ? 'dance' : 'thinking', s3Ok ? tr('12 km 600 m ÷ 6 = 2 km 100 m laid each day!', '12 km 600 m ÷ 6 = रोज़ 2 km 100 m सड़क बनी!', '12 km 600 m ÷ 6 = રોજ 2 km 100 m રસ્તો બન્યો!') : tr('Divide 12 km by 6 AND 600 m by 6, then pick the daily road length!', '12 km को 6 से और 600 m को 6 से भाग दो, और सही विकल्प चुनो!', '12 km ને 6 વડે અને 600 m ને 6 વડે ભાગી સાચો વિકલ્પ પસંદ કરો!'));
    }
  }, [stage, s1Ok, s2Ok, s3Ok, tr, setMascot, setMascotVisible, stopTimer]);

  useEffect(() => {
    if (s3Ok) markCompleted('page-13');
  }, [s3Ok, markCompleted]);

  const clueText =
    stage === 1
      ? tr('×2 gives 10 m → ₹200, ×2 gives 20 m → ₹400, ×2 gives 40 m → ₹800, ₹2,000 ÷ 20 = 100 m.', '5 m → ₹100, 10 m → ₹200, 20 m → ₹400, 40 m → ₹800, 100 m → ₹2,000.', '5 m → ₹100, 10 m → ₹200, 20 m → ₹400, 40 m → ₹800, 100 m → ₹2,000.')
      : stage === 2
        ? tr('5 m = 500 cm. 500 ÷ 50 = 10 → 10 m thread × ₹50 = ₹500.', '5 m = 500 cm = 10 × 50 cm → 10 m धागा × ₹50 = ₹500.', '5 m = 500 cm = 10 × 50 cm → 10 m દોરો × ₹50 = ₹500.')
        : tr('12 ÷ 6 = 2 km, 600 ÷ 6 = 100 m.', '12 ÷ 6 = 2 km, 600 ÷ 6 = 100 m.', '12 ÷ 6 = 2 km, 600 ÷ 6 = 100 m.');

  const answerText =
    stage === 1
      ? '10 m = ₹200 · 20 m = ₹400 · 40 m = ₹800 · 100 m = ₹2,000'
      : stage === 2
        ? '10 m thread, ₹500'
        : '2 km 100 m per day';

  const next = () => {
    if (stage < TOTAL_STEPS - 1) setStage((s) => s + 1);
    else {
      markCompleted('page-13');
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
          imageSrc="/images/far-near-hero.jpg"
          imageAlt="Cloth double number line, embroidery and road division"
          badgeIcon={<IndianRupee size={15} />}
          badgeText={tr('Page 11 · Scaling & Dividing Lengths', 'पेज 11 · लागत, धागा और भाग', 'પાનું 11 · કિંમત, દોરો અને ભાગાકાર')}
          badgeClass="bg-teal-100/95 text-teal-950"
          heroTitle={tr('Cloth Cost, Thread & Road Division!', 'कपड़े की कीमत, धागा और सड़क का भाग!', 'કાપડની કિંમત, દોરો અને રસ્તાનો ભાગાકાર!')}
          heroSubText={tr(
            'Scale bag cloth costs on a double number line, calculate Anita’s embroidery thread, and divide a 12 km 600 m road across 6 days!',
            'थैले के कपड़े की कीमत निकालो, अनीता की साड़ी का धागा गिनो, और 6 दिनों में बनी सड़क का हिसाब लगाओ!',
            'થેલાના કાપડની કિંમત ગણો, અનિતાની સાડીનો દોરો શોધો અને 6 દિવસમાં બનેલા રસ્તાનો ભાગાકાર કરો!'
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
          {stage === 1 && (
            <div className="w-full flex flex-col items-center gap-6" onClick={(e) => e.stopPropagation()}>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 text-center">
                {tr('Q2. 5 m cloth costs ₹100 (1 m = ₹20). Complete the line!', 'प्र.2 5 m कपड़ा = ₹100 (1 m = ₹20). संख्या रेखा भरो!', 'પ્ર.2 5 m કાપડ = ₹100 (1 m = ₹20). સંખ્યા રેખા પૂરી કરો!')}
              </h2>

              <div className="w-full bg-white rounded-3xl border-2 border-teal-200 p-5 shadow-sm overflow-x-auto">
                <div className="min-w-[640px] grid grid-cols-5 gap-3 text-center items-center">
                  <div className="p-3 rounded-2xl bg-teal-100 font-black text-teal-950">
                    <div>5 m</div>
                    <div className="border-t border-teal-400 my-1" />
                    <div>₹100</div>
                  </div>
                  {CLOTH_SLOTS.map((slot, idx) => {
                    const solved = clothPicks[slot.key] === slot.expected;
                    const isSel = idx === slotIdx;
                    const topDisp = slot.missing === 'top' ? (solved ? slot.expected : slot.topText) : slot.topText;
                    const botDisp = slot.missing === 'bot' ? (solved ? slot.expected : slot.botText) : slot.botText;
                    return (
                      <button
                        key={slot.key}
                        type="button"
                        onClick={() => setSlotIdx(idx)}
                        className={`p-3 rounded-2xl border-2 flex flex-col items-center gap-1.5 cursor-pointer transition ${
                          isSel ? 'bg-indigo-50 border-indigo-500 ring-2 ring-indigo-300' : solved ? 'bg-emerald-50 border-emerald-400' : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <span className={`font-black text-base ${slot.missing === 'top' && !solved ? 'text-indigo-700' : 'text-slate-900'}`}>{topDisp}</span>
                        <div className="w-full border-t border-slate-300" />
                        <span className={`font-black text-base ${slot.missing === 'bot' && !solved ? 'text-indigo-700' : 'text-slate-900'}`}>{botDisp}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="w-full max-w-2xl flex flex-col items-center gap-3">
                <div className="text-xl font-black text-slate-900">
                  {activeSlot.missing === 'bot' ? `${activeSlot.topText} = ?` : `${activeSlot.botText} = ?`}
                </div>
                <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {activeSlot.options.map((opt) => {
                    const isPicked = clothPicks[activeSlot.key] === opt;
                    const isCorrect = opt === activeSlot.expected;
                    let style = 'bg-white border-slate-300 text-slate-900 hover:border-indigo-500';
                    if (isPicked && isCorrect) style = 'bg-emerald-500 border-emerald-700 text-white shadow-lg';
                    else if (isPicked && !isCorrect) style = 'bg-rose-500 border-rose-700 text-white shadow-lg';
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setClothPicks((p) => ({ ...p, [activeSlot.key]: opt }));
                          if (isCorrect && slotIdx < CLOTH_SLOTS.length - 1) {
                            window.setTimeout(() => setSlotIdx((i) => Math.min(CLOTH_SLOTS.length - 1, i + 1)), 450);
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
            </div>
          )}

          {stage === 2 && (
            <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center" onClick={(e) => e.stopPropagation()}>
              {/* Left: Box-Free 2D Sari & Thread Spool Visual */}
              <div className="lg:col-span-6 flex flex-col items-center justify-center">
                <svg viewBox="0 0 420 220" className="w-full max-w-[430px] overflow-visible">
                  {/* Sari Strip */}
                  <rect x="26" y="42" width="368" height="54" rx="16" fill="#fce7f3" stroke="#db2777" strokeWidth="3" />
                  <path d="M26 70 Q70 54 114 70 T202 70 T290 70 T394 70" fill="none" stroke="#be185d" strokeWidth="2.5" strokeDasharray="6 4" />
                  <text x="210" y="28" textAnchor="middle" className="fill-pink-900 font-black text-[15px]">
                    5 m {tr('Sari', 'साड़ी', 'સાડી')} = 10 × 50 cm
                  </text>

                  {/* Thread Spool */}
                  <rect x="135" y="130" width="150" height="44" rx="12" fill="#f59e0b" stroke="#92400e" strokeWidth="3" />
                  <rect x="125" y="122" width="16" height="60" rx="6" fill="#fef3c7" stroke="#92400e" strokeWidth="2.5" />
                  <rect x="279" y="122" width="16" height="60" rx="6" fill="#fef3c7" stroke="#92400e" strokeWidth="2.5" />
                  <text x="210" y="157" textAnchor="middle" className="fill-amber-950 font-black text-[15px]">
                    {s2Ok ? '10 m × ₹50 = ₹500' : '50 cm → 1 m'}
                  </text>
                </svg>
              </div>

              {/* Right: Clean Question & 4 MCQ Options */}
              <div className="lg:col-span-6 flex flex-col gap-5">
                <span className="inline-flex w-fit items-center gap-1.5 px-4 py-1.5 rounded-full bg-pink-100 text-pink-900 text-xs font-extrabold">
                  <Scissors size={14} /> {tr('Q3. Anita’s Sari Embroidery', 'प्र.3 अनीता की साड़ी की कढ़ाई', 'પ્ર.3 અનિતાની સાડીનું ભરતકામ')}
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-snug">
                  {tr('1 m thread is needed for 50 cm of sari. How much thread and cost (at ₹50/m) for a 5 m sari?', '50 cm साड़ी के लिए 1 m धागा लगता है। 5 m साड़ी के लिए कितना धागा और ₹50/m से कितनी कीमत?', '50 cm સાડી માટે 1 m દોરો જોઈએ. 5 m સાડી માટે કેટલો દોરો અને ₹50/m મુજબ કેટલી કિંમત?')}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {SARI_OPTIONS.map((opt) => {
                    const isPicked = sariPick === opt;
                    const isCorrect = opt === '10 m · ₹500';
                    let style = 'bg-white border-slate-300 text-slate-900 hover:border-indigo-500';
                    if (isPicked && isCorrect) style = 'bg-emerald-500 border-emerald-700 text-white shadow-lg';
                    else if (isPicked && !isCorrect) style = 'bg-rose-500 border-rose-700 text-white shadow-lg';

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setSariPick(opt)}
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
          )}

          {stage === 3 && (
            <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center" onClick={(e) => e.stopPropagation()}>
              {/* Left: Box-Free 6-Day Road Division Visual */}
              <div className="lg:col-span-6 flex flex-col items-center gap-4">
                <div className="text-base font-black text-amber-900">12 km 600 m ÷ 6 {tr('days', 'दिन', 'દિવસ')}</div>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 w-full">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className={`p-3 rounded-2xl border-2 text-center text-xs font-black transition ${s3Ok ? 'bg-emerald-100 border-emerald-500 text-emerald-950' : 'bg-amber-50 border-amber-300 text-amber-900'}`}>
                      <div>Day {i + 1}</div>
                      <div className="mt-1">{s3Ok ? '2 km 100 m' : '?'}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Clean Question & 4 MCQ Options */}
              <div className="lg:col-span-6 flex flex-col gap-5">
                <span className="inline-flex w-fit items-center gap-1.5 px-4 py-1.5 rounded-full bg-amber-100 text-amber-900 text-xs font-extrabold">
                  <Construction size={14} /> {tr('Q4. Town Road Division', 'प्र.4 शहर की सड़क का काम', 'પ્ર.4 શહેરના રસ્તાનું કામ')}
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-snug">
                  {tr('A 12 km 600 m road is laid equally in 6 days. How much road is laid each day?', '12 km 600 m लंबी सड़क 6 दिनों में बराबर-बराबर बनाई गई। हर दिन कितनी सड़क बनी?', '12 km 600 m લાંબો રસ્તો 6 દિવસમાં સરખો બનાવ્યો. દરરોજ કેટલો રસ્તો બન્યો?')}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {ROAD_OPTIONS.map((opt) => {
                    const isPicked = roadPick === opt;
                    const isCorrect = opt === '2 km 100 m';
                    let style = 'bg-white border-slate-300 text-slate-900 hover:border-indigo-500';
                    if (isPicked && isCorrect) style = 'bg-emerald-500 border-emerald-700 text-white shadow-lg';
                    else if (isPicked && !isCorrect) style = 'bg-rose-500 border-rose-700 text-white shadow-lg';

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setRoadPick(opt)}
                        className={`py-4 px-5 rounded-2xl border-2 border-b-4 font-black text-xl cursor-pointer transition flex items-center justify-between ${style}`}
                      >
                        <span>{opt}</span>
                        {isPicked && isCorrect && <Check size={22} />}
                        {isPicked && !isCorrect && <X size={22} />}
                      </button>
                    );
                  })}
                </div>

                {s3Ok && (
                  <span className="w-fit px-4 py-2 rounded-full bg-emerald-100 text-emerald-900 font-black inline-flex items-center gap-1.5 text-sm">
                    <Sparkles size={16} /> 2 km 100 m / day!
                  </span>
                )}
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
