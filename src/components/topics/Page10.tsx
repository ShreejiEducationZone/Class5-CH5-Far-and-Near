import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Check, Footprints, Plus, Sparkles, X } from 'lucide-react';
import { useMascot } from '../../context/MascotContext';
import { useAppContext } from '../../context/AppContext';
import { useDoubleTapHandler } from '../../hooks/useTapNavigation';
import { useI18n } from '../../i18n/useI18n';
import { StageTopBar } from '../ui/TravelVisuals';
import { FADE_STAGE, HeroStageLayout, LText } from '../ui/Chapter5Widgets';

const TOTAL_STEPS = 4;

interface ConvItem {
  id: string;
  label: string;
  options: string[];
  correct: string;
  rule: string;
  leftPart: string;
  rightPart: string;
}

const Q2_MORE: ConvItem[] = [
  { id: '2h', label: '5,792 cm =', options: ['57 m 92 cm', '5 m 792 cm', '579 m 2 cm', '57 m 29 cm'], correct: '57 m 92 cm', rule: '100 cm = 1 m', leftPart: '5,700 cm → 57 m', rightPart: '92 cm' },
  { id: '2i', label: '9,108 cm =', options: ['91 m 80 cm', '91 m 8 cm', '9 m 108 cm', '910 m 8 cm'], correct: '91 m 8 cm', rule: '100 cm = 1 m', leftPart: '9,100 cm → 91 m', rightPart: '8 cm' },
  { id: '2j', label: '34 km =', options: ['340 m', '3,400 m', '34,000 m', '3,004 m'], correct: '34,000 m', rule: '1 km = 1,000 m', leftPart: '34 × 1,000', rightPart: '34,000 m' },
  { id: '2k', label: '6,870 m =', options: ['6 km 870 m', '68 km 70 m', '6 km 87 m', '60 km 870 m'], correct: '6 km 870 m', rule: '1,000 m = 1 km', leftPart: '6,000 m → 6 km', rightPart: '870 m' },
  { id: '2l', label: '10,552 m =', options: ['1 km 552 m', '10 km 552 m', '105 km 52 m', '10 km 55 m'], correct: '10 km 552 m', rule: '1,000 m = 1 km', leftPart: '10,000 m → 10 km', rightPart: '552 m' },
  { id: '2m', label: '29 km 30 m =', options: ['29,300 m', '2,930 m', '29,030 m', '29,003 m'], correct: '29,030 m', rule: '1 km = 1,000 m', leftPart: '29,000 m', rightPart: '+ 30 m' },
  { id: '2n', label: '32 km 359 m =', options: ['32,359 m', '3,259 m', '320,359 m', '32,590 m'], correct: '32,359 m', rule: '1 km = 1,000 m', leftPart: '32,000 m', rightPart: '+ 359 m' },
];

const SAJI_OPTIONS = ['7 km 100 m', '8 km 100 m', '7 km 900 m', '8 km 10 m'];

export const Page10: React.FC = () => {
  const { setMascot, setMascotVisible, stopTimer } = useMascot();
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { tr } = useI18n();

  const [stage, setStage] = useState(0);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const [qIdx, setQIdx] = useState(0);
  const [qPicks, setQPicks] = useState<Record<string, string>>({});

  const [methodTab, setMethodTab] = useState<'like' | 'convert'>('like');
  const [sajiPick, setSajiPick] = useState<string | null>(null);

  const curQ = Q2_MORE[qIdx];
  const curQOk = qPicks[curQ.id] === curQ.correct;
  const allQOk = Q2_MORE.every((item) => qPicks[item.id] === item.correct);
  const sajiOk = sajiPick === '8 km 100 m';

  useEffect(() => {
    setShowClue(false);
    setShowAnswer(false);
  }, [stage, qIdx]);

  useEffect(() => {
    stopTimer();
    if (stage === 0) {
      setMascotVisible(false);
      return;
    }
    setMascotVisible(true);
    if (stage === 1) {
      setMascot(curQOk ? 'dance' : 'curious', curQOk ? tr('Great split! Try the next conversion tab (h)–(n)!', 'बहुत बढ़िया! अगला सवाल (h)–(n) हल करो!', 'ખૂબ સરસ! આગળનો દાખલો (h)–(n) ગણો!') : tr('Look at the visual split on the left and pick the matching conversion!', 'बाईं तरफ़ का विभाजन देखो और सही विकल्प चुनो!', 'ડાબી બાજુનો ભાગ જુઓ અને સાચો વિકલ્પ પસંદ કરો!'));
    } else if (stage === 2) {
      setMascot('happy', tr('Saji walked 3 km 450 m + 4 km 650 m! Switch between Like-Units and Convert-to-Metres!', 'साजी सुबह 3 km 450 m और शाम 4 km 650 m चला! दोनों तरीके देखो!', 'સાજી સવારે 3 km 450 m અને સાંજે 4 km 650 m ચાલ્યો! બંને રીતો જુઓ!'));
    } else if (stage === 3) {
      setMascot(sajiOk ? 'dance' : 'thinking', sajiOk ? tr('Yes! 8 km 100 m total walked! 1,000 m carried over as 1 km!', 'बिल्कुल सही! कुल 8 km 100 m चला! 1,000 m = 1 km हासिल गया!', 'એકદમ સાચું! કુલ 8 km 100 m ચાલ્યો! 1,000 m = 1 km વદ્દી ગઈ!') : tr('450 m + 650 m = 1,100 m = 1 km 100 m! Pick Saji’s total distance!', '450 m + 650 m = 1,100 m = 1 km 100 m! कुल दूरी चुनो!', '450 m + 650 m = 1,100 m = 1 km 100 m! કુલ અંતર પસંદ કરો!'));
    }
  }, [stage, curQOk, sajiOk, tr, setMascot, setMascotVisible, stopTimer]);

  useEffect(() => {
    if (sajiOk || allQOk) markCompleted('page-10');
  }, [sajiOk, allQOk, markCompleted]);

  const clueText: string =
    stage === 1
      ? tr('100 cm = 1 m (last 2 digits are cm). 1,000 m = 1 km (last 3 digits are m).', '100 cm = 1 m (आखिरी 2 अंक cm)। 1,000 m = 1 km (आखिरी 3 अंक m)।', '100 cm = 1 m (છેલ્લા 2 અંક cm). 1,000 m = 1 km (છેલ્લા 3 અંક m).')
      : tr('3,450 m + 4,650 m = 8,100 m = 8 km 100 m!', '3,450 m + 4,650 m = 8,100 m = 8 km 100 m!', '3,450 m + 4,650 m = 8,100 m = 8 km 100 m!');

  const answerText =
    stage === 1
      ? '57 m 92 cm · 91 m 8 cm · 34,000 m · 6 km 870 m · 10 km 552 m · 29,030 m · 32,359 m'
      : '3 km 450 m + 4 km 650 m = 8 km 100 m (8,100 m)';

  const next = () => {
    if (stage < TOTAL_STEPS - 1) setStage((s) => s + 1);
    else {
      markCompleted('page-10');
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
          imageSrc="/images/km-race-track.jpg"
          imageAlt="Saji morning and evening walk"
          badgeIcon={<Footprints size={15} />}
          badgeText={tr('Page 8 · Adding Lengths', 'पेज 8 · लंबाई जोड़ना', 'પાનું 8 · લંબાઈના સરવાળા')}
          badgeClass="bg-amber-100/95 text-amber-950"
          heroTitle={tr('Unit Splits & Adding Lengths!', 'इकाई तोड़ना और लंबाई जोड़ना!', 'એકમ છૂટા પાડો અને લંબાઈ ઉમેરો!')}
          heroSubText={tr(
            'Master cm↔m and m↔km conversions (h)–(n), then help Saji add his 3 km 450 m morning walk and 4 km 650 m evening walk!',
            'cm↔m और m↔km के सवाल (h)–(n) हल करो, और साजी की सुबह व शाम की कुल सैर जोड़ो!',
            'cm↔m અને m↔km ના દાખલા (h)–(n) ગણો, અને સાજીની સવાર-સાંજની કુલ ચાલ ઉમેરો!'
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
              <div className="flex flex-wrap justify-center gap-2">
                {Q2_MORE.map((item, i) => {
                  const ok = qPicks[item.id] === item.correct;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setQIdx(i)}
                      className={`px-4 py-1.5 rounded-full text-sm font-black border-2 cursor-pointer transition ${
                        qIdx === i ? 'bg-indigo-600 border-indigo-800 text-white' : ok ? 'bg-emerald-100 border-emerald-400 text-emerald-900' : 'bg-white border-slate-300 text-slate-700'
                      }`}
                    >
                      ({String.fromCharCode(104 + i)}) {ok && '✓'}
                    </button>
                  );
                })}
              </div>

              <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                {/* Left: Clean Box-Free Place-Value Split Visual */}
                <div className="lg:col-span-5 flex flex-col items-center justify-center">
                  <svg viewBox="0 0 380 220" className="w-full max-w-[390px] overflow-visible">
                    {/* Top Source Pill */}
                    <rect x="65" y="16" width="250" height="48" rx="24" fill="#fef3c7" stroke="#f59e0b" strokeWidth="3" />
                    <text x="190" y="46" textAnchor="middle" className="fill-amber-950 font-black text-[22px]">
                      {curQ.label.replace(' =', '')}
                    </text>

                    {/* Split Connector Lines */}
                    <path d="M140 64 C140 96, 95 92, 95 120" fill="none" stroke="#6366f1" strokeWidth="3" strokeDasharray="5 4" />
                    <path d="M240 64 C240 96, 285 92, 285 120" fill="none" stroke="#0d9488" strokeWidth="3" strokeDasharray="5 4" />

                    {/* Rule Badge */}
                    <rect x="125" y="76" width="130" height="24" rx="12" fill="#e0e7ff" />
                    <text x="190" y="92" textAnchor="middle" className="fill-indigo-900 font-black text-[11px]">{curQ.rule}</text>

                    {/* Left & Right Split Blocks */}
                    <rect x="18" y="122" width="154" height="58" rx="18" fill="#eef2ff" stroke="#6366f1" strokeWidth="2.5" />
                    <text x="95" y="156" textAnchor="middle" className="fill-indigo-950 font-black text-[15px]">
                      {curQOk || showAnswer ? curQ.leftPart : '?'}
                    </text>

                    <rect x="208" y="122" width="154" height="58" rx="18" fill="#ccfbf1" stroke="#0d9488" strokeWidth="2.5" />
                    <text x="285" y="156" textAnchor="middle" className="fill-teal-950 font-black text-[15px]">
                      {curQOk || showAnswer ? curQ.rightPart : '?'}
                    </text>

                    <text x="190" y="206" textAnchor="middle" className="fill-slate-600 font-extrabold text-[13px]">
                      {curQOk ? `= ${curQ.correct} ✓` : tr('Split by 100 cm = 1 m or 1,000 m = 1 km', '100 cm = 1 m या 1,000 m = 1 km से बाँटें', '100 cm = 1 m કે 1,000 m = 1 km થી ભાગ પાડો')}
                    </text>
                  </svg>
                </div>

                {/* Right: Question & 4 Crisp MCQ Options */}
                <div className="lg:col-span-7 flex flex-col gap-5">
                  <span className="inline-flex w-fit items-center gap-1.5 px-4 py-1.5 rounded-full bg-amber-100 text-amber-950 text-xs font-extrabold">
                    {tr('Conversions (h) – (n)', 'इकाई बदलो (h) – (n)', 'એકમ ફેરવો (h) – (n)')}
                  </span>
                  <h2 className="text-3xl sm:text-4xl font-black text-slate-900">{curQ.label} ?</h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {curQ.options.map((opt) => {
                      const isPicked = qPicks[curQ.id] === opt;
                      const isCorrect = opt === curQ.correct;
                      let style = 'bg-white border-slate-300 text-slate-900 hover:border-indigo-500';
                      if (isPicked && isCorrect) style = 'bg-emerald-500 border-emerald-700 text-white shadow-lg';
                      else if (isPicked && !isCorrect) style = 'bg-rose-500 border-rose-700 text-white shadow-lg';

                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setQPicks((p) => ({ ...p, [curQ.id]: opt }))}
                          className={`py-4 px-5 rounded-2xl border-2 border-b-4 font-black text-xl cursor-pointer transition flex items-center justify-between ${style}`}
                        >
                          <span>{opt}</span>
                          {isPicked && isCorrect && <Check size={22} />}
                          {isPicked && !isCorrect && <X size={22} />}
                        </button>
                      );
                    })}
                  </div>

                  {curQOk && qIdx < Q2_MORE.length - 1 && (
                    <button
                      type="button"
                      onClick={() => setQIdx((i) => i + 1)}
                      className="w-fit px-6 py-2.5 rounded-full bg-indigo-600 text-white font-black text-sm cursor-pointer inline-flex items-center gap-1.5 shadow-md"
                    >
                      {tr('Next Conversion', 'अगला सवाल', 'આગળનો દાખલો')} <ArrowRight size={16} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {stage === 2 && (
            <div className="w-full flex flex-col items-center gap-5" onClick={(e) => e.stopPropagation()}>
              <div className="text-center">
                <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-sky-100 text-sky-900 text-xs font-extrabold mb-2">
                  <Plus size={14} /> {tr('Adding Lengths · Two Smart Methods', 'लंबाई जोड़ने के दो तरीके', 'લંબાઈ ઉમેરવાની બે રીતો')}
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                  {tr('Saji walked 3 km 450 m + 4 km 650 m', 'साजी 3 km 450 m + 4 km 650 m चला', 'સાજી 3 km 450 m + 4 km 650 m ચાલ્યો')}
                </h2>
              </div>

              <div className="flex gap-3">
                <button type="button" onClick={() => setMethodTab('like')} className={`px-5 py-2 rounded-full font-black border-2 cursor-pointer ${methodTab === 'like' ? 'bg-sky-600 border-sky-800 text-white' : 'bg-white border-slate-300 text-slate-700'}`}>
                  {tr('Method 1: Add Similar Units', 'तरीका 1: समान इकाइयाँ जोड़ें', 'રીત 1: સરખા એકમો ઉમેરો')}
                </button>
                <button type="button" onClick={() => setMethodTab('convert')} className={`px-5 py-2 rounded-full font-black border-2 cursor-pointer ${methodTab === 'convert' ? 'bg-indigo-600 border-indigo-800 text-white' : 'bg-white border-slate-300 text-slate-700'}`}>
                  {tr('Method 2: Convert All to Metres', 'तरीका 2: सबको मीटर में बदलें', 'રીત 2: બધું મીટરમાં ફેરવો')}
                </button>
              </div>

              {methodTab === 'like' ? (
                <div className="w-full max-w-2xl bg-white rounded-3xl border-2 border-sky-200 p-6 shadow-sm flex flex-col gap-3 text-lg font-bold text-slate-800">
                  <div className="p-3 rounded-2xl bg-sky-50">1. {tr('Add km:', 'km जोड़ें:', 'km ઉમેરો:')} <span className="font-black text-sky-900">3 km + 4 km = 7 km</span></div>
                  <div className="p-3 rounded-2xl bg-amber-50">2. {tr('Add m:', 'm जोड़ें:', 'm ઉમેરો:')} <span className="font-black text-amber-900">450 m + 650 m = 1,100 m = 1 km 100 m</span></div>
                  <div className="p-3 rounded-2xl bg-emerald-50 font-black text-emerald-900">3. {tr('Total:', 'कुल:', 'કુલ:')} 7 km + 1 km 100 m = 8 km 100 m</div>
                </div>
              ) : (
                <div className="w-full max-w-2xl bg-white rounded-3xl border-2 border-indigo-200 p-6 shadow-sm flex flex-col gap-3 text-lg font-bold text-slate-800">
                  <div className="p-3 rounded-2xl bg-indigo-50">1. <span className="font-black">3 km 450 m = 3,450 m</span></div>
                  <div className="p-3 rounded-2xl bg-indigo-50">2. <span className="font-black">4 km 650 m = 4,650 m</span></div>
                  <div className="p-3 rounded-2xl bg-emerald-50 font-black text-emerald-900">3. 3,450 m + 4,650 m = 8,100 m = 8 km 100 m</div>
                </div>
              )}
            </div>
          )}

          {stage === 3 && (
            <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center" onClick={(e) => e.stopPropagation()}>
              {/* Left: Box-Free 2D Walking Path Visual */}
              <div className="lg:col-span-6 flex flex-col items-center justify-center">
                <svg viewBox="0 0 420 220" className="w-full max-w-[430px] overflow-visible">
                  <line x1="30" y1="120" x2="390" y2="120" stroke="#e2e8f0" strokeWidth="14" strokeLinecap="round" />
                  {/* Morning Walk Segment */}
                  <line x1="30" y1="120" x2="185" y2="120" stroke="#f59e0b" strokeWidth="14" strokeLinecap="round" />
                  <text x="108" y="88" textAnchor="middle" className="fill-amber-800 font-black text-[14px]">☀️ 3 km 450 m</text>
                  {/* Evening Walk Segment */}
                  <line x1="190" y1="120" x2="390" y2="120" stroke="#4f46e5" strokeWidth="14" strokeLinecap="round" />
                  <text x="290" y="88" textAnchor="middle" className="fill-indigo-800 font-black text-[14px]">🌙 4 km 650 m</text>

                  {/* Walker Dots */}
                  <circle cx="30" cy="120" r="10" fill="#0f172a" />
                  <circle cx="188" cy="120" r="9" fill="#fff" stroke="#f59e0b" strokeWidth="4" />
                  <circle cx="390" cy="120" r="10" fill="#10b981" />

                  <text x="210" y="176" textAnchor="middle" className="fill-emerald-800 font-black text-[18px]">
                    {tr('Total Walk:', 'कुल सैर:', 'કુલ ચાલ:')} {sajiOk ? '8 km 100 m ✓' : '?'}
                  </text>
                </svg>
              </div>

              {/* Right: Clean Question & 4 MCQ Options */}
              <div className="lg:col-span-6 flex flex-col gap-5">
                <span className="inline-flex w-fit items-center gap-1.5 px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-900 text-xs font-extrabold">
                  <Footprints size={14} /> {tr('Saji’s Total Walk Distance', 'साजी की कुल पैदल दूरी', 'સાજીનું કુલ ચાલેલું અંતર')}
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-snug">
                  {tr('Morning: 3 km 450 m + Evening: 4 km 650 m. How far did Saji walk in total?', 'सुबह: 3 km 450 m + शाम: 4 km 650 m। साजी कुल कितना चला?', 'સવારે: 3 km 450 m + સાંજે: 4 km 650 m. સાજી કુલ કેટલું ચાલ્યો?')}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {SAJI_OPTIONS.map((opt) => {
                    const isPicked = sajiPick === opt;
                    const isCorrect = opt === '8 km 100 m';
                    let style = 'bg-white border-slate-300 text-slate-900 hover:border-indigo-500';
                    if (isPicked && isCorrect) style = 'bg-emerald-500 border-emerald-700 text-white shadow-lg';
                    else if (isPicked && !isCorrect) style = 'bg-rose-500 border-rose-700 text-white shadow-lg';

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setSajiPick(opt)}
                        className={`py-4 px-5 rounded-2xl border-2 border-b-4 font-black text-xl cursor-pointer transition flex items-center justify-between ${style}`}
                      >
                        <span>{opt}</span>
                        {isPicked && isCorrect && <Check size={22} />}
                        {isPicked && !isCorrect && <X size={22} />}
                      </button>
                    );
                  })}
                </div>

                {sajiOk && (
                  <span className="w-fit px-4 py-2 rounded-full bg-emerald-100 text-emerald-900 font-black inline-flex items-center gap-1.5 text-sm">
                    <Sparkles size={16} /> 450 m + 650 m = 1,100 m = 1 km 100 m → 8 km 100 m!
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
