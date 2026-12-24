import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Check, X } from 'lucide-react';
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
// Slide 2: Saji's Walk Story (Morning 3 km 450 m + Evening 4 km 650 m — Why 1,000 m = 1 km matters!)
// Slide 3: Two Smart Methods to Add 3 km 450 m + 4 km 650 m (Visual Regrouping + Column Addition)
// Slide 4: Solve Saji's Total Walk Distance MCQ
const TOTAL_SLIDES = 4;

const SAJI_OPTIONS = ['7 km 100 m', '8 km 100 m', '7 km 900 m', '8 km 10 m'];

/** Large Scenic Morning & Evening Walking Path Graphic (Zero Emojis) */
const SajiWalkRouteScene: React.FC<{ solved: boolean; showCarryHint?: boolean }> = ({
  solved,
  showCarryHint = false,
}) => {
  return (
    <svg viewBox="0 0 920 215" className="w-full max-w-[1020px] h-auto select-none">
      <defs>
        <linearGradient id="morningPath" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
        <linearGradient id="eveningPath" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#4F46E5" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>

      {/* Distance Arc Annotations Above Path */}
      <path d="M 70 96 Q 245 36 420 96" fill="none" stroke="#F59E0B" strokeWidth="2.5" strokeDasharray="6 5" />
      <text x="245" y="54" textAnchor="middle" fontSize="18" fontWeight="800" fill="#B45309" style={{ fontVariantNumeric: 'tabular-nums' }}>
        3 km 450 m
      </text>

      <path d="M 432 96 Q 641 36 850 96" fill="none" stroke="#4F46E5" strokeWidth="2.5" strokeDasharray="6 5" />
      <text x="641" y="54" textAnchor="middle" fontSize="18" fontWeight="800" fill="#3730A3" style={{ fontVariantNumeric: 'tabular-nums' }}>
        4 km 650 m
      </text>

      {/* Morning Vector Rising Sun Icon */}
      <g transform="translate(152, 48)">
        <circle cx="0" cy="0" r="10" fill="#FBBF24" stroke="#D97706" strokeWidth="2" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <line
            key={deg}
            x1="0"
            y1="-14"
            x2="0"
            y2="-18"
            stroke="#D97706"
            strokeWidth="2"
            strokeLinecap="round"
            transform={`rotate(${deg})`}
          />
        ))}
      </g>

      {/* Evening Vector Crescent Moon Icon */}
      <g transform="translate(546, 48)">
        <path d="M 4 -11 A 11 11 0 1 0 12 6 A 8.5 8.5 0 1 1 4 -11 Z" fill="#6366F1" />
        <circle cx="11" cy="-8" r="2" fill="#818CF8" />
        <circle cx="-12" cy="-6" r="1.5" fill="#818CF8" />
      </g>

      {/* Soft Turf Track Base */}
      <rect x="44" y="106" width="832" height="28" rx="14" fill="#E2E8F0" />

      {/* Morning Walk Segment */}
      <rect x="48" y="110" width="372" height="20" rx="10" fill="url(#morningPath)" />

      {/* Evening Walk Segment */}
      <rect x="424" y="110" width="448" height="20" rx="10" fill="url(#eveningPath)" />

      {/* Start, Midpoint & Finish Milestones */}
      <circle cx="64" cy="120" r="11" fill="#0F172A" stroke="#FFFFFF" strokeWidth="3" />
      <circle cx="422" cy="120" r="11" fill="#FFFFFF" stroke="#D97706" strokeWidth="4" />
      <circle cx="856" cy="120" r="12" fill="#059669" stroke="#FFFFFF" strokeWidth="3" />

      {/* Clean Unboxed Footnotes */}
      <text x="64" y="160" textAnchor="start" fontSize="14" fontWeight="700" fill="#475569" style={{ fontVariantNumeric: 'tabular-nums' }}>
        0 km
      </text>
      <text x="422" y="160" textAnchor="middle" fontSize="14" fontWeight="700" fill="#B45309">
        Morning End
      </text>
      <text x="856" y="160" textAnchor="end" fontSize="15" fontWeight="800" fill={solved ? '#047857' : '#334155'} style={{ fontVariantNumeric: 'tabular-nums' }}>
        {solved ? 'Total: 8 km 100 m' : 'Total: ? km ? m'}
      </text>

      {/* Total Span Summary */}
      <text x="460" y="198" textAnchor="middle" fontSize="20" fontWeight="800" fill={solved ? '#047857' : '#0F172A'} style={{ fontVariantNumeric: 'tabular-nums' }}>
        {showCarryHint
          ? 'Notice: 450 m + 650 m = 1,100 m (more than 1 km = 1,000 m!)'
          : `3 km 450 m + 4 km 650 m = ${solved ? '8 km 100 m' : '?'}`}
      </text>
    </svg>
  );
};

export const Page10: React.FC = () => {
  const { nextTopic, markCompleted } = useAppContext();
  const { tr } = useI18n();

  const [currentSlide, setCurrentSlide] = useState(1);
  const [completedSlides, setCompletedSlides] = useState<number[]>([]);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const [methodTab, setMethodTab] = useState<'like' | 'convert'>('like');
  const [sajiPick, setSajiPick] = useState<string | null>(null);

  const sajiOk = sajiPick === '8 km 100 m';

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
      setMethodTab('like');
      setSajiPick(null);
      setCompletedSlides([]);
    } else if (currentSlide === 3) {
      setMethodTab('like');
    } else if (currentSlide === 4) {
      setSajiPick(null);
      setCompletedSlides((p) => p.filter((s) => s !== 4));
    }
  };

  const handleAction = () => {
    if (currentSlide < TOTAL_SLIDES) {
      markDone(currentSlide);
      selectSlide(currentSlide + 1);
    } else {
      markDone(4);
      markCompleted('page-10');
      nextTopic();
    }
  };

  const handlePrevious = () => {
    if (currentSlide > 1) selectSlide(currentSlide - 1);
  };

  const clueText = tr(
    '450 m + 650 m = 1,100 m = 1 km 100 m, and 3 km + 4 km = 7 km.',
    '450 m + 650 m = 1,100 m = 1 km 100 m, और 3 km + 4 km = 7 km।',
    '450 m + 650 m = 1,100 m = 1 km 100 m, અને 3 km + 4 km = 7 km.'
  );

  const answerText = '3 km 450 m + 4 km 650 m = 8 km 100 m (8,100 m)';

  const feedback =
    currentSlide === 1
      ? tr('Help Saji add his morning and evening walks using two easy methods!', 'साजी की सुबह और शाम की कुल सैर दो आसान तरीकों से जोड़ें!', 'સાજીની સવાર-સાંજની કુલ ચાલ બે સરળ રીતોથી ઉમેરો!')
      : currentSlide === 2
        ? tr('450 m + 650 m makes 1,100 m — that is 1 full km plus 100 m left over!', '450 m + 650 m मिलकर 1,100 m बनाते हैं — यानी 1 पूरा km और 100 m!', '450 m + 650 m મળીને 1,100 m થાય — એટલે 1 આખો km અને 100 m!')
        : currentSlide === 3
          ? tr('Switch tabs to compare adding like units vs. converting all to metres.', 'समान इकाइयाँ जोड़ने और मीटर में बदलने के तरीकों की तुलना करें।', 'સરખા એકમો ઉમેરવાની અને મીટરમાં ફેરવવાની રીતોની સરખામણી કરો.')
          : sajiOk
            ? '450 m + 650 m = 1,100 m = 1 km 100 m → 8 km 100 m!'
            : sajiPick
              ? tr('Remember: 450 m + 650 m = 1,100 m = 1 km 100 m.', 'याद रखें: 450 m + 650 m = 1,100 m = 1 km 100 m।', 'યાદ રાખો: 450 m + 650 m = 1,100 m = 1 km 100 m.')
              : tr('Select Saji’s total walking distance.', 'साजी की कुल पैदल दूरी चुनें।', 'સાજીનું કુલ ચાલેલું અંતર પસંદ કરો.');

  const mascotMood =
    currentSlide === 1
      ? 'wave'
      : currentSlide === 4 && sajiOk
        ? 'dance'
        : currentSlide === 4 && sajiPick
          ? 'thinking'
          : currentSlide === 3
            ? 'happy'
            : 'curious';

  const feedbackTone =
    currentSlide === 4 && sajiOk
      ? 'success'
      : currentSlide === 4 && sajiPick && !sajiOk
        ? 'error'
        : 'neutral';

  const actionLabel =
    currentSlide === 1
      ? tr('Start Activity', 'गतिविधि शुरू करें', 'પ્રવૃત્તિ શરૂ કરો')
      : currentSlide < TOTAL_SLIDES
        ? tr('Next Slide', 'अगली स्लाइड', 'આગળની સ્લાઇડ')
        : tr('Next Page', 'अगला पृष्ठ', 'આગળનું પાનું');

  return (
    <LessonStage>
      <LessonTopBar
        sectionLabel="Adding & Subtracting"
        partLabel="Add Lengths"
        subtitle={tr('Book p. 64', 'पृष्ठ 64', 'પાનું 64')}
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
          imageSrc="/images/km-race-track.jpg"
          imageAlt="Saji morning and evening walk"
          headline={tr('Adding Lengths: Saji’s Walk!', 'लंबाई जोड़ना: साजी की सैर!', 'લંબાઈનો સરવાળો: સાજીની ચાલ!')}
          body={tr(
            'Saji walked 3 km 450 m in the morning and 4 km 650 m in the evening. Learn how to add km and m using two smart methods!',
            'साजी सुबह 3 km 450 m और शाम को 4 km 650 m चला। दो आसान तरीकों से km और m जोड़ना सीखें!',
            'સાજી સવારે 3 km 450 m અને સાંજે 4 km 650 m ચાલ્યો. બે સરળ રીતોથી km અને m ઉમેરતા શીખો!'
          )}
          highlightNote="3 km 450 m + 4 km 650 m"
        />
      )}

      {/* Slide 2: Saji's Walk Story & Why 1,000 m = 1 km Carry Happens */}
      {currentSlide === 2 && (
        <>
          <QuestionHeader>
            {tr(
              'Saji’s Walk: Morning 3 km 450 m + Evening 4 km 650 m — Why do the extra metres make 1 km?',
              'साजी की सैर: सुबह 3 km 450 m + शाम 4 km 650 m — अतिरिक्त मीटर मिलकर 1 km कैसे बनाते हैं?',
              'સાજીની ચાલ: સવાર 3 km 450 m + સાંજ 4 km 650 m — વધારાના મીટર 1 km કેવી રીતે બનાવે છે?'
            )}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-6 px-6" data-no-tap="true">
            <SajiWalkRouteScene solved={false} showCarryHint />
          </div>
        </>
      )}

      {/* Slide 3: Two Smart Methods to Add */}
      {currentSlide === 3 && (
        <>
          <QuestionHeader>
            {tr(
              'Adding Lengths · Two Smart Methods: Saji walked 3 km 450 m in the morning and 4 km 650 m in the evening',
              'लंबाई जोड़ना · दो तरीके: साजी सुबह 3 km 450 m और शाम को 4 km 650 m चला',
              'લંબાઈ ઉમેરવાની બે રીતો: સાજી સવારે 3 km 450 m અને સાંજે 4 km 650 m ચાલ્યો'
            )}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-6 px-6" data-no-tap="true">
            <div className="flex items-center justify-center gap-8 border-b border-slate-200/90">
              <button
                type="button"
                onClick={() => setMethodTab('like')}
                className={`pb-2.5 text-base font-semibold border-b-2 -mb-px cursor-pointer transition-colors ${
                  methodTab === 'like'
                    ? 'border-blue-600 text-blue-700'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                {tr('Method 1: Add Similar Units (km & m)', 'तरीका 1: समान इकाइयाँ जोड़ें (km व m)', 'રીત 1: સરખા એકમો ઉમેરો (km અને m)')}
              </button>
              <button
                type="button"
                onClick={() => setMethodTab('convert')}
                className={`pb-2.5 text-base font-semibold border-b-2 -mb-px cursor-pointer transition-colors ${
                  methodTab === 'convert'
                    ? 'border-blue-600 text-blue-700'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                {tr('Method 2: Convert All to Metres (m)', 'तरीका 2: सबको मीटर (m) में बदलें', 'રીત 2: બધું મીટર (m) માં ફેરવો')}
              </button>
            </div>

            {methodTab === 'like' ? (
              <motion.div
                key="like"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-[1040px] grid grid-cols-12 gap-8 items-center tabular-nums"
              >
                <div className="col-span-5 flex flex-col items-center">
                  <div className="w-full max-w-[300px] grid grid-cols-3 gap-2 text-center">
                    <div />
                    <div className="text-xs font-bold text-sky-700">km</div>
                    <div className="text-xs font-bold text-amber-700">m</div>

                    <div />
                    <div className="text-sm font-extrabold text-emerald-600">+1 carry</div>
                    <div />

                    <div />
                    <div className="text-3xl font-bold text-slate-900 py-1">3</div>
                    <div className="text-3xl font-bold text-slate-900 py-1">450</div>

                    <div className="text-3xl font-bold text-slate-500 py-1">+</div>
                    <div className="text-3xl font-bold text-slate-900 py-1">4</div>
                    <div className="text-3xl font-bold text-slate-900 py-1">650</div>

                    <div className="col-span-3 h-[2.5px] bg-slate-800 rounded-full my-1" />

                    <div />
                    <div className="text-3xl font-bold text-emerald-700 py-1">8</div>
                    <div className="text-3xl font-bold text-emerald-700 py-1">100</div>
                  </div>
                </div>

                <div className="col-span-7 flex flex-col gap-4">
                  <svg viewBox="0 0 540 165" className="w-full h-auto select-none">
                    <text x="10" y="24" fontSize="14" fontWeight="700" fill="#475569">
                      1. {tr('Add metres first:', 'पहले मीटर जोड़ें:', 'પહેલાં મીટર ઉમેરો:')} 450 m + 650 m = 1,100 m
                    </text>
                    <rect x="10" y="38" width="205" height="32" rx="8" fill="#F59E0B" />
                    <text x="112" y="59" textAnchor="middle" fontSize="13" fontWeight="800" fill="#FFFFFF">450 m</text>
                    <rect x="219" y="38" width="295" height="32" rx="8" fill="#4F46E5" />
                    <text x="366" y="59" textAnchor="middle" fontSize="13" fontWeight="800" fill="#FFFFFF">650 m</text>

                    <path d="M 10 80 L 10 88 L 466 88 L 466 80" fill="none" stroke="#059669" strokeWidth="2.5" />
                    <text x="238" y="106" textAnchor="middle" fontSize="14" fontWeight="800" fill="#047857">
                      1,000 m = 1 km (carry to km!)
                    </text>
                    <text x="490" y="106" textAnchor="middle" fontSize="14" fontWeight="800" fill="#B45309">
                      + 100 m
                    </text>

                    <text x="10" y="144" fontSize="18" fontWeight="800" fill="#065F46">
                      2. {tr('Total:', 'कुल:', 'કુલ:')} 3 km + 4 km + 1 km 100 m = 8 km 100 m
                    </text>
                  </svg>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="convert"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-[1040px] grid grid-cols-12 gap-8 items-center tabular-nums"
              >
                <div className="col-span-5 flex flex-col items-center">
                  <div className="w-full max-w-[300px] grid grid-cols-5 gap-1 text-center">
                    <div />
                    <div className="text-xs font-bold text-slate-400">Th</div>
                    <div className="text-xs font-bold text-slate-400">H</div>
                    <div className="text-xs font-bold text-slate-400">T</div>
                    <div className="text-xs font-bold text-slate-400">O</div>

                    <div />
                    <div className="text-sm font-bold text-blue-600">1</div>
                    <div className="text-sm font-bold text-blue-600">1</div>
                    <div />
                    <div />

                    <div />
                    <div className="text-3xl font-bold text-slate-900 py-1">3</div>
                    <div className="text-3xl font-bold text-slate-900 py-1">4</div>
                    <div className="text-3xl font-bold text-slate-900 py-1">5</div>
                    <div className="text-3xl font-bold text-slate-900 py-1">0</div>

                    <div className="text-3xl font-bold text-slate-500 py-1">+</div>
                    <div className="text-3xl font-bold text-slate-900 py-1">4</div>
                    <div className="text-3xl font-bold text-slate-900 py-1">6</div>
                    <div className="text-3xl font-bold text-slate-900 py-1">5</div>
                    <div className="text-3xl font-bold text-slate-900 py-1">0</div>

                    <div className="col-span-5 h-[2.5px] bg-slate-800 rounded-full my-1" />

                    <div className="text-xs font-bold text-slate-400 self-center">m</div>
                    <div className="text-3xl font-bold text-emerald-700 py-1">8</div>
                    <div className="text-3xl font-bold text-emerald-700 py-1">1</div>
                    <div className="text-3xl font-bold text-emerald-700 py-1">0</div>
                    <div className="text-3xl font-bold text-emerald-700 py-1">0</div>
                  </div>
                </div>

                <div className="col-span-7 flex flex-col gap-3.5 text-lg font-semibold text-slate-800">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                    <span>Morning (3 km 450 m)</span>
                    <span className="text-amber-700 font-bold">3,000 m + 450 m = 3,450 m</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                    <span>Evening (4 km 650 m)</span>
                    <span className="text-indigo-700 font-bold">4,000 m + 650 m = 4,650 m</span>
                  </div>
                  <div className="text-2xl font-bold text-emerald-700 pt-1">
                    8,100 m = 8,000 m + 100 m = 8 km 100 m
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </>
      )}

      {/* Slide 4: Final Saji Distance MCQ */}
      {currentSlide === 4 && (
        <>
          <QuestionHeader>
            {tr(
              'Morning: 3 km 450 m + Evening: 4 km 650 m. How far did Saji walk in total?',
              'सुबह: 3 km 450 m + शाम: 4 km 650 m। साजी कुल कितना चला?',
              'સવારે: 3 km 450 m + સાંજે: 4 km 650 m. સાજી કુલ કેટલું ચાલ્યો?'
            )}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-5 px-6" data-no-tap="true">
            <SajiWalkRouteScene solved={sajiOk} />

            <div className="w-full max-w-4xl grid grid-cols-4 gap-4 tabular-nums">
              {SAJI_OPTIONS.map((opt) => {
                const isPicked = sajiPick === opt;
                const isCorrect = opt === '8 km 100 m';
                let style = 'bg-white border-slate-200 text-slate-900 hover:border-blue-400 hover:bg-blue-50/50';
                if (isPicked && isCorrect) style = 'bg-emerald-500 border-emerald-600 text-white';
                else if (isPicked && !isCorrect) style = 'bg-rose-500 border-rose-600 text-white';

                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setSajiPick(opt);
                      if (isCorrect) {
                        markDone(4);
                        markCompleted('page-10');
                      }
                    }}
                    className={`py-4 px-5 rounded-2xl border-2 font-bold text-xl cursor-pointer transition-colors flex items-center justify-between ${style}`}
                  >
                    <span>{opt}</span>
                    {isPicked && isCorrect && <Check size={19} />}
                    {isPicked && !isCorrect && <X size={19} />}
                  </button>
                );
              })}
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
