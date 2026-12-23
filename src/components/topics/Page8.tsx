import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Microscope, Pencil, RotateCcw, Ruler, Sparkles, Sprout, X } from 'lucide-react';
import { useMascot } from '../../context/MascotContext';
import { useAppContext } from '../../context/AppContext';
import { useDoubleTapHandler } from '../../hooks/useTapNavigation';
import { pick, useI18n } from '../../i18n/useI18n';
import { StageTopBar } from '../ui/TravelVisuals';
import { FADE_STAGE, HeroStageLayout, LText } from '../ui/Chapter5Widgets';

// 0: Hero
// 1: The World of Small Things (1 cm = 10 mm + Let Us Measure sprout, screws, nail, design lines)
// 2: Let Us Do (4-day Moong / Chana Sprout Growth Table in mm)
// 3: Relationships Between Different Units (10 mm = 1 cm, 100 cm = 1 m, 1,000 m = 1 km)
// 4: Let Us Draw (5 cm 5 mm, 3 cm 6 mm, 8 cm 3 mm, 36 mm, 67 mm)
const TOTAL_STEPS = 5;

interface TinyThing {
  id: string;
  label: LText;
  cm: number;
  mm: number;
  emoji: string;
}

const TINY_THINGS: TinyThing[] = [
  { id: 'sprout', label: { en: 'Moong Sprout', hi: 'मूँग का अंकुर', gu: 'મગનો અંકુર' }, cm: 2, mm: 4, emoji: '🌱' },
  { id: 'screw', label: { en: 'Small Screw', hi: 'छोटा पेंच', gu: 'નાનો સ્ક્રૂ' }, cm: 1, mm: 8, emoji: '🔩' },
  { id: 'nail', label: { en: 'Iron Nail', hi: 'लोहे की कील', gu: 'લોખંડની ખીલી' }, cm: 3, mm: 6, emoji: '📌' },
  { id: 'lineA', label: { en: 'Design Line', hi: 'डिज़ाइन रेखा', gu: 'ડિઝાઇન રેખા' }, cm: 4, mm: 5, emoji: '〰️' },
];

const DRAW_TASKS = [
  { id: 'd1', prompt: '5 cm 5 mm', targetMm: 55 },
  { id: 'd2', prompt: '3 cm 6 mm', targetMm: 36 },
  { id: 'd3', prompt: '8 cm 3 mm', targetMm: 83 },
  { id: 'd4', prompt: '36 mm', targetMm: 36 },
  { id: 'd5', prompt: '67 mm', targetMm: 67 },
];

const SPROUT_DAYS = [
  { day: 1, mm: 4, stemH: 14 },
  { day: 2, mm: 11, stemH: 28 },
  { day: 3, mm: 19, stemH: 46 },
  { day: 4, mm: 27, stemH: 64 },
];

export const Page8: React.FC = () => {
  const { setMascot, setMascotVisible, stopTimer } = useMascot();
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { tr, lang } = useI18n();

  const [stage, setStage] = useState(0);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const [selectedThing, setSelectedThing] = useState<string>('sprout');
  const [thingPicks, setThingPicks] = useState<Record<string, string>>({});
  const [sproutDay, setSproutDay] = useState<number>(1);
  const [sproutPicks, setSproutPicks] = useState<Record<number, string>>({});
  const [ladderStep, setLadderStep] = useState<number>(0);
  const [ladderPicks, setLadderPicks] = useState<Record<number, string>>({});

  const [drawIdx, setDrawIdx] = useState<number>(0);
  const [drawnMm, setDrawnMm] = useState<number>(20);
  const [drawSolved, setDrawSolved] = useState<Record<string, boolean>>({});
  const [drawFeedback, setDrawFeedback] = useState<'idle' | 'ok' | 'bad'>('idle');

  const curThing = TINY_THINGS.find((t) => t.id === selectedThing) ?? TINY_THINGS[0];
  const curSprout = SPROUT_DAYS.find((d) => d.day === sproutDay) ?? SPROUT_DAYS[0];
  const curDraw = DRAW_TASKS[drawIdx];
  const allDrawSolved = DRAW_TASKS.every((t) => drawSolved[t.id]);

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
      setMascot('curious', tr('1 cm is divided into 10 equal parts — each tiny part is 1 millimetre (mm)! 1 cm = 10 mm!', '1 cm को 10 बराबर हिस्सों में बाँटा जाता है — हर छोटा हिस्सा 1 मिलीमीटर (mm) है!', '1 cm ના 10 સરખા ભાગ પડે છે — દરેક નાનો ભાગ 1 મિલીમીટર (mm) છે!'));
    } else if (stage === 2) {
      setMascot('happy', tr('Tap Day 1 to Day 4 to watch the moong sprout grow and measure its length in mm!', 'दिन 1 से 4 दबाकर मूँग के अंकुर को mm में बढ़ते हुए देखो!', 'દિવસ 1 થી 4 દબાવી મગના અંકુરને mm માં વધતા જુઓ!'));
    } else if (stage === 3) {
      setMascot('thinking', tr('Remember the Unit Ladder: 10 mm = 1 cm, 100 cm = 1 m, 1,000 m = 1 km!', 'इकाई की सीढ़ी याद रखो: 10 mm = 1 cm, 100 cm = 1 m, 1,000 m = 1 km!', 'એકમની સીડી યાદ રાખો: 10 mm = 1 cm, 100 cm = 1 m, 1,000 m = 1 km!'));
    } else if (stage === 4) {
      setMascot(allDrawSolved ? 'dance' : 'happy', allDrawSolved ? tr('Awesome! You drew all 5 lines accurately in cm and mm!', 'वाह! आपने सभी 5 रेखाएँ बिल्कुल सही खींचीं!', 'શાબાશ! તમે બધી 5 રેખાઓ સાચી દોરી!') : tr('Slide the pencil along the ruler to draw each exact length, then tap Check Line!', 'स्केल पर पेंसिल स्लाइड करके सही लंबाई की रेखा बनाओ!', 'ફૂટપટ્ટી પર પેન્સિલ સરકાવી સાચી લંબાઈની રેખા દોરો!'));
    }
  }, [stage, allDrawSolved, tr, setMascot, setMascotVisible, stopTimer]);

  useEffect(() => {
    if (allDrawSolved) markCompleted('page-8');
  }, [allDrawSolved, markCompleted]);

  const clueText =
    stage === 1
      ? tr('Count full centimetres first, then count the small mm marks after it (1 cm = 10 mm).', 'पहले पूरे cm गिनो, फिर आगे के छोटे mm निशान गिनो (1 cm = 10 mm)।', 'પહેલાં પૂરા cm ગણો, પછી આગળના નાના mm કાપા ગણો.')
      : stage === 2
        ? tr('Place the sprout on paper or use a thread to measure curved sprouts in mm!', 'मुड़े हुए अंकुर को धागे या कागज़ की मदद से mm में नाप सकते हैं!', 'વળેલા અંકુરને દોરા કે કાગળથી mm માં માપી શકાય!')
        : stage === 3
          ? '10 mm = 1 cm · 100 cm = 1 m · 1,000 m = 1 km'
          : tr('36 mm = 3 cm 6 mm, and 67 mm = 6 cm 7 mm!', '36 mm = 3 cm 6 mm, और 67 mm = 6 cm 7 mm!', '36 mm = 3 cm 6 mm, અને 67 mm = 6 cm 7 mm!');

  const answerText =
    stage === 4
      ? '55 mm · 36 mm · 83 mm · 3 cm 6 mm · 6 cm 7 mm'
      : '10 mm = 1 cm · 100 cm = 1 m · 1,000 m = 1 km';

  const next = () => {
    if (stage < TOTAL_STEPS - 1) setStage((s) => s + 1);
    else {
      markCompleted('page-8');
      nextTopic();
    }
  };

  const back = () => {
    if (stage > 0) setStage((s) => s - 1);
    else prevTopic();
  };

  const rootTap = useDoubleTapHandler(next, back);

  const curMmTotal = curThing.cm * 10 + curThing.mm;

  return (
    <div
      onClick={rootTap}
      className={`w-full h-full flex flex-col justify-between relative select-none overflow-y-auto overflow-x-hidden custom-scrollbar cursor-pointer ${
        stage === 0 ? '' : 'px-5 sm:px-10 lg:px-14 py-4'
      }`}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={`ch5-p8-s${stage}`}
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
              imageSrc="/images/far-near-hero.jpg"
              imageAlt="The world of small things and millimetres"
              badgeIcon={<Microscope size={16} />}
              badgeText={tr('Page 8 · The World of Small Things (p. 61–62)', 'पेज 8 · छोटी चीज़ों की दुनिया (पेज 61–62)', 'પાનું 8 · નાની વસ્તુઓની દુનિયા')}
              badgeClass="bg-emerald-100/95 text-emerald-950"
              heroTitle={tr('Tiny Millimetres & Sprouts!', 'नन्हे मिलीमीटर और अंकुर!', 'નાના મિલીમીટર અને અંકુર!')}
              heroSubText={tr(
                'Zoom into 1 cm = 10 mm, measure sprouts, screws & nails, watch moong seeds grow over 4 days, and draw lines!',
                '1 cm = 10 mm सीखें, अंकुर, पेंच व कील नापें, 4 दिन में मूँग को बढ़ते देखें और रेखाएँ खींचें!',
                '1 cm = 10 mm શીખો, અંકુર, સ્ક્રૂ અને ખીલી માપો, 4 દિવસમાં મગને વધતા જુઓ અને રેખાઓ દોરો!'
              )}
              totalSteps={TOTAL_STEPS}
              stage={stage}
              onBack={back}
              onNext={next}
            />
          )}

          {stage === 1 && (
            <div className="flex-1 flex flex-col items-center justify-center gap-6 max-w-5xl mx-auto w-full pb-6" data-no-tap="true" onClick={(e) => e.stopPropagation()}>
              <div className="text-center">
                <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-extrabold mb-2">
                  <Ruler size={14} /> 1 cm = 10 mm
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                  {tr('Measure Small Things & Design Lines in cm and mm', 'छोटी चीज़ें और डिज़ाइन रेखाएँ cm और mm में नापें', 'નાની વસ્તુઓ અને ડિઝાઇન રેખાઓ cm અને mm માં માપો')}
                </h2>
              </div>

              <div className="flex flex-wrap justify-center gap-2.5">
                {TINY_THINGS.map((t) => {
                  const ans = `${t.cm} cm ${t.mm} mm (${t.cm * 10 + t.mm} mm)`;
                  const solved = thingPicks[t.id] === ans;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSelectedThing(t.id)}
                      className={`px-4 py-2 rounded-full border-2 font-black text-sm cursor-pointer transition flex items-center gap-2 ${
                        selectedThing === t.id
                          ? 'bg-emerald-600 border-emerald-800 text-white shadow-md'
                          : solved
                            ? 'bg-emerald-100 border-emerald-400 text-emerald-900'
                            : 'bg-white border-slate-300 text-slate-800 hover:border-emerald-400'
                      }`}
                    >
                      <span className="text-base">{t.emoji}</span>
                      <span>{pick(lang, t.label.en, t.label.hi, t.label.gu)}</span>
                      {solved && <Check size={14} />}
                    </button>
                  );
                })}
              </div>

              {/* Box-Free Precision SVG Object + 0–5 cm Ruler */}
              <div className="w-full max-w-3xl flex flex-col items-center gap-5">
                <svg viewBox="0 0 560 175" className="w-full overflow-visible">
                  {(() => {
                    const startX = 30;
                    const endX = 30 + (curMmTotal / 50) * 500;
                    return (
                      <g>
                        {/* Alignment Dashed Guides */}
                        <line x1={startX} y1="22" x2={startX} y2="96" stroke="#64748b" strokeWidth="2" strokeDasharray="4 4" />
                        <line x1={endX} y1="22" x2={endX} y2="96" stroke="#10b981" strokeWidth="2.5" strokeDasharray="5 4" />

                        {/* Real 2D Item Illustration Drawn to Scale */}
                        {curThing.id === 'sprout' && (
                          <g>
                            <ellipse cx={startX + 12} cy="62" rx="14" ry="8" fill="#65a30d" stroke="#365314" strokeWidth="2" />
                            <path d={`M${startX + 24} 62 Q${(startX + endX) / 2} 46 ${endX - 8} 60`} fill="none" stroke="#4d7c0f" strokeWidth="6" strokeLinecap="round" />
                            <ellipse cx={endX - 4} cy="56" rx="8" ry="4" transform={`rotate(-25 ${endX - 4} 56)`} fill="#84cc16" stroke="#365314" strokeWidth="1.5" />
                            <ellipse cx={endX - 4} cy="64" rx="8" ry="4" transform={`rotate(25 ${endX - 4} 64)`} fill="#a3e635" stroke="#365314" strokeWidth="1.5" />
                          </g>
                        )}
                        {curThing.id === 'screw' && (
                          <g>
                            <rect x={startX} y="44" width="14" height="32" rx="3" fill="#64748b" stroke="#1e293b" strokeWidth="2" />
                            <rect x={startX + 14} y="53" width={Math.max(10, endX - startX - 24)} height="14" fill="#94a3b8" stroke="#1e293b" strokeWidth="2" />
                            <polygon points={`${endX - 10},53 ${endX},60 ${endX - 10},67`} fill="#94a3b8" stroke="#1e293b" strokeWidth="2" />
                          </g>
                        )}
                        {curThing.id === 'nail' && (
                          <g>
                            <rect x={startX} y="42" width="10" height="36" rx="3" fill="#475569" stroke="#0f172a" strokeWidth="2" />
                            <rect x={startX + 10} y="55" width={Math.max(10, endX - startX - 24)} height="10" fill="#cbd5e1" stroke="#334155" strokeWidth="2" />
                            <polygon points={`${endX - 14},55 ${endX},60 ${endX - 14},65`} fill="#cbd5e1" stroke="#334155" strokeWidth="2" />
                          </g>
                        )}
                        {curThing.id === 'lineA' && (
                          <path
                            d={`M${startX} 60 Q${startX + (endX - startX) * 0.25} 34 ${startX + (endX - startX) * 0.5} 60 T${endX} 60`}
                            fill="none"
                            stroke="#7c3aed"
                            strokeWidth="6"
                            strokeLinecap="round"
                          />
                        )}
                      </g>
                    );
                  })()}

                  {/* Precision 0–5 cm Ruler */}
                  <rect x="20" y="96" width="520" height="66" rx="10" fill="#fef08a" stroke="#ca8a04" strokeWidth="2.5" />
                  <rect x="20" y="96" width="520" height="9" rx="4" fill="#fef9c3" opacity="0.65" />
                  {Array.from({ length: 51 }).map((_, mm) => {
                    const x = 30 + (mm / 50) * 500;
                    const isCm = mm % 10 === 0;
                    const isHalf = mm % 5 === 0 && !isCm;
                    const tickH = isCm ? 28 : isHalf ? 19 : 11;
                    return (
                      <g key={mm}>
                        <line x1={x} y1="96" x2={x} y2={96 + tickH} stroke={isCm ? '#0f172a' : '#475569'} strokeWidth={isCm ? 2.2 : isHalf ? 1.5 : 1} />
                        {isCm && (
                          <text x={x} y="146" textAnchor="middle" className="fill-slate-900 font-black text-[14px]">
                            {mm / 10}
                          </text>
                        )}
                      </g>
                    );
                  })}
                  <text x="534" y="146" textAnchor="end" className="fill-amber-900 font-extrabold text-[11px]">cm</text>
                </svg>

                {/* 4 Crisp Measurement Options */}
                <div className="w-full max-w-2xl grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {TINY_THINGS.map((optItem) => {
                    const optLabel = `${optItem.cm} cm ${optItem.mm} mm (${optItem.cm * 10 + optItem.mm} mm)`;
                    const expectedLabel = `${curThing.cm} cm ${curThing.mm} mm (${curMmTotal} mm)`;
                    const isPicked = thingPicks[curThing.id] === optLabel;
                    const isCorrect = optLabel === expectedLabel;
                    let style = 'bg-white border-slate-300 text-slate-900 hover:border-emerald-500';
                    if (isPicked && isCorrect) style = 'bg-emerald-500 border-emerald-700 text-white shadow-lg';
                    else if (isPicked && !isCorrect) style = 'bg-rose-500 border-rose-700 text-white shadow-lg';

                    return (
                      <button
                        key={optItem.id}
                        type="button"
                        onClick={() => setThingPicks((p) => ({ ...p, [curThing.id]: optLabel }))}
                        className={`py-3.5 px-5 rounded-2xl border-2 border-b-4 font-black text-lg cursor-pointer transition flex items-center justify-between ${style}`}
                      >
                        <span>{optLabel}</span>
                        {isPicked && isCorrect && <Check size={20} />}
                        {isPicked && !isCorrect && <X size={20} />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {stage === 2 && (
            <div className="flex-1 flex flex-col items-center justify-center gap-6 max-w-5xl mx-auto w-full pb-6" data-no-tap="true" onClick={(e) => e.stopPropagation()}>
              <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                {/* Left: Box-Free 2D Sprout + Vertical Precision mm Ruler SVG */}
                <div className="lg:col-span-6 flex flex-col items-center justify-center">
                  <svg viewBox="0 0 380 300" className="w-full max-w-[400px] overflow-visible">
                    {/* Soft Soil Mound */}
                    <path d="M55 256 Q145 232 235 256 L245 270 L45 270 Z" fill="#92400e" />
                    <ellipse cx="145" cy="252" rx="34" ry="13" fill="#65a30d" stroke="#365314" strokeWidth="2.5" />
                    <text x="145" y="256" textAnchor="middle" className="fill-white font-black text-[10px]">MOONG</text>

                    {/* Growing Sprout Stem & Leaves */}
                    {(() => {
                      const tipY = 242 - (curSprout.mm / 30) * 186;
                      const midY = (242 + tipY) / 2;
                      return (
                        <g>
                          <motion.path
                            initial={false}
                            animate={{
                              d: `M145 242 Q${135 - curSprout.day * 2} ${midY} 145 ${tipY}`,
                            }}
                            transition={{ type: 'spring', stiffness: 120, damping: 16 }}
                            fill="none"
                            stroke="#4d7c0f"
                            strokeWidth="7"
                            strokeLinecap="round"
                          />
                          <motion.g
                            initial={false}
                            animate={{ y: tipY }}
                            transition={{ type: 'spring', stiffness: 120, damping: 16 }}
                          >
                            <ellipse cx="133" cy="-2" rx="13" ry="7" transform="rotate(-28 133 -2)" fill="#84cc16" stroke="#365314" strokeWidth="2" />
                            <ellipse cx="157" cy="-2" rx="13" ry="7" transform="rotate(28 157 -2)" fill="#a3e635" stroke="#365314" strokeWidth="2" />
                          </motion.g>
                          {/* Dashed Laser Guide to Vertical Ruler */}
                          <motion.line
                            initial={false}
                            animate={{ y1: tipY, y2: tipY }}
                            transition={{ type: 'spring', stiffness: 120, damping: 16 }}
                            x1="168"
                            x2="262"
                            stroke="#16a34a"
                            strokeWidth="2.5"
                            strokeDasharray="6 4"
                          />
                          <motion.circle
                            initial={false}
                            animate={{ cy: tipY }}
                            transition={{ type: 'spring', stiffness: 120, damping: 16 }}
                            cx="262"
                            r="5"
                            fill="#16a34a"
                          />
                        </g>
                      );
                    })()}

                    {/* Vertical Precision Ruler (0 to 30 mm = 3 cm) */}
                    <rect x="264" y="46" width="66" height="210" rx="10" fill="#fef08a" stroke="#ca8a04" strokeWidth="2.5" />
                    {Array.from({ length: 31 }).map((_, mm) => {
                      const y = 242 - (mm / 30) * 186;
                      const isCm = mm % 10 === 0;
                      const isHalf = mm % 5 === 0 && !isCm;
                      const tickW = isCm ? 24 : isHalf ? 17 : 10;
                      return (
                        <g key={mm}>
                          <line x1="264" y1={y} x2={264 + tickW} y2={y} stroke={isCm ? '#0f172a' : '#475569'} strokeWidth={isCm ? 2.2 : isHalf ? 1.5 : 1} />
                          {isCm && (
                            <text x="294" y={y + 4} className="fill-slate-900 font-black text-[12px]">
                              {mm} mm
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Right: Day Selector, Interactive Ruler Reading Quiz & Growth Bars */}
                <div className="lg:col-span-6 flex flex-col gap-5">
                  <span className="inline-flex w-fit items-center gap-1.5 px-4 py-1.5 rounded-full bg-lime-100 text-lime-900 text-xs font-extrabold">
                    <Sprout size={14} /> {tr('Let Us Do · Moong Sprout Growth Lab', 'आओ करें · मूँग का अंकुर', 'ચાલો કરીએ · મગના અંકુર')}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-snug">
                    {tr(`Read the vertical mm ruler for Day ${curSprout.day}:`, `दिन ${curSprout.day} के लिए स्केल पर लंबाई पढ़ें:`, `દિવસ ${curSprout.day} માટે ફૂટપટ્ટી પર લંબાઈ વાંચો:`)}
                  </h2>

                  {/* Day Tabs */}
                  <div className="flex flex-wrap gap-2.5">
                    {SPROUT_DAYS.map((d) => {
                      const solved = sproutPicks[d.day] === `${d.mm} mm`;
                      return (
                        <button
                          key={d.day}
                          type="button"
                          onClick={() => setSproutDay(d.day)}
                          className={`px-4 py-2 rounded-full border-2 font-black text-sm cursor-pointer transition ${
                            sproutDay === d.day
                              ? 'bg-lime-600 border-lime-800 text-white shadow-sm'
                              : solved
                                ? 'bg-emerald-100 border-emerald-400 text-emerald-900'
                                : 'bg-white border-slate-300 text-slate-800'
                          }`}
                        >
                          {solved ? '✓ ' : ''}{tr(`Day ${d.day}`, `दिन ${d.day}`, `દિવસ ${d.day}`)}
                        </button>
                      );
                    })}
                  </div>

                  {/* 4 Crisp Measurement Options */}
                  <div className="grid grid-cols-2 gap-3.5">
                    {['4 mm', '11 mm', '19 mm', '27 mm'].map((opt) => {
                      const isPicked = sproutPicks[curSprout.day] === opt;
                      const isCorrect = opt === `${curSprout.mm} mm`;
                      let style = 'bg-white border-slate-300 text-slate-900 hover:border-lime-600';
                      if (isPicked && isCorrect) style = 'bg-emerald-500 border-emerald-700 text-white shadow-lg';
                      else if (isPicked && !isCorrect) style = 'bg-rose-500 border-rose-700 text-white shadow-lg';

                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setSproutPicks((p) => ({ ...p, [curSprout.day]: opt }))}
                          className={`py-4 px-5 rounded-2xl border-2 border-b-4 font-black text-xl cursor-pointer transition flex items-center justify-between ${style}`}
                        >
                          <span>{opt}</span>
                          {isPicked && isCorrect && <Check size={20} />}
                          {isPicked && !isCorrect && <X size={20} />}
                        </button>
                      );
                    })}
                  </div>

                  {sproutPicks[curSprout.day] === `${curSprout.mm} mm` && (
                    <div className="px-4 py-2 rounded-full bg-emerald-100 text-emerald-900 font-black text-sm w-fit">
                      ✓ {curSprout.mm} mm = {Math.floor(curSprout.mm / 10)} cm {curSprout.mm % 10} mm
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {stage === 3 && (() => {
            const ladderItems = [
              {
                title: '1 cm = 10 mm',
                ex: tr('Sprout tip / Pencil lead', 'अंकुर / पेंसिल की नोक', 'અંકુર / પેન્સિલની અણી'),
                q: tr('How many mm make 1 cm?', '1 cm में कितने mm होते हैं?', '1 cm માં કેટલા mm થાય?'),
                correct: '10 mm',
                opts: ['5 mm', '10 mm', '100 mm', '1,000 mm'],
              },
              {
                title: '1 m = 100 cm',
                ex: tr('Classroom desk / Sari width', 'मेज़ / साड़ी की चौड़ाई', 'ટેબલ / સાડીની પહોળાઈ'),
                q: tr('How many cm make 1 m?', '1 m में कितने cm होते हैं?', '1 m માં કેટલા cm થાય?'),
                correct: '100 cm',
                opts: ['10 cm', '50 cm', '100 cm', '1,000 cm'],
              },
              {
                title: '1 km = 1,000 m',
                ex: tr('Village road / Morning walk', 'गाँव की सड़क / सैर', 'ગામનો રસ્તો / ચાલ'),
                q: tr('How many m make 1 km?', '1 km में कितने m होते हैं?', '1 km માં કેટલા m થાય?'),
                correct: '1,000 m',
                opts: ['100 m', '500 m', '1,000 m', '10,000 m'],
              },
            ];
            const curL = ladderItems[ladderStep];
            return (
              <div className="flex-1 flex flex-col items-center justify-center gap-6 max-w-5xl mx-auto w-full pb-6" data-no-tap="true" onClick={(e) => e.stopPropagation()}>
                <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  {/* Left: Box-Free Animated SVG Zoom Visual */}
                  <div className="lg:col-span-6 flex flex-col items-center justify-center">
                    <svg viewBox="0 0 400 220" className="w-full max-w-[410px] overflow-visible">
                      {ladderStep === 0 && (
                        <g>
                          <rect x="30" y="75" width="340" height="58" rx="12" fill="#fef08a" stroke="#ca8a04" strokeWidth="3" />
                          {Array.from({ length: 11 }).map((_, i) => {
                            const x = 45 + i * 31;
                            return (
                              <g key={i}>
                                <line x1={x} y1="75" x2={x} y2={i === 0 || i === 10 ? 114 : i === 5 ? 105 : 96} stroke="#0f172a" strokeWidth={i === 0 || i === 10 ? 3 : 2} />
                                {i < 10 && (
                                  <rect x={x + 4} y="44" width="23" height="22" rx="6" fill="#fde68a" stroke="#f59e0b" strokeWidth="1.5" />
                                )}
                                {i < 10 && (
                                  <text x={x + 15.5} y="59" textAnchor="middle" className="fill-amber-950 font-black text-[10px]">1</text>
                                )}
                              </g>
                            );
                          })}
                          <text x="45" y="156" textAnchor="middle" className="fill-slate-900 font-black text-[14px]">0</text>
                          <text x="355" y="156" textAnchor="middle" className="fill-slate-900 font-black text-[14px]">1 cm</text>
                          <text x="200" y="192" textAnchor="middle" className="fill-amber-800 font-black text-[15px]">10 × 1 mm = 1 cm</text>
                        </g>
                      )}
                      {ladderStep === 1 && (
                        <g>
                          <rect x="24" y="82" width="352" height="44" rx="12" fill="#e0f2fe" stroke="#0284c7" strokeWidth="3" />
                          {Array.from({ length: 10 }).map((_, i) => (
                            <g key={i}>
                              <rect x={28 + i * 34.4} y="86" width="32" height="36" rx="6" fill="#38bdf8" />
                              <text x={44 + i * 34.4} y="108" textAnchor="middle" className="fill-white font-black text-[10px]">10</text>
                            </g>
                          ))}
                          <text x="200" y="60" textAnchor="middle" className="fill-sky-900 font-black text-[15px]">10 × 10 cm = 100 cm</text>
                          <text x="200" y="162" textAnchor="middle" className="fill-sky-950 font-black text-[18px]">= 1 Metre (1 m)</text>
                        </g>
                      )}
                      {ladderStep === 2 && (
                        <g>
                          <line x1="30" y1="115" x2="370" y2="115" stroke="#10b981" strokeWidth="14" strokeLinecap="round" />
                          <line x1="36" y1="115" x2="364" y2="115" stroke="#ecfdf5" strokeWidth="2.5" strokeDasharray="10 8" />
                          <circle cx="35" cy="115" r="10" fill="#065f46" />
                          <circle cx="200" cy="115" r="8" fill="#fff" stroke="#059669" strokeWidth="3" />
                          <circle cx="365" cy="115" r="10" fill="#065f46" />
                          <text x="35" y="152" textAnchor="middle" className="fill-emerald-950 font-black text-[13px]">0 m</text>
                          <text x="200" y="152" textAnchor="middle" className="fill-emerald-950 font-black text-[13px]">500 m</text>
                          <text x="365" y="152" textAnchor="middle" className="fill-emerald-950 font-black text-[13px]">1,000 m</text>
                          <text x="200" y="75" textAnchor="middle" className="fill-emerald-900 font-black text-[18px]">1,000 m = 1 Kilometre (1 km)</text>
                        </g>
                      )}
                    </svg>
                  </div>

                  {/* Right: Pill Selector, Context & Interactive Quick Check */}
                  <div className="lg:col-span-6 flex flex-col gap-5">
                    <span className="inline-flex w-fit items-center gap-1.5 px-4 py-1.5 rounded-full bg-indigo-100 text-indigo-900 text-xs font-extrabold">
                      <Sparkles size={14} /> {tr('Unit Ladder', 'इकाइयों की सीढ़ी', 'એકમોની સીડી')}
                    </span>

                    <div className="flex flex-wrap gap-2">
                      {ladderItems.map((item, i) => {
                        const solved = ladderPicks[i] === item.correct;
                        return (
                          <button
                            key={item.title}
                            type="button"
                            onClick={() => setLadderStep(i)}
                            className={`px-4 py-2 rounded-full border-2 font-black text-sm cursor-pointer transition ${
                              ladderStep === i
                                ? 'bg-indigo-600 border-indigo-800 text-white shadow-sm'
                                : solved
                                  ? 'bg-emerald-100 border-emerald-400 text-emerald-900'
                                  : 'bg-white border-slate-300 text-slate-800'
                            }`}
                          >
                            {solved ? '✓ ' : ''}{item.title}
                          </button>
                        );
                      })}
                    </div>

                    <div>
                      <h2 className="text-2xl sm:text-3xl font-black text-slate-900">{curL.q}</h2>
                      <p className="text-sm font-bold text-slate-500 mt-1">{curL.ex}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-3.5">
                      {curL.opts.map((opt) => {
                        const isPicked = ladderPicks[ladderStep] === opt;
                        const isCorrect = opt === curL.correct;
                        let style = 'bg-white border-slate-300 text-slate-900 hover:border-indigo-500';
                        if (isPicked && isCorrect) style = 'bg-emerald-500 border-emerald-700 text-white shadow-lg';
                        else if (isPicked && !isCorrect) style = 'bg-rose-500 border-rose-700 text-white shadow-lg';

                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setLadderPicks((p) => ({ ...p, [ladderStep]: opt }))}
                            className={`py-4 px-5 rounded-2xl border-2 border-b-4 font-black text-xl cursor-pointer transition flex items-center justify-between ${style}`}
                          >
                            <span>{opt}</span>
                            {isPicked && isCorrect && <Check size={20} />}
                            {isPicked && !isCorrect && <X size={20} />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {stage === 4 && (
            <div className="flex-1 flex flex-col items-center justify-center gap-5 max-w-4xl mx-auto w-full pb-6" data-no-tap="true" onClick={(e) => e.stopPropagation()}>
              <div className="text-center">
                <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-violet-100 text-violet-900 text-xs font-extrabold mb-2">
                  <Pencil size={14} /> {tr('Let Us Draw · Precision Ruler Lab', 'आओ खींचें · पेंसिल और स्केल', 'ચાલો દોરીએ · પેન્સિલ અને ફૂટપટ્ટી')}
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                  {tr('Draw a line of length:', 'इस लंबाई की रेखा खींचो:', 'આ લંબાઈની રેખા દોરો:')} <span className="text-violet-700">{curDraw.prompt}</span>
                </h2>
              </div>

              <div className="flex flex-wrap justify-center gap-2">
                {DRAW_TASKS.map((t, i) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setDrawIdx(i);
                      setDrawFeedback('idle');
                    }}
                    className={`px-4 py-1.5 rounded-full text-sm font-black border-2 cursor-pointer transition ${
                      drawIdx === i ? 'bg-violet-600 border-violet-800 text-white shadow-sm' : drawSolved[t.id] ? 'bg-emerald-100 border-emerald-400 text-emerald-900' : 'bg-white border-slate-300 text-slate-700'
                    }`}
                  >
                    {drawSolved[t.id] ? '✓ ' : `${i + 1}. `}{t.prompt}
                  </button>
                ))}
              </div>

              {/* Box-Free Interactive SVG Pencil + Precision mm/cm Ruler */}
              <div className="w-full max-w-3xl flex flex-col items-center gap-4">
                <svg
                  viewBox="0 0 660 205"
                  className="w-full select-none touch-none cursor-crosshair overflow-visible"
                  onPointerDown={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const updateFromClientX = (clientX: number) => {
                      const svgX = ((clientX - rect.left) / rect.width) * 660;
                      const clampedMm = Math.max(1, Math.min(100, Math.round(((svgX - 30) / 600) * 100)));
                      setDrawnMm(clampedMm);
                      setDrawFeedback('idle');
                    };
                    updateFromClientX(e.clientX);
                    const onMove = (ev: PointerEvent) => updateFromClientX(ev.clientX);
                    const onUp = () => {
                      window.removeEventListener('pointermove', onMove);
                      window.removeEventListener('pointerup', onUp);
                    };
                    window.addEventListener('pointermove', onMove);
                    window.addEventListener('pointerup', onUp);
                  }}
                >
                  {/* Drawn Ink Line */}
                  <line x1="30" y1="98" x2={30 + (drawnMm / 100) * 600} y2="98" stroke={drawFeedback === 'ok' ? '#10b981' : '#7c3aed'} strokeWidth="7" strokeLinecap="round" />
                  <circle cx="30" cy="98" r="5" fill={drawFeedback === 'ok' ? '#047857' : '#5b21b6'} />

                  {/* Live Measurement Pill Above Pencil Tip */}
                  <g transform={`translate(${Math.min(545, Math.max(45, 30 + (drawnMm / 100) * 600))}, 24)`}>
                    <rect x="-56" y="-16" width="112" height="30" rx="15" fill={drawFeedback === 'ok' ? '#10b981' : '#5b21b6'} />
                    <text x="0" y="4" textAnchor="middle" className="fill-white font-black text-[13px]">
                      {drawnMm} mm ({Math.floor(drawnMm / 10)} cm {drawnMm % 10})
                    </text>
                  </g>

                  {/* Animated Pencil Positioned at Line Tip */}
                  <g transform={`translate(${30 + (drawnMm / 100) * 600}, 95) rotate(-32)`}>
                    <polygon points="0,0 14,-6 14,6" fill="#fde68a" stroke="#78350f" strokeWidth="1.5" />
                    <polygon points="0,0 5,-2.2 5,2.2" fill="#1e293b" />
                    <rect x="14" y="-6" width="52" height="12" rx="2" fill="#f59e0b" stroke="#78350f" strokeWidth="1.5" />
                    <rect x="66" y="-6" width="10" height="12" rx="2" fill="#fb7185" stroke="#881337" strokeWidth="1.5" />
                  </g>

                  {/* Precision 10 cm (100 mm) Acrylic Ruler */}
                  <rect x="20" y="114" width="620" height="72" rx="10" fill="#fef08a" stroke="#ca8a04" strokeWidth="2.5" />
                  <rect x="20" y="114" width="620" height="10" rx="5" fill="#fef9c3" opacity="0.65" />

                  {Array.from({ length: 101 }).map((_, mm) => {
                    const x = 30 + (mm / 100) * 600;
                    const isCm = mm % 10 === 0;
                    const isHalf = mm % 5 === 0 && !isCm;
                    const tickH = isCm ? 30 : isHalf ? 21 : 13;
                    return (
                      <g key={mm}>
                        <line
                          x1={x}
                          y1="114"
                          x2={x}
                          y2={114 + tickH}
                          stroke={isCm ? '#0f172a' : '#475569'}
                          strokeWidth={isCm ? 2.2 : isHalf ? 1.5 : 1}
                        />
                        {isCm && (
                          <text x={x} y="168" textAnchor="middle" className="fill-slate-900 font-black text-[14px]">
                            {mm / 10}
                          </text>
                        )}
                      </g>
                    );
                  })}
                  <text x="632" y="168" textAnchor="end" className="fill-amber-900 font-extrabold text-[11px]">cm</text>
                </svg>

                {/* Crisp Fine-Tune Step Controls & Check Button */}
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  {[
                    { label: '−1 cm', delta: -10 },
                    { label: '−1 mm', delta: -1 },
                    { label: '+1 mm', delta: 1 },
                    { label: '+1 cm', delta: 10 },
                  ].map((btn) => (
                    <button
                      key={btn.label}
                      type="button"
                      onClick={() => {
                        setDrawnMm((v) => Math.max(1, Math.min(100, v + btn.delta)));
                        setDrawFeedback('idle');
                      }}
                      className="px-3.5 py-2 rounded-xl bg-white border-2 border-slate-300 text-slate-800 font-black text-sm hover:border-violet-500 cursor-pointer transition"
                    >
                      {btn.label}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => {
                      const ok = drawnMm === curDraw.targetMm;
                      setDrawFeedback(ok ? 'ok' : 'bad');
                      if (ok && !drawSolved[curDraw.id]) {
                        setDrawSolved((p) => ({ ...p, [curDraw.id]: true }));
                      }
                    }}
                    className="px-6 py-2.5 rounded-full bg-violet-600 text-white font-extrabold shadow-md cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <Check size={17} /> {tr('Check Line', 'रेखा जाँचें', 'રેખા ચકાસો')}
                  </button>

                  <button
                    type="button"
                    onClick={() => { setDrawnMm(20); setDrawFeedback('idle'); }}
                    className="p-2.5 rounded-full bg-white border-2 border-slate-300 text-slate-700 font-extrabold cursor-pointer"
                    title="Reset"
                  >
                    <RotateCcw size={15} />
                  </button>
                </div>

                {drawFeedback === 'ok' && (
                  <span className="px-5 py-2 rounded-full bg-emerald-100 text-emerald-900 font-black text-sm">
                    ✓ {curDraw.prompt} = {curDraw.targetMm} mm!
                  </span>
                )}
                {drawFeedback === 'bad' && (
                  <span className="px-5 py-2 rounded-full bg-rose-100 text-rose-900 font-black text-sm">
                    {tr(`Drag or tap +/− to reach ${curDraw.targetMm} mm!`, `${curDraw.targetMm} mm तक पेंसिल ले जाओ!`, `${curDraw.targetMm} mm સુધી પેન્સિલ લઈ જાઓ!`)}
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
