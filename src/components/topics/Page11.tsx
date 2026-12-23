import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Cable, Check, Sparkles, X } from 'lucide-react';
import { useMascot } from '../../context/MascotContext';
import { useAppContext } from '../../context/AppContext';
import { useDoubleTapHandler } from '../../hooks/useTapNavigation';
import { useI18n } from '../../i18n/useI18n';
import { StageTopBar } from '../ui/TravelVisuals';
import { FADE_STAGE, HeroStageLayout } from '../ui/Chapter5Widgets';

const TOTAL_STEPS = 4;

const CM_OPTIONS = ['4,625 cm', '4,725 cm', '5,325 cm', '4,675 cm'];
const MCM_OPTIONS = ['46 m 25 cm', '47 m 25 cm', '46 m 75 cm', '45 m 25 cm'];

export const Page11: React.FC = () => {
  const { setMascot, setMascotVisible, stopTimer } = useMascot();
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { tr } = useI18n();

  const [stage, setStage] = useState(0);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const [borrowShown, setBorrowShown] = useState(false);
  const [cmPick, setCmPick] = useState<string | null>(null);
  const [mCmPick, setMCmPick] = useState<string | null>(null);

  const cmOk = cmPick === '4,625 cm';
  const mCmOk = mCmPick === '46 m 25 cm';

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
      setMascot('curious', tr('Total cable = 63 m. Used in first room = 16 m 75 cm. How much is left?', 'कुल तार = 63 m। पहले कमरे में 16 m 75 cm लगा। कितना बचा?', 'કુલ કેબલ = 63 m. પહેલા રૂમમાં 16 m 75 cm વપરાયો. કેટલો બાકી રહ્યો?'));
    } else if (stage === 2) {
      setMascot(cmOk ? 'dance' : 'thinking', cmOk ? tr('4,625 cm = 46 m 25 cm left!', '4,625 cm = 46 m 25 cm तार बचा!', '4,625 cm = 46 m 25 cm કેબલ બાકી!') : tr('Convert 63 m → 6,300 cm and 16 m 75 cm → 1,675 cm, then pick the difference!', '63 m = 6,300 cm और 16 m 75 cm = 1,675 cm में बदलकर अंतर चुनो!', '63 m = 6,300 cm અને 16 m 75 cm = 1,675 cm માં ફેરવી તફાવત પસંદ કરો!'));
    } else if (stage === 3) {
      setMascot(mCmOk ? 'dance' : 'happy', mCmOk ? tr('Borrowing 1 m = 100 cm makes column subtraction super clean!', '1 m = 100 cm उधार लेकर घटाना बहुत आसान हो गया!', '1 m = 100 cm દસકો લઈ બાદબાકી એકદમ સહેલી થઈ ગઈ!') : tr('Tap Borrow 1 m → 100 cm to see 62 m 100 cm, then pick the remaining cable!', '1 m → 100 cm उधार लो, फिर बचा हुआ तार चुनो!', '1 m → 100 cm દસકો લો, પછી બાકી રહેલો કેબલ પસંદ કરો!'));
    }
  }, [stage, cmOk, mCmOk, tr, setMascot, setMascotVisible, stopTimer]);

  useEffect(() => {
    if (mCmOk) markCompleted('page-11');
  }, [mCmOk, markCompleted]);

  const clueText = tr('63 m 00 cm = 62 m 100 cm. 100 − 75 = 25 cm, and 62 − 16 = 46 m!', '63 m 00 cm = 62 m 100 cm. 100 − 75 = 25 cm, और 62 − 16 = 46 m!', '63 m 00 cm = 62 m 100 cm. 100 − 75 = 25 cm, અને 62 − 16 = 46 m!');
  const answerText = '6,300 cm − 1,675 cm = 4,625 cm = 46 m 25 cm';

  const next = () => {
    if (stage < TOTAL_STEPS - 1) setStage((s) => s + 1);
    else {
      markCompleted('page-11');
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
          imageSrc="/images/long-distance-tools.jpg"
          imageAlt="Electrician changing cables"
          badgeIcon={<Cable size={15} />}
          badgeText={tr('Page 9 · Subtracting Lengths', 'पेज 9 · लंबाई घटाना', 'પાનું 9 · લંબાઈની બાદબાકી')}
          badgeClass="bg-rose-100/95 text-rose-950"
          heroTitle={tr('Subtracting Lengths: The Cable Puzzle!', 'लंबाई घटाना: बिजली के तार का सवाल!', 'લંબાઈની બાદબાકી: કેબલનો કોયડો!')}
          heroSubText={tr(
            'Electricians need 63 m of cable and used 16 m 75 cm in Room 1. Find the cable left using two smart methods!',
            'बिजली मिस्त्री को 63 m तार चाहिए और पहले कमरे में 16 m 75 cm लग गया। बचा हुआ तार दो तरीकों से निकालो!',
            'ઇલેક્ટ્રિશિયનને 63 m કેબલ જોઈએ અને પહેલા રૂમમાં 16 m 75 cm વપરાયો. બાકીનો કેબલ બે રીતોથી શોધો!'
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
            <div className="w-full max-w-3xl bg-white rounded-3xl border-2 border-rose-200 p-6 shadow-sm flex flex-col gap-5" onClick={(e) => e.stopPropagation()}>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                {tr('The Electrician’s 63 m Cable', 'मिस्त्री का 63 m तार', 'ઇલેક્ટ્રિશિયનનો 63 m કેબલ')}
              </h2>
              <div className="w-full h-14 rounded-2xl bg-slate-100 border-2 border-slate-300 overflow-hidden flex font-black text-sm">
                <div className="w-[27%] bg-rose-500 text-white flex items-center justify-center px-2">
                  {tr('Used: 16 m 75 cm', 'लगा: 16 m 75 cm', 'વપરાયો: 16 m 75 cm')}
                </div>
                <div className="flex-1 bg-emerald-100 text-emerald-950 flex items-center justify-center px-2">
                  {tr('Left: ? m ? cm', 'बचा: ? m ? cm', 'બાકી: ? m ? cm')}
                </div>
              </div>
              <p className="text-base sm:text-lg font-bold text-slate-700">
                {tr(
                  'Notice: 63 m has 0 cm! We cannot subtract 75 cm from 0 cm directly — so we either convert everything to cm, or borrow 1 m = 100 cm!',
                  'ध्यान दें: 63 m में 0 cm है! हम 0 cm से 75 cm सीधे नहीं घटा सकते — इसलिए या तो सबको cm में बदलें, या 1 m = 100 cm उधार लें!',
                  'ધ્યાન આપો: 63 m માં 0 cm છે! 0 cm માંથી 75 cm સીધા બાદ ન થાય — એટલે બધું cm માં ફેરવો અથવા 1 m = 100 cm દસકો લો!'
                )}
              </p>
            </div>
          )}

          {stage === 2 && (
            <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center" onClick={(e) => e.stopPropagation()}>
              {/* Left: Clean Box-Free 2D Cable Bar Visual */}
              <div className="lg:col-span-6 flex flex-col items-center justify-center">
                <svg viewBox="0 0 420 220" className="w-full max-w-[430px] overflow-visible">
                  {/* Total 6,300 cm bar */}
                  <text x="210" y="42" textAnchor="middle" className="fill-slate-800 font-black text-[16px]">
                    {tr('Total Cable: 63 m = 6,300 cm', 'कुल तार: 63 m = 6,300 cm', 'કુલ કેબલ: 63 m = 6,300 cm')}
                  </text>
                  <rect x="24" y="60" width="372" height="44" rx="14" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="2.5" />
                  {/* Used 1,675 cm */}
                  <rect x="24" y="60" width="102" height="44" rx="14" fill="#f43f5e" />
                  <text x="75" y="87" textAnchor="middle" className="fill-white font-black text-[12px]">1,675 cm</text>
                  {/* Remaining */}
                  <rect x="130" y="60" width="266" height="44" rx="14" fill="#10b981" fillOpacity="0.2" stroke="#059669" strokeWidth="2" strokeDasharray="6 4" />
                  <text x="263" y="87" textAnchor="middle" className="fill-emerald-950 font-black text-[15px]">
                    {cmOk ? '4,625 cm ✓' : '? cm'}
                  </text>

                  {/* Subtraction Equation Pill */}
                  <rect x="75" y="138" width="270" height="48" rx="24" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.5" />
                  <text x="210" y="168" textAnchor="middle" className="fill-sky-950 font-black text-[18px]">
                    6,300 − 1,675 = {cmOk ? '4,625 cm' : '?'}
                  </text>
                </svg>
              </div>

              {/* Right: Clean Question & 4 MCQ Options */}
              <div className="lg:col-span-6 flex flex-col gap-5">
                <span className="inline-flex w-fit items-center gap-1.5 px-4 py-1.5 rounded-full bg-sky-100 text-sky-900 text-xs font-extrabold">
                  <Cable size={14} /> {tr('Method 1: Convert to cm', 'तरीका 1: cm में बदलें', 'રીત 1: cm માં ફેરવો')}
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-snug">
                  {tr('63 m = 6,300 cm and 16 m 75 cm = 1,675 cm. How many cm of cable is left?', '63 m = 6,300 cm और 16 m 75 cm = 1,675 cm। कितना तार बचा?', '63 m = 6,300 cm અને 16 m 75 cm = 1,675 cm. કેટલો કેબલ બાકી?')}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {CM_OPTIONS.map((opt) => {
                    const isPicked = cmPick === opt;
                    const isCorrect = opt === '4,625 cm';
                    let style = 'bg-white border-slate-300 text-slate-900 hover:border-indigo-500';
                    if (isPicked && isCorrect) style = 'bg-emerald-500 border-emerald-700 text-white shadow-lg';
                    else if (isPicked && !isCorrect) style = 'bg-rose-500 border-rose-700 text-white shadow-lg';

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setCmPick(opt)}
                        className={`py-4 px-5 rounded-2xl border-2 border-b-4 font-black text-xl cursor-pointer transition flex items-center justify-between ${style}`}
                      >
                        <span>{opt}</span>
                        {isPicked && isCorrect && <Check size={22} />}
                        {isPicked && !isCorrect && <X size={22} />}
                      </button>
                    );
                  })}
                </div>

                {cmOk && (
                  <span className="w-fit px-4 py-2 rounded-full bg-emerald-100 text-emerald-900 font-black inline-flex items-center gap-1.5 text-sm">
                    <Sparkles size={16} /> 4,625 cm = 46 m 25 cm!
                  </span>
                )}
              </div>
            </div>
          )}

          {stage === 3 && (
            <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center" onClick={(e) => e.stopPropagation()}>
              {/* Left: Interactive Borrow 1 m = 100 cm Visual */}
              <div className="lg:col-span-6 flex flex-col items-center gap-4">
                <button
                  type="button"
                  onClick={() => setBorrowShown((b) => !b)}
                  className="px-5 py-2.5 rounded-full bg-amber-100 border-2 border-amber-400 text-amber-950 font-black cursor-pointer shadow-sm hover:scale-105 transition"
                >
                  {borrowShown ? '63 m 00 cm → 62 m 100 cm ✓' : tr('Tap to Borrow 1 m → 100 cm', '1 m → 100 cm उधार लेने के लिए दबाएँ', '1 m → 100 cm દસકો લેવા દબાવો')}
                </button>

                <div className="font-mono text-2xl sm:text-3xl font-black bg-slate-50 px-8 py-6 rounded-3xl border-2 border-slate-200 text-slate-900 space-y-2">
                  <div className={borrowShown ? 'text-amber-700' : ''}>
                    {borrowShown ? '  62 m  100 cm' : '  63 m   00 cm'}
                  </div>
                  <div>− 16 m   75 cm</div>
                  <div className="border-t-4 border-slate-800 pt-2 text-emerald-700">
                    {mCmOk ? '  46 m   25 cm ✓' : '   ? m    ? cm'}
                  </div>
                </div>
              </div>

              {/* Right: Clean Question & 4 MCQ Options */}
              <div className="lg:col-span-6 flex flex-col gap-5">
                <span className="inline-flex w-fit items-center gap-1.5 px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-900 text-xs font-extrabold">
                  <Cable size={14} /> {tr('Method 2: Borrow 1 m = 100 cm', 'तरीका 2: 1 m = 100 cm उधार लें', 'રીત 2: 1 m = 100 cm દસકો લો')}
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-snug">
                  {tr('After borrowing 1 m (62 m 100 cm − 16 m 75 cm), how much cable is left?', '1 m उधार लेने के बाद (62 m 100 cm − 16 m 75 cm), कितना तार बचा?', '1 m દસકો લીધા પછી (62 m 100 cm − 16 m 75 cm), કેટલો કેબલ બાકી?')}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {MCM_OPTIONS.map((opt) => {
                    const isPicked = mCmPick === opt;
                    const isCorrect = opt === '46 m 25 cm';
                    let style = 'bg-white border-slate-300 text-slate-900 hover:border-indigo-500';
                    if (isPicked && isCorrect) style = 'bg-emerald-500 border-emerald-700 text-white shadow-lg';
                    else if (isPicked && !isCorrect) style = 'bg-rose-500 border-rose-700 text-white shadow-lg';

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setMCmPick(opt)}
                        className={`py-4 px-5 rounded-2xl border-2 border-b-4 font-black text-xl cursor-pointer transition flex items-center justify-between ${style}`}
                      >
                        <span>{opt}</span>
                        {isPicked && isCorrect && <Check size={22} />}
                        {isPicked && !isCorrect && <X size={22} />}
                      </button>
                    );
                  })}
                </div>

                {mCmOk && (
                  <span className="w-fit px-4 py-2 rounded-full bg-emerald-100 text-emerald-900 font-black inline-flex items-center gap-1.5 text-sm">
                    <Sparkles size={16} /> 46 m 25 cm left!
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
