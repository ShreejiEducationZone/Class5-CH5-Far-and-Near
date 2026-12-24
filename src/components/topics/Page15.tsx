import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Check } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { useI18n } from '../../i18n/useI18n';
import {
  BottomActionDock,
  LessonStage,
  LessonTopBar,
  OpenIntroCanvas,
  QuestionHeader,
} from '../ui/LessonStage';

// Slide 1: Intro
// Slide 2: Measure Your Height in Feet & Inches (Large Dual-Scale Classroom Stadiometer)
// Slide 3: 4x4 Operation Sudoku (+, -, x, /) with Tactile Wooden/Ceramic Board + Finish Chapter
const TOTAL_SLIDES = 3;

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

/* -------------------------------------------------------------------------- */
/*  Slide 2: Large Classroom Dual-Scale Stadiometer & Un-squashed Student     */
/* -------------------------------------------------------------------------- */
const ClassroomStadiometerScene: React.FC<{
  feet: number;
  inches: number;
  lang: 'en' | 'hi' | 'gu';
}> = ({ feet, inches, lang }) => {
  const tr = (en: string, hi: string, gu: string) =>
    lang === 'hi' ? hi : lang === 'gu' ? gu : en;

  const totalIn = feet * 12 + inches; // range 36..72 in
  const floorY = 294;
  const pxPerInch = 3.45; // 72 in * 3.45 = 248.4 px -> headTopY ~ 45.6
  const headTopY = floorY - totalIn * pxPerInch;
  const totalPx = totalIn * pxPerInch;

  // Keep head round (radius 24), scale legs & torso cleanly inside remaining height
  const headRadius = 24;
  const headCenterY = headTopY + headRadius + 4;
  const neckBottomY = headCenterY + headRadius + 6;
  const bodySpan = Math.max(44, floorY - neckBottomY);
  const torsoH = Math.round(bodySpan * 0.48);
  const legsH = Math.max(18, floorY - (neckBottomY + torsoH) - 10);
  const waistY = neckBottomY + torsoH;

  return (
    <svg viewBox="0 0 460 320" className="w-full max-w-[470px] h-auto select-none">
      <defs>
        <linearGradient id="wallBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="100%" stopColor="#EFF6FF" />
        </linearGradient>
        <linearGradient id="stadiometerBoard" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#FDE047" />
        </linearGradient>
      </defs>

      {/* Classroom Wall & Wooden Baseboard */}
      <rect x="18" y="14" width="424" height="280" rx="18" fill="url(#wallBg)" stroke="#E2E8F0" strokeWidth="2" />
      <rect x="18" y="256" width="424" height="38" fill="#E2E8F0" opacity="0.55" />
      <rect x="16" y="294" width="428" height="14" rx="7" fill="#92400E" />

      {/* Dual-Scale Stadiometer Column (ft/in on Left, cm on Right) */}
      <rect x="44" y="28" width="98" height="266" rx="10" fill="url(#stadiometerBoard)" stroke="#CA8A04" strokeWidth="3" />
      <text x="68" y="42" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#78350F">ft / in</text>
      <text x="122" y="42" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#065F46">cm</text>

      {/* Feet & Inch Ticks (0..72 in) */}
      {Array.from({ length: 73 }).map((_, inch) => {
        const y = floorY - inch * pxPerInch;
        const isFt = inch % 12 === 0;
        const isHalf = inch % 6 === 0 && !isFt;
        if (!isFt && !isHalf && inch % 2 !== 0) return null;
        return (
          <g key={`ft-${inch}`}>
            <line
              x1="44"
              y1={y}
              x2={isFt ? 78 : isHalf ? 66 : 56}
              y2={y}
              stroke={isFt ? '#0F172A' : '#64748B'}
              strokeWidth={isFt ? 2.4 : isHalf ? 1.5 : 1}
            />
            {isFt && inch > 0 && (
              <text x="81" y={y + 4} fontSize="11.5" fontWeight="800" fill="#0F172A" style={{ fontVariantNumeric: 'tabular-nums' }}>
                {inch / 12} ft
              </text>
            )}
          </g>
        );
      })}

      {/* Centimetre Markers along Right Side of Chart (30..180 cm) */}
      {[30, 60, 90, 120, 150, 180].map((cm) => {
        const y = floorY - (cm / 2.5) * pxPerInch;
        return (
          <g key={`cm-${cm}`}>
            <line x1="126" y1={y} x2="142" y2={y} stroke="#047857" strokeWidth="2" />
            <text x="122" y={y + 3.5} textAnchor="end" fontSize="10" fontWeight="700" fill="#047857" style={{ fontVariantNumeric: 'tabular-nums' }}>
              {cm}
            </text>
          </g>
        );
      })}

      {/* Tall Student Standing Beside Chart (Zero Head Distortion!) */}
      <g transform="translate(274, 0)">
        {/* Floor Shadow */}
        <ellipse cx="0" cy={floorY + 1} rx="40" ry="6" fill="#CBD5E1" />

        {/* Sneakers */}
        <rect x="-26" y={floorY - 11} width="22" height="11" rx="5" fill="#1E293B" />
        <rect x="4" y={floorY - 11} width="22" height="11" rx="5" fill="#1E293B" />
        <rect x="-26" y={floorY - 4} width="22" height="4" rx="2" fill="#F8FAFC" />
        <rect x="4" y={floorY - 4} width="22" height="4" rx="2" fill="#F8FAFC" />

        {/* Denim Trousers */}
        <rect x="-22" y={waistY} width="18" height={legsH} rx="5" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="2" />
        <rect x="4" y={waistY} width="18" height={legsH} rx="5" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="2" />

        {/* Arms (Left relaxed, Right friendly wave!) */}
        <rect x="-42" y={neckBottomY + 4} width="14" height={Math.max(24, torsoH * 0.72)} rx="7" fill="#6366F1" stroke="#312E81" strokeWidth="2" />
        <circle cx="-35" cy={neckBottomY + 6 + Math.max(24, torsoH * 0.72)} r="6" fill="#FDBA74" />

        <path
          d={`M 26 ${neckBottomY + 12} L 48 ${neckBottomY - 6}`}
          stroke="#6366F1"
          strokeWidth="14"
          strokeLinecap="round"
        />
        <circle cx="51" cy={neckBottomY - 9} r="6.5" fill="#FDBA74" />

        {/* School Polo Shirt Torso */}
        <rect x="-29" y={neckBottomY} width="58" height={torsoH + 6} rx="12" fill="#4F46E5" stroke="#312E81" strokeWidth="2.5" />
        <path d={`M -12 ${neckBottomY} L 0 ${neckBottomY + 14} L 12 ${neckBottomY}`} fill="#EEF2FF" stroke="#312E81" strokeWidth="1.8" strokeLinejoin="round" />

        {/* Neck & Un-squashed Circular Head */}
        <rect x="-8" y={headCenterY + headRadius - 4} width="16" height="12" fill="#FDBA74" />
        <circle cx="0" cy={headCenterY} r={headRadius} fill="#FDBA74" stroke="#EA580C" strokeWidth="2.5" />
        {/* Hair */}
        <path
          d={`M ${-headRadius} ${headCenterY - 4} Q 0 ${headCenterY - headRadius - 14} ${headRadius} ${headCenterY - 4} Q 10 ${headCenterY - 12} 0 ${headCenterY - 8} Q -12 ${headCenterY - 12} ${-headRadius} ${headCenterY - 4} Z`}
          fill="#1E293B"
        />
        {/* Smiling Face */}
        <circle cx="-9" cy={headCenterY} r="2.8" fill="#0F172A" />
        <circle cx="9" cy={headCenterY} r="2.8" fill="#0F172A" />
        <path d={`M -7 ${headCenterY + 8} Q 0 ${headCenterY + 15} 7 ${headCenterY + 8}`} fill="none" stroke="#9A3412" strokeWidth="2.4" strokeLinecap="round" />
      </g>

      {/* Sliding Red Height Caliper Arm Resting at Head Top */}
      <line x1="142" y1={headTopY} x2="322" y2={headTopY} stroke="#E11D48" strokeWidth="3.5" strokeDasharray="7 5" />
      <rect x="38" y={headTopY - 8} width="108" height="16" rx="5" fill="#E11D48" opacity="0.2" stroke="#E11D48" strokeWidth="2" />
      <circle cx="142" cy={headTopY} r="6" fill="#E11D48" stroke="#FFFFFF" strokeWidth="2" />

      {/* Live Height Badge Callout Beside Student */}
      <g transform={`translate(332, ${Math.max(46, headTopY - 10)})`}>
        <rect x="0" y="0" width="98" height="44" rx="10" fill="#FFFFFF" stroke="#E11D48" strokeWidth="2.5" />
        <text x="49" y="19" textAnchor="middle" fontSize="14.5" fontWeight="800" fill="#BE123C" style={{ fontVariantNumeric: 'tabular-nums' }}>
          {feet} ft {inches} in
        </text>
        <text x="49" y="36" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#047857" style={{ fontVariantNumeric: 'tabular-nums' }}>
          ≈ {Math.round(totalIn * 2.5)} cm
        </text>
      </g>

      {/* Vertical Total Height Span Note on Far Right */}
      <text x="424" y="314" textAnchor="end" fontSize="11" fontWeight="700" fill="#64748B">
        {tr(`Height on wall chart (${Math.round(totalPx)} px scale)`, 'दीवार स्केल पर ऊँचाई', 'દીવાલના માપ પર ઊંચાઈ')}
      </text>
    </svg>
  );
};

export const Page15: React.FC = () => {
  const { markCompleted, completeChapter } = useAppContext();
  const { tr, lang } = useI18n();

  const [currentSlide, setCurrentSlide] = useState(1);
  const [completedSlides, setCompletedSlides] = useState<number[]>([]);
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
  const totalIn = feet * 12 + inches;
  const filledCount = grid.flat().filter(Boolean).length;

  const markDone = (s: number) => setCompletedSlides((p) => (p.includes(s) ? p : [...p, s]));

  const selectSlide = (s: number) => {
    setCurrentSlide(s);
    setShowClue(false);
    setShowAnswer(false);
  };

  const handleReset = () => {
    setShowClue(false);
    setShowAnswer(false);
    if (currentSlide === 1) {
      setFeet(4);
      setInches(2);
      setGrid(makeInitialGrid());
      setSelectedCell([0, 2]);
      setSudokuChecked(false);
      setCompletedSlides([]);
    } else if (currentSlide === 2) {
      setFeet(4);
      setInches(2);
    } else if (currentSlide === 3) {
      setGrid(makeInitialGrid());
      setSelectedCell([0, 2]);
      setSudokuChecked(false);
      setCompletedSlides((p) => p.filter((s) => s !== 3));
    }
  };

  const handleAction = () => {
    if (currentSlide < TOTAL_SLIDES) {
      markDone(currentSlide);
      selectSlide(currentSlide + 1);
    } else {
      markDone(3);
      markCompleted('page-15');
      completeChapter();
    }
  };

  const handlePrevious = () => {
    if (currentSlide > 1) selectSlide(currentSlide - 1);
  };

  const placeSignAt = (r: number, c: number, sign: OpSign | null) => {
    if (FIXED_CLUES[`${r},${c}`]) return;
    setSudokuChecked(false);
    setGrid((prev) => prev.map((row, ri) => row.map((val, ci) => (ri === r && ci === c ? sign : val))));
  };

  const placeSign = (sign: OpSign) => {
    if (!selectedCell) return;
    placeSignAt(selectedCell[0], selectedCell[1], sign);
  };

  const clueText =
    currentSlide === 2
      ? '1 foot = 12 inches · 4 ft 2 in = 50 inches ≈ 125 cm'
      : tr('Top-left 2×2 box has ÷, +, × → the missing sign is –!', 'ऊपर-बाएँ 2×2 बॉक्स में ÷, +, × पहले से हैं → चौथा चिह्न – होगा!', 'ઉપર-ડાબા 2×2 બોક્સમાં ÷, +, × છે → ચોથું ચિહ્ન – આવશે!');

  const answerText =
    currentSlide === 2
      ? `${feet} ft ${inches} in = ${totalIn} in ≈ ${Math.round(totalIn * 2.5)} cm`
      : 'Row 1: ÷ + – × | Row 2: – × ÷ + | Row 3: × – + ÷ | Row 4: + ÷ × –';

  const feedback =
    currentSlide === 1
      ? tr('Measure your height in feet and inches, then solve the 4×4 Operation Sudoku!', 'फुट और इंच में अपनी लंबाई नापें, फिर 4×4 ऑपरेशन सुडोकू हल करें!', 'ફૂટ અને ઇંચમાં ઊંચાઈ માપો, પછી 4×4 ઓપરેશન સુડોકુ ઉકેલો!')
      : currentSlide === 2
        ? `${feet} ft ${inches} in = ${totalIn} inches (≈ ${Math.round(totalIn * 2.5)} cm)`
        : sudokuChecked
          ? sudokuSolved
            ? tr('Hurray! Operation Sudoku solved — tap Finish Chapter!', 'वाह! ऑपरेशन सुडोकू हल हो गया — अध्याय समाप्त करें दबाएँ!', 'વાહ! ઓપરેશન સુડોકુ ઉકેલાઈ ગયો — પ્રકરણ પૂર્ણ કરો દબાવો!')
            : tr('Red cells show a repeat — check rows, columns, and 2×2 boxes.', 'लाल खाने में चिह्न दोहराया गया है — पंक्ति, स्तंभ और 2×2 बॉक्स जाँचें।', 'લાલ ખાનામાં ચિહ્ન ફરી આવ્યું છે — હરોળ, સ્તંભ અને 2×2 બોક્સ તપાસો.')
          : tr('Fill every row, column, and 2×2 box with +, –, ×, ÷ once, then tap Check Sudoku.', 'हर पंक्ति, स्तंभ और 2×2 बॉक्स में +, –, ×, ÷ एक-एक बार भरें और जाँचें।', 'દરેક હરોળ, સ્તંભ અને 2×2 બોક્સમાં +, –, ×, ÷ એક-એક વાર ભરીને ચકાસો.');

  const mascotMood =
    currentSlide === 1
      ? 'wave'
      : currentSlide === 3 && sudokuChecked && sudokuSolved
        ? 'dance'
        : currentSlide === 3 && sudokuChecked && !sudokuSolved
          ? 'thinking'
          : currentSlide === 2
            ? 'happy'
            : 'curious';

  const feedbackTone =
    currentSlide === 3 && sudokuChecked
      ? sudokuSolved
        ? 'success'
        : 'error'
      : 'neutral';

  const actionLabel =
    currentSlide === 1
      ? tr('Start Activity', 'गतिविधि शुरू करें', 'પ્રવૃત્તિ શરૂ કરો')
      : currentSlide < TOTAL_SLIDES
        ? tr('Next Slide', 'अगली स्लाइड', 'આગળની સ્લાઇડ')
        : tr('Finish Chapter', 'अध्याय समाप्त करें', 'પ્રકરણ પૂર્ણ કરો');

  const signColors: Record<OpSign, string> = {
    '+': 'bg-sky-600 border-sky-700 text-white hover:bg-sky-700',
    '–': 'bg-rose-600 border-rose-700 text-white hover:bg-rose-700',
    '×': 'bg-violet-600 border-violet-700 text-white hover:bg-violet-700',
    '÷': 'bg-emerald-600 border-emerald-700 text-white hover:bg-emerald-700',
  };

  const signTextColors: Record<OpSign, string> = {
    '+': 'text-sky-700',
    '–': 'text-rose-700',
    '×': 'text-violet-700',
    '÷': 'text-emerald-700',
  };

  const topBarLabels =
    currentSlide === 2
      ? { section: 'Try This', part: 'Measure Your Height' }
      : currentSlide === 3
        ? { section: 'Let Us Play', part: '4×4 Operation Sudoku' }
        : { section: 'Try This & Let Us Play', part: 'Height & Sudoku' };

  return (
    <LessonStage>
      <LessonTopBar
        sectionLabel={topBarLabels.section}
        partLabel={topBarLabels.part}
        subtitle={tr('Book p. 69', 'पृष्ठ 69', 'પાનું 69')}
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
          imageSrc="/images/far-near-hero.jpg"
          imageAlt="Measure your height and 4x4 operation sudoku"
          headline={tr('Measure Height & Operation Sudoku!', 'लंबाई नापो और ऑपरेशन सुडोकू!', 'ઊંચાઈ માપો અને ઓપરેશન સુડોકુ!')}
          body={tr(
            'Measure your class height in feet and inches, then conquer the 4×4 +, –, ×, ÷ Sudoku puzzle!',
            'फुट और इंच में अपनी लंबाई नापें, और 4×4 +, –, ×, ÷ सुडोकू हल करें!',
            'ફૂટ અને ઇંચમાં ઊંચાઈ માપો, અને 4×4 +, –, ×, ÷ સુડોકુ ઉકેલો!'
          )}
          highlightNote="Height + 4×4 Sudoku"
        />
      )}

      {/* Slide 2: Classroom Dual-Scale Stadiometer */}
      {currentSlide === 2 && (
        <>
          <QuestionHeader>
            {tr('Measure Your Height: Pick feet and inches to read your height on the wall chart', 'अपनी लंबाई नापें: दीवार के स्केल पर अपनी ऊँचाई देखने के लिए फुट और इंच चुनें', 'તમારી ઊંચાઈ માપો: દીવાલના માપ પર ઊંચાઈ જોવા ફૂટ અને ઇંચ પસંદ કરો')}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex items-center justify-center px-6" data-no-tap="true">
            <div className="w-full max-w-[1060px] grid grid-cols-12 gap-8 items-center">
              <div className="col-span-6 flex items-center justify-center">
                <ClassroomStadiometerScene feet={feet} inches={inches} lang={lang} />
              </div>

              <div className="col-span-6 space-y-5 tabular-nums">
                <div className="text-sm font-semibold text-slate-600 border-b border-slate-200 pb-2">
                  1 foot = 12 inches · 1 inch ≈ 2.5 cm
                </div>

                <div className="space-y-2">
                  <div className="text-sm font-semibold text-slate-700">{tr('Choose Feet', 'फुट चुनें', 'ફૂટ પસંદ કરો')}</div>
                  <div className="flex flex-wrap gap-2.5">
                    {[3, 4, 5, 6].map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => {
                          setFeet(f);
                          if (f === 6) setInches(0);
                          markDone(2);
                        }}
                        className={`px-6 py-2.5 rounded-xl border-2 font-bold text-lg cursor-pointer transition-colors ${
                          feet === f
                            ? 'bg-blue-600 border-blue-700 text-white'
                            : 'bg-white border-slate-200 text-slate-800 hover:border-blue-400'
                        }`}
                      >
                        {f} ft
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-sm font-semibold text-slate-700">{tr('Choose Inches', 'इंच चुनें', 'ઇંચ પસંદ કરો')}</div>
                  <div className="grid grid-cols-6 gap-2">
                    {Array.from({ length: 12 }).map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        disabled={feet === 6 && idx > 0}
                        onClick={() => {
                          setInches(idx);
                          markDone(2);
                        }}
                        className={`py-2 rounded-xl border-2 font-bold text-sm cursor-pointer transition-colors ${
                          inches === idx
                            ? 'bg-blue-600 border-blue-700 text-white'
                            : feet === 6 && idx > 0
                              ? 'bg-slate-100 border-slate-200 text-slate-300 cursor-not-allowed'
                              : 'bg-white border-slate-200 text-slate-800 hover:border-blue-400'
                        }`}
                      >
                        {idx} in
                      </button>
                    ))}
                  </div>
                </div>

                {/* Clean Unboxed Typographic Conversion Readout */}
                <div className="pt-2 border-t border-slate-200 flex items-baseline gap-3 text-2xl font-extrabold text-slate-900">
                  <span>{feet} ft {inches} in</span>
                  <span className="text-slate-400">=</span>
                  <span className="text-indigo-700">{totalIn} in</span>
                  <span className="text-slate-400">≈</span>
                  <span className="text-emerald-700">{Math.round(totalIn * 2.5)} cm</span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Slide 3: Tactile 4x4 Operation Sudoku */}
      {currentSlide === 3 && (
        <>
          <QuestionHeader>
            {tr(
              'Let Us Play · 4×4 Operation Sudoku: Fill every row, column, and 2×2 box with +, –, ×, ÷ once',
              'आइए खेलें · 4×4 ऑपरेशन सुडोकू: हर पंक्ति, स्तंभ और 2×2 बॉक्स में +, –, ×, ÷ एक बार भरें',
              'ચાલો રમીએ · 4×4 ઓપરેશન સુડોકુ: દરેક હરોળ, સ્તંભ અને 2×2 બોક્સમાં +, –, ×, ÷ એક વાર ભરો'
            )}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex items-center justify-center px-6" data-no-tap="true">
            <div className="w-full max-w-[1040px] grid grid-cols-12 gap-10 items-center">
              {/* Left: Large Tactile Warm-Wood Puzzle Board */}
              <div className="col-span-6 flex flex-col items-center gap-3">
                <div className="p-4 rounded-3xl bg-amber-900 border-4 border-amber-950 shadow-sm">
                  <div className="grid grid-cols-4 gap-2">
                    {grid.map((row, r) =>
                      row.map((val, c) => {
                        const isFixed = !!FIXED_CLUES[`${r},${c}`];
                        const isSel = selectedCell?.[0] === r && selectedCell?.[1] === c;
                        const isPeerHighlight =
                          selectedCell &&
                          !isSel &&
                          (selectedCell[0] === r ||
                            selectedCell[1] === c ||
                            (Math.floor(selectedCell[0] / 2) === Math.floor(r / 2) &&
                              Math.floor(selectedCell[1] / 2) === Math.floor(c / 2)));
                        const isOver = dragOverCell === `${r},${c}`;
                        const conflict = hasCellConflict(grid, r, c);
                        const rightGap = c === 1 ? 'mr-2' : '';
                        const bottomGap = r === 1 ? 'mb-2' : '';
                        const quadTint =
                          (Math.floor(r / 2) + Math.floor(c / 2)) % 2 === 0 ? 'bg-amber-50' : 'bg-sky-50';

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
                            className={`relative w-[78px] h-[78px] rounded-2xl font-extrabold text-4xl flex items-center justify-center transition-colors select-none ${rightGap} ${bottomGap} ${
                              isFixed
                                ? 'bg-amber-300 text-amber-950 cursor-default border-b-4 border-amber-500'
                                : conflict
                                  ? 'bg-rose-100 text-rose-700 ring-4 ring-rose-500 cursor-pointer'
                                  : isOver
                                    ? 'bg-indigo-200 text-indigo-950 ring-4 ring-indigo-400 cursor-pointer'
                                    : isSel
                                      ? 'bg-indigo-600 text-white ring-4 ring-indigo-300 cursor-pointer'
                                      : isPeerHighlight
                                        ? `${quadTint} ring-2 ring-amber-400/70 cursor-pointer ${val ? signTextColors[val] : 'text-slate-900'}`
                                        : `${quadTint} hover:bg-indigo-100/70 cursor-pointer ${val ? signTextColors[val] : 'text-slate-900'}`
                            }`}
                          >
                            {isFixed && (
                              <>
                                <span aria-hidden="true" className="absolute top-1.5 left-1.5 w-1.5 h-1.5 rounded-full bg-amber-800/50" />
                                <span aria-hidden="true" className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-amber-800/50" />
                              </>
                            )}
                            {val ?? ''}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
                <span className="text-xs font-semibold text-slate-600 tabular-nums">
                  {tr('Filled:', 'भरे गए:', 'ભરાયેલા:')} {filledCount} / 16 · {tr('Tap a filled tile twice to clear it', 'साफ़ करने के लिए भरे खाने पर दो बार टैप करें', 'સાફ કરવા ભરેલા ખાના પર બે વાર ટૅપ કરો')}
                </span>
              </div>

              {/* Right: Clean Rules + Tactile Sign Tray + Controls */}
              <div className="col-span-6 flex flex-col gap-5">
                <div className="space-y-2 text-sm font-semibold text-slate-700 border-b border-slate-200 pb-3">
                  <div>1. {tr('Every Row (→) must have +, –, ×, ÷ once.', 'हर पंक्ति (→) में +, –, ×, ÷ एक-एक बार आए।', 'દરેક હરોળ (→) માં +, –, ×, ÷ એક-એક વાર આવે.')}</div>
                  <div>2. {tr('Every Column (↓) must have +, –, ×, ÷ once.', 'हर स्तंभ (↓) में +, –, ×, ÷ एक-एक बार आए।', 'દરેક સ્તંભ (↓) માં +, –, ×, ÷ એક-એક વાર આવે.')}</div>
                  <div>3. {tr('Every 2×2 Box must have +, –, ×, ÷ once.', 'हर 2×2 बॉक्स में +, –, ×, ÷ एक-एक बार आए।', 'દરેક 2×2 બોક્સમાં +, –, ×, ÷ એક-એક વાર આવે.')}</div>
                </div>

                <div className="space-y-2.5">
                  <div className="text-xs font-semibold text-slate-500">
                    {tr('Drag a tile onto the board (or tap a square + tap a tile)', 'टाइल को खींचकर बोर्ड पर रखें (या खाना चुनकर टैप करें)', 'ટાઇલને ખેંચીને બોર્ડ પર મૂકો (અથવા ખાનું પસંદ કરી ટૅપ કરો)')}
                  </div>
                  <div className="flex gap-3.5">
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
                        className={`w-16 h-16 rounded-2xl border-2 border-b-4 font-extrabold text-4xl cursor-grab active:cursor-grabbing transition-colors ${signColors[s]}`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSudokuChecked(true);
                      if (isValidGrid(grid)) {
                        markDone(3);
                        markCompleted('page-15');
                      }
                    }}
                    className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold cursor-pointer inline-flex items-center gap-1.5 transition-colors"
                  >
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
                    className="px-5 py-2.5 rounded-xl bg-amber-100 hover:bg-amber-200/80 border border-amber-300 text-amber-950 font-semibold cursor-pointer transition-colors"
                  >
                    {tr('Hint (+1 Tile)', 'संकेत (+1 चिह्न)', 'હિન્ટ (+1 ચિહ્ન)')}
                  </button>
                  {sudokuChecked && sudokuSolved && (
                    <motion.span initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} className="text-sm font-bold text-emerald-700 inline-flex items-center gap-1">
                      <Check size={16} /> {tr('Solved!', 'हल हो गया!', 'ઉકેલાઈ ગયું!')}
                    </motion.span>
                  )}
                </div>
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
