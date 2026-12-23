import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Grid2X2, RotateCcw, Ruler, Sparkles, Trophy } from 'lucide-react';
import { useMascot } from '../../context/MascotContext';
import { useAppContext } from '../../context/AppContext';
import { useDoubleTapHandler } from '../../hooks/useTapNavigation';
import { useI18n } from '../../i18n/useI18n';
import { StageTopBar } from '../ui/TravelVisuals';
import { FADE_STAGE, HeroStageLayout } from '../ui/Chapter5Widgets';

const TOTAL_STEPS = 3;

type OpSign = '+' | '–' | '×' | '÷';
const SIGNS: OpSign[] = ['+', '–', '×', '÷'];

const FIXED_CLUES: Record<string, OpSign> = {
  '0,0': '÷',
  '0,1': '+',
  '1,1': '×',
  '2,2': '+',
  '3,3': '–',
};

const SOLUTION: OpSign[][] = [
  ['÷', '+', '–', '×'],
  ['–', '×', '÷', '+'],
  ['×', '–', '+', '÷'],
  ['+', '÷', '×', '–'],
];

function isValidGrid(grid: (OpSign | null)[][]): boolean {
  for (let r = 0; r < 4; r++) {
    const rowSet = new Set<OpSign>();
    const colSet = new Set<OpSign>();
    for (let c = 0; c < 4; c++) {
      const rv = grid[r][c];
      const cv = grid[c][r];
      if (!rv || !cv) return false;
      rowSet.add(rv);
      colSet.add(cv);
    }
    if (rowSet.size !== 4 || colSet.size !== 4) return false;
  }
  for (let br = 0; br < 2; br++) {
    for (let bc = 0; bc < 2; bc++) {
      const boxSet = new Set<OpSign>();
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 2; c++) {
          const val = grid[br * 2 + r][bc * 2 + c];
          if (!val) return false;
          boxSet.add(val);
        }
      }
      if (boxSet.size !== 4) return false;
    }
  }
  return true;
}

function hasCellConflict(grid: (OpSign | null)[][], r: number, c: number): boolean {
  const val = grid[r][c];
  if (!val) return false;
  for (let i = 0; i < 4; i++) {
    if (i !== c && grid[r][i] === val) return true;
    if (i !== r && grid[i][c] === val) return true;
  }
  const br = Math.floor(r / 2) * 2;
  const bc = Math.floor(c / 2) * 2;
  for (let rr = br; rr < br + 2; rr++) {
    for (let cc = bc; cc < bc + 2; cc++) {
      if ((rr !== r || cc !== c) && grid[rr][cc] === val) return true;
    }
  }
  return false;
}

export const Page15: React.FC = () => {
  const { setMascot, setMascotVisible, stopTimer } = useMascot();
  const { prevTopic, markCompleted } = useAppContext();
  const { tr } = useI18n();

  const [stage, setStage] = useState(0);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const [feet, setFeet] = useState(4);
  const [inches, setInches] = useState(2);

  const makeInitialGrid = (): (OpSign | null)[][] =>
    Array.from({ length: 4 }, (_, r) =>
      Array.from({ length: 4 }, (_, c) => FIXED_CLUES[`${r},${c}`] ?? null)
    );

  const [grid, setGrid] = useState<(OpSign | null)[][]>(makeInitialGrid);
  const [selectedCell, setSelectedCell] = useState<[number, number] | null>([0, 2]);
  const [draggedSign, setDraggedSign] = useState<OpSign | null>(null);
  const [dragOverCell, setDragOverCell] = useState<string | null>(null);
  const [sudokuChecked, setSudokuChecked] = useState(false);

  const sudokuSolved = isValidGrid(grid);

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
      setMascot('happy', tr('Stand against the wall and measure your height in feet and inches! 4 ft 2 in = 50 inches ≈ 125 cm!', 'दीवार के सहारे खड़े होकर फुट और इंच में अपनी लंबाई नापो!', 'દીવાલ પાસે ઊભા રહી ફૂટ અને ઇંચમાં તમારી ઊંચાઈ માપો!'));
    } else if (stage === 2) {
      setMascot(
        sudokuSolved && sudokuChecked ? 'dance' : 'curious',
        sudokuSolved && sudokuChecked
          ? tr('Hurray! You solved the Chapter 5 Operation Sudoku and finished the entire chapter!', 'वाह! आपने अध्याय 5 का ऑपरेशन सुडोकू हल कर लिया और पूरा अध्याय जीत लिया!', 'વાહ! તમે પ્રકરણ 5 નો ઓપરેશન સુડોકુ ઉકેલીને આખું પ્રકરણ પૂરું કર્યું!')
          : tr('Tap an empty cell, then pick +, –, ×, or ÷ so no sign repeats in any row, column, or 2×2 box!', 'खाली खाने पर टैप करके +, –, ×, ÷ भरो ताकि किसी पंक्ति, स्तंभ या 2×2 बॉक्स में कोई चिह्न दोहराए नहीं!', 'ખાલી ખાનામાં +, –, ×, ÷ ભરો જેથી કોઈ હરોળ, સ્તંભ કે 2×2 બોક્સમાં ચિહ્ન ફરી ન આવે!')
      );
    }
  }, [stage, sudokuSolved, sudokuChecked, tr, setMascot, setMascotVisible, stopTimer]);

  useEffect(() => {
    if (sudokuSolved && sudokuChecked) {
      markCompleted('page-15');
    }
  }, [sudokuSolved, sudokuChecked, markCompleted]);

  const clueText =
    stage === 1
      ? '1 foot = 12 inches · 4 ft 2 in = 50 inches'
      : tr('Top-left 2×2 box has ÷, +, × → the missing sign is –!', 'ऊपर-बाएँ 2×2 बॉक्स में ÷, +, × पहले से हैं → चौथा चिह्न – होगा!', 'ઉપર-ડાબા 2×2 બોક્સમાં ÷, +, × છે → ચોથું ચિહ્ન – આવશે!');

  const answerText = 'Row 1: ÷ + – × | Row 2: – × ÷ + | Row 3: × – + ÷ | Row 4: + ÷ × –';

  const next = () => {
    if (stage < TOTAL_STEPS - 1) setStage((s) => s + 1);
    else markCompleted('page-15');
  };

  const back = () => {
    if (stage > 0) setStage((s) => s - 1);
    else prevTopic();
  };

  const tapHandler = useDoubleTapHandler(next, back);

  const placeSignAt = (r: number, c: number, sign: OpSign | null) => {
    if (FIXED_CLUES[`${r},${c}`]) return;
    setSudokuChecked(false);
    setGrid((prev) => prev.map((row, ri) => row.map((val, ci) => (ri === r && ci === c ? sign : val))));
  };

  const placeSign = (sign: OpSign) => {
    if (!selectedCell) return;
    placeSignAt(selectedCell[0], selectedCell[1], sign);
  };

  const totalIn = feet * 12 + inches;
  const headTopY = 274 - totalIn * 3;
  const charScale = (totalIn * 3) / 194;

  return (
    <div
      onClick={tapHandler}
      className={`w-full h-full flex flex-col justify-between relative select-none overflow-y-auto overflow-x-hidden custom-scrollbar cursor-pointer ${
        stage === 0 ? '' : 'px-5 sm:px-10 lg:px-14 py-4'
      }`}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={`ch5-p15-s${stage}`}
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
              imageAlt="Measure your height and 4x4 operation sudoku"
              badgeIcon={<Trophy size={16} />}
              badgeText={tr('Page 15 · Chapter Finale (p. 69)', 'पेज 15 · अध्याय समापन (पेज 69)', 'પાનું 15 · પ્રકરણ સમાપન')}
              badgeClass="bg-violet-100/95 text-violet-950"
              heroTitle={tr('Measure Height & Operation Sudoku!', 'लंबाई नापो और ऑपरेशन सुडोकू!', 'ઊંચાઈ માપો અને ઓપરેશન સુડોકુ!')}
              heroSubText={tr(
                'Measure your class height in feet and inches, then conquer the 4×4 +, –, ×, ÷ Sudoku puzzle!',
                'फुट और इंच में अपनी लंबाई नापो, और 4×4 +, –, ×, ÷ सुडोकू हल करो!',
                'ફૂટ અને ઇંચમાં ઊંચાઈ માપો, અને 4×4 +, –, ×, ÷ સુડોકુ ઉકેલો!'
              )}
              totalSteps={TOTAL_STEPS}
              stage={stage}
              onBack={back}
              onNext={next}
            />
          )}

          {/* STAGE 1: Box-Free Animated 2D Wall Height Chart */}
          {stage === 1 && (
            <div className="flex-1 flex flex-col items-center justify-center max-w-5xl mx-auto w-full pb-6" data-no-tap="true" onClick={(e) => e.stopPropagation()}>
              <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                {/* Left: Detailed 2D Wall Ruler + Grounded Standing Student */}
                <div className="md:col-span-6 h-[320px] sm:h-[390px] flex items-end justify-center">
                  <svg viewBox="0 0 320 300" className="w-full h-full max-h-[380px] overflow-visible drop-shadow-sm">
                    {/* Floor */}
                    <rect x="20" y="274" width="280" height="10" rx="5" fill="#94A3B8" />
                    {/* Wall Height Scale (0 to 6 ft, 36 px per ft = 3 px per inch) */}
                    <rect x="44" y="34" width="48" height="240" rx="8" fill="#FEF08A" stroke="#CA8A04" strokeWidth="3" />
                    {Array.from({ length: 73 }).map((_, inch) => {
                      const y = 274 - inch * 3;
                      const isFt = inch % 12 === 0;
                      const isHalf = inch % 6 === 0 && !isFt;
                      if (!isFt && !isHalf && inch % 2 !== 0) return null;
                      return (
                        <g key={inch}>
                          <line
                            x1={isFt ? 68 : isHalf ? 76 : 82}
                            y1={y}
                            x2="92"
                            y2={y}
                            stroke={isFt ? '#0F172A' : '#64748B'}
                            strokeWidth={isFt ? 2.5 : isHalf ? 1.5 : 1}
                          />
                          {isFt && inch > 0 && (
                            <text x="50" y={y + 4} fontSize="11" fontWeight="900" fill="#0F172A">
                              {inch / 12}ft
                            </text>
                          )}
                        </g>
                      );
                    })}

                    {/* 2D Student Character Grounded at (180, 274) using native SVG scale around (0,0) */}
                    <g transform={`translate(180, 274) scale(${0.88 + charScale * 0.12}, ${charScale})`}>
                      {/* Shoes & Legs touching y = 0 */}
                      <rect x="-20" y="-64" width="16" height="60" rx="6" fill="#1E3A8A" />
                      <rect x="4" y="-64" width="16" height="60" rx="6" fill="#1E3A8A" />
                      <rect x="-22" y="-10" width="20" height="10" rx="5" fill="#0F172A" />
                      <rect x="2" y="-10" width="20" height="10" rx="5" fill="#0F172A" />
                      {/* Arms */}
                      <rect x="-42" y="-134" width="14" height="54" rx="7" fill="#6366F1" />
                      <rect x="28" y="-134" width="14" height="54" rx="7" fill="#6366F1" />
                      {/* Shirt */}
                      <rect x="-30" y="-138" width="60" height="78" rx="14" fill="#4F46E5" />
                      {/* Neck & Head (top of head at y = -194) */}
                      <rect x="-8" y="-146" width="16" height="12" fill="#FDBA74" />
                      <circle cx="0" cy="-166" r="28" fill="#FDBA74" stroke="#EA580C" strokeWidth="2.5" />
                      <path d="M -28 -170 Q 0 -202 28 -170 Z" fill="#1E293B" />
                      <circle cx="-10" cy="-164" r="3" fill="#0F172A" />
                      <circle cx="10" cy="-164" r="3" fill="#0F172A" />
                      <path d="M -8 -154 Q 0 -147 8 -154" fill="none" stroke="#9A3412" strokeWidth="2.5" strokeLinecap="round" />
                    </g>

                    {/* Exact Head-Top Height Marker Line */}
                    <line
                      x1="92"
                      y1={headTopY}
                      x2="235"
                      y2={headTopY}
                      stroke="#EF4444"
                      strokeWidth="3"
                      strokeDasharray="6 4"
                    />
                    <circle
                      cx="92"
                      cy={headTopY}
                      r="5"
                      fill="#EF4444"
                    />
                  </svg>
                </div>

                {/* Right: Box-Free Clean Height Controls */}
                <div className="md:col-span-6 space-y-5">
                  <span className="inline-flex w-fit items-center gap-1.5 px-4 py-1.5 rounded-full bg-indigo-100 text-indigo-900 text-xs font-extrabold">
                    <Ruler size={14} /> 1 foot = 12 inches
                  </span>
                  <h2 className="text-3xl sm:text-4xl font-black text-slate-900">
                    {tr('Measure Your Height', 'अपनी लंबाई नापें', 'તમારી ઊંચાઈ માપો')}
                  </h2>

                  {/* Feet Pills */}
                  <div className="space-y-2">
                    <div className="text-sm font-black text-slate-600 uppercase tracking-wide">{tr('Feet', 'फुट', 'ફૂટ')}</div>
                    <div className="flex flex-wrap gap-2.5">
                      {[3, 4, 5, 6].map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => {
                            setFeet(f);
                            if (f === 6) setInches(0);
                          }}
                          className={`px-5 py-2.5 rounded-2xl border-2 border-b-4 font-black text-lg cursor-pointer transition ${
                            feet === f
                              ? 'bg-indigo-600 border-indigo-800 text-white shadow-md'
                              : 'bg-white border-slate-300 text-slate-800 hover:border-indigo-400'
                          }`}
                        >
                          {f} ft
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Inches Grid */}
                  <div className="space-y-2">
                    <div className="text-sm font-black text-slate-600 uppercase tracking-wide">{tr('Inches', 'इंच', 'ઇંચ')}</div>
                    <div className="grid grid-cols-6 gap-2">
                      {Array.from({ length: 12 }).map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          disabled={feet === 6 && idx > 0}
                          onClick={() => setInches(idx)}
                          className={`py-2 rounded-xl border-2 font-black text-sm cursor-pointer transition ${
                            inches === idx
                              ? 'bg-indigo-600 border-indigo-800 text-white shadow-sm'
                              : feet === 6 && idx > 0
                                ? 'bg-slate-100 border-slate-200 text-slate-300 cursor-not-allowed'
                                : 'bg-white border-slate-300 text-slate-800 hover:border-indigo-400'
                          }`}
                        >
                          {idx} in
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="inline-flex items-center gap-3 px-5 py-3 rounded-2xl bg-indigo-100 text-indigo-950 font-black text-xl">
                    <span>{feet} ft {inches} in</span>
                    <span className="text-indigo-500">=</span>
                    <span>{totalIn} in</span>
                    <span className="text-indigo-500">≈</span>
                    <span className="text-emerald-700">{Math.round(totalIn * 2.5)} cm</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 2: 4x4 Operation Sudoku — Rules + Drag & Drop Game */}
          {stage === 2 && (() => {
            const filledCount = grid.flat().filter(Boolean).length;
            const signColors: Record<OpSign, string> = {
              '+': 'bg-sky-500 border-sky-700 text-white',
              '–': 'bg-rose-500 border-rose-700 text-white',
              '×': 'bg-violet-500 border-violet-700 text-white',
              '÷': 'bg-emerald-500 border-emerald-700 text-white',
            };
            return (
              <div className="flex-1 flex flex-col items-center justify-center max-w-5xl mx-auto w-full pb-6" data-no-tap="true" onClick={(e) => e.stopPropagation()}>
                <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  {/* Left: 4x4 Game Board with 2x2 Quadrant Tints & Drag-Drop */}
                  <div className="lg:col-span-6 flex flex-col items-center gap-3">
                    <div className="grid grid-cols-4 gap-2 p-3.5 rounded-3xl bg-slate-900 shadow-xl">
                      {grid.map((row, r) =>
                        row.map((val, c) => {
                          const isFixed = !!FIXED_CLUES[`${r},${c}`];
                          const isSel = selectedCell?.[0] === r && selectedCell?.[1] === c;
                          const isOver = dragOverCell === `${r},${c}`;
                          const conflict = hasCellConflict(grid, r, c);
                          const rightBorder = c === 1 ? 'mr-2' : '';
                          const bottomBorder = r === 1 ? 'mb-2' : '';
                          const quadBg = (Math.floor(r / 2) + Math.floor(c / 2)) % 2 === 0 ? 'bg-slate-50' : 'bg-indigo-50';

                          return (
                            <div
                              key={`${r}-${c}`}
                              onDragOver={(e) => {
                                if (isFixed) return;
                                e.preventDefault();
                                setDragOverCell(`${r},${c}`);
                              }}
                              onDragLeave={() => setDragOverCell(null)}
                              onDrop={(e) => {
                                e.preventDefault();
                                setDragOverCell(null);
                                const dropped = (e.dataTransfer.getData('text/plain') as OpSign) || draggedSign;
                                if (!isFixed && dropped && SIGNS.includes(dropped)) {
                                  placeSignAt(r, c, dropped);
                                  setSelectedCell([r, c]);
                                }
                              }}
                              onClick={() => {
                                if (isFixed) return;
                                if (isSel && val) placeSignAt(r, c, null);
                                else setSelectedCell([r, c]);
                              }}
                              className={`w-16 h-16 sm:w-[74px] sm:h-[74px] rounded-2xl font-black text-3xl flex items-center justify-center transition select-none ${rightBorder} ${bottomBorder} ${
                                isFixed
                                  ? 'bg-amber-300 text-amber-950 cursor-default shadow-inner'
                                  : conflict
                                    ? 'bg-rose-100 text-rose-700 ring-4 ring-rose-400 cursor-pointer'
                                    : isOver
                                      ? 'bg-violet-200 text-violet-950 ring-4 ring-violet-400 scale-105 cursor-pointer'
                                      : isSel
                                        ? 'bg-violet-600 text-white ring-4 ring-violet-300 cursor-pointer'
                                        : `${quadBg} text-slate-900 hover:bg-violet-100 cursor-pointer`
                              }`}
                            >
                              {val ?? ''}
                            </div>
                          );
                        })
                      )}
                    </div>
                    <span className="text-xs font-extrabold text-slate-500">
                      {tr('Filled:', 'भरे गए:', 'ભરાયેલા:')} {filledCount} / 16 · {tr('Tap a filled white cell twice to clear it', 'साफ़ करने के लिए भरे खाने पर दो बार टैप करें', 'સાફ કરવા ભરેલા ખાના પર બે વાર ટૅપ કરો')}
                    </span>
                  </div>

                  {/* Right: Clear Rules + Draggable Sign Tiles + Game Controls */}
                  <div className="lg:col-span-6 flex flex-col gap-5">
                    <div>
                      <span className="inline-flex w-fit items-center gap-1.5 px-4 py-1 rounded-full bg-violet-100 text-violet-900 text-xs font-extrabold mb-2">
                        <Grid2X2 size={14} /> {tr('Final Puzzle · 4×4 Operation Sudoku', 'अंतिम पहेली · 4×4 ऑपरेशन सुडोकू', 'અંતિમ કોયડો · 4×4 ઓપરેશન સુડોકુ')}
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                        {tr('How to Play:', 'कैसे खेलें:', 'કેવી રીતે રમવું:')}
                      </h2>
                    </div>

                    {/* 3 Simple Rules */}
                    <div className="space-y-2 text-sm sm:text-base font-bold text-slate-700">
                      <div className="flex items-center gap-2.5">
                        <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-black flex items-center justify-center shrink-0">1</span>
                        <span>{tr('Every Row (→) must have +, –, ×, ÷ once.', 'हर पंक्ति (→) में +, –, ×, ÷ एक-एक बार आए।', 'દરેક હરોળ (→) માં +, –, ×, ÷ એક-એક વાર આવે.')}</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-black flex items-center justify-center shrink-0">2</span>
                        <span>{tr('Every Column (↓) must have +, –, ×, ÷ once.', 'हर स्तंभ (↓) में +, –, ×, ÷ एक-एक बार आए।', 'દરેક સ્તંભ (↓) માં +, –, ×, ÷ એક-એક વાર આવે.')}</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-black flex items-center justify-center shrink-0">3</span>
                        <span>{tr('Every 2×2 Box must have +, –, ×, ÷ once.', 'हर 2×2 बॉक्स में +, –, ×, ÷ एक-एक बार आए।', 'દરેક 2×2 બોક્સમાં +, –, ×, ÷ એક-એક વાર આવે.')}</span>
                      </div>
                    </div>

                    {/* Draggable & Tappable Game Tiles */}
                    <div className="space-y-2">
                      <div className="text-xs font-black uppercase tracking-wide text-slate-500">
                        {tr('Drag a tile onto the board (or tap a square + tap a tile)', 'टाइल को खींचकर बोर्ड पर रखें (या खाना चुनकर टैप करें)', 'ટાઇલને ખેંચીને બોર્ડ પર મૂકો (અથવા ખાનું પસંદ કરી ટૅપ કરો)')}
                      </div>
                      <div className="flex gap-3">
                        {SIGNS.map((s) => (
                          <button
                            key={s}
                            type="button"
                            draggable
                            onDragStart={(e) => {
                              setDraggedSign(s);
                              e.dataTransfer.setData('text/plain', s);
                            }}
                            onDragEnd={() => {
                              setDraggedSign(null);
                              setDragOverCell(null);
                            }}
                            onClick={() => placeSign(s)}
                            className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border-2 border-b-4 font-black text-3xl cursor-grab active:cursor-grabbing hover:scale-105 transition shadow-md ${signColors[s]}`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Game Buttons */}
                    <div className="flex flex-wrap gap-3">
                      <button type="button" onClick={() => setSudokuChecked(true)} className="px-6 py-2.5 rounded-full bg-indigo-600 text-white font-extrabold shadow-md cursor-pointer inline-flex items-center gap-1.5">
                        <Check size={17} /> {tr('Check Sudoku', 'सुडोकू जाँचें', 'સુડોકુ ચકાસો')}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          for (let r = 0; r < 4; r++) {
                            for (let c = 0; c < 4; c++) {
                              if (grid[r][c] !== SOLUTION[r][c]) {
                                placeSignAt(r, c, SOLUTION[r][c]);
                                setSelectedCell([r, c]);
                                return;
                              }
                            }
                          }
                        }}
                        className="px-5 py-2.5 rounded-full bg-amber-100 border-2 border-amber-300 text-amber-950 font-extrabold cursor-pointer"
                      >
                        {tr('Hint (+1 Tile)', 'संकेत (+1 चिह्न)', 'હિન્ટ (+1 ચિહ્ન)')}
                      </button>
                      <button type="button" onClick={() => { setGrid(makeInitialGrid()); setSudokuChecked(false); }} className="px-4 py-2.5 rounded-full bg-white border-2 border-slate-300 text-slate-700 font-extrabold cursor-pointer">
                        <RotateCcw size={15} className="inline mr-1" /> {tr('Reset', 'रीसेट', 'રીસેટ')}
                      </button>
                    </div>

                    {sudokuChecked && (
                      <div className={`px-5 py-2.5 rounded-2xl font-black text-sm inline-flex items-center gap-1.5 w-fit ${sudokuSolved ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900'}`}>
                        {sudokuSolved ? (
                          <>
                            <Sparkles size={16} /> {tr('Chapter 5 Complete! All 15 Pages Mastered!', 'अध्याय 5 पूरा हुआ! सभी 15 पेज जीत लिए!', 'પ્રકરણ 5 પૂર્ણ! બધા 15 પાનાં પૂરા થયા!')}
                          </>
                        ) : (
                          tr('Red cells show a repeat — fix rows, columns, and 2×2 boxes!', 'लाल खाने में चिह्न दोहराया गया है — पंक्ति, स्तंभ और 2×2 बॉक्स जाँचें!', 'લાલ ખાનામાં ચિહ્ન ફરી આવ્યું છે — હરોળ, સ્તંભ અને 2×2 બોક્સ તપાસો!')
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
