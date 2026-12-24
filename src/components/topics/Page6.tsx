import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Check, Droplets, Flag, Plus, RotateCcw, Users, X } from 'lucide-react';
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
// Slide 2: Convert 3 km -> 3,000 m (Interactive 3-Part Race Track Splitter)
// Slide 3: Q1 Water Stations every 500 m -> 6 stations (500..3,000 m)
// Slide 4: Q2 Children every 300 m -> 10 children (300..3,000 m)
// Slide 5: Q3 Red & Blue Flags every 50 m -> 30 Red & 30 Blue flags (60 total)
const TOTAL_SLIDES = 5;

/** Clean Vector Stadium Race Track for 3,000 m (3 km) with Water Booths or Child Volunteers. */
const RaceTrackItemsVisual: React.FC<{
  mode: 'water' | 'child';
  interval: number;
  maxItems: number;
  count: number;
  onSelectCount: (n: number) => void;
}> = ({ mode, interval, maxItems, count, onSelectCount }) => {
  const startX = 64;
  const endX = 876;
  const span = endX - startX; // 812px representing 3,000 m
  const allPositions = Array.from({ length: maxItems }, (_, i) => (i + 1) * interval);
  const trackY = 114;
  const trackH = 44;

  return (
    <svg viewBox="0 0 960 206" className="w-full h-auto select-none">
      <defs>
        <clipPath id={`trackClip-${mode}`}>
          <rect x="32" y={trackY} width="896" height={trackH} rx="22" />
        </clipPath>
        <linearGradient id={`trackGrad-${mode}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F97316" />
          <stop offset="55%" stopColor="#EA580C" />
          <stop offset="100%" stopColor="#C2410C" />
        </linearGradient>
      </defs>

      {/* Subtle Stadium Grass Verge Behind & Beneath Track */}
      <rect x="20" y={trackY + 26} width="920" height="44" rx="16" fill="#DCFCE7" />
      <line x1="28" y1={trackY + 70} x2="932" y2={trackY + 70} stroke="#86EFAC" strokeWidth="1.5" strokeLinecap="round" />

      {/* Clay Stadium Running Track (Cleanly Clipped Gradient + Lane Lines) */}
      <g clipPath={`url(#trackClip-${mode})`}>
        <rect x="32" y={trackY} width="896" height={trackH} fill={`url(#trackGrad-${mode})`} />
        <rect x="32" y={trackY} width="896" height="14" fill="#FB923C" opacity="0.35" />
        <line x1="32" y1={trackY + 6} x2="928" y2={trackY + 6} stroke="#FED7AA" strokeWidth="1.2" opacity="0.7" />
        <line x1="32" y1={trackY + trackH - 6} x2="928" y2={trackY + trackH - 6} stroke="#FED7AA" strokeWidth="1.2" opacity="0.7" />
      </g>

      {/* White Dashed Center Lane Line */}
      <line
        x1={startX}
        y1={trackY + trackH / 2}
        x2={endX}
        y2={trackY + trackH / 2}
        stroke="#FFF7ED"
        strokeWidth="2.5"
        strokeDasharray="12 10"
        strokeLinecap="round"
      />

      {/* Start Line (0 m) */}
      <g transform={`translate(${startX}, ${trackY})`}>
        <line x1="0" y1="0" x2="0" y2={trackH} stroke="#FFFFFF" strokeWidth="3" />
        <text
          x="0"
          y={trackH + 24}
          textAnchor="middle"
          fontSize="12.5"
          fontWeight="700"
          fill="#475569"
          style={{ fontVariantNumeric: 'tabular-nums' }}
        >
          0 m
        </text>
      </g>

      {/* Checkered Finish Post (offset cleanly right of 3,000 m so items at 3,000 m never collide) */}
      <g transform={`translate(${endX + 28}, ${trackY - 40})`}>
        <line x1="0" y1="0" x2="0" y2={trackH + 40} stroke="#334155" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="1" y="2" width="24" height="16" rx="2" fill="#0F172A" />
        <rect x="3" y="4" width="5" height="6" fill="#FFFFFF" />
        <rect x="13" y="4" width="5" height="6" fill="#FFFFFF" />
        <rect x="8" y="10" width="5" height="6" fill="#FFFFFF" />
        <rect x="18" y="10" width="5" height="6" fill="#FFFFFF" />
      </g>

      {/* Interval Ticks + Water Booths / Child Volunteers */}
      {allPositions.map((pos, idx) => {
        const x = startX + (pos / 3000) * span;
        const active = idx < count;
        const isLast = pos === 3000;

        return (
          <g
            key={pos}
            transform={`translate(${x}, 0)`}
            onClick={() => onSelectCount(idx + 1)}
            className="cursor-pointer"
          >
            {/* Invisible Hit Target for Easy Clicking */}
            <rect x="-24" y="40" width="48" height="145" fill="transparent" />

            {/* Track Divider Tick */}
            <line
              x1="0"
              y1={trackY}
              x2="0"
              y2={trackY + trackH}
              stroke="#FFFFFF"
              strokeWidth={isLast ? '3' : '2'}
              opacity={active ? '0.95' : '0.45'}
            />

            {/* Grounded Shadow Ellipse on Track Apron when Active */}
            {active && (
              <ellipse cx="0" cy={trackY + 2} rx={mode === 'water' ? 17 : 12} ry="3.5" fill="#9A3412" opacity="0.32" />
            )}

            {/* Unplaced Ghost Slot Indicator */}
            {!active && (
              <g transform={`translate(0, ${trackY - 26})`}>
                <circle
                  cx="0"
                  cy="0"
                  r="13"
                  fill="rgba(255,255,255,0.85)"
                  stroke="#94A3B8"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                />
                <line x1="-4.5" y1="0" x2="4.5" y2="0" stroke="#64748B" strokeWidth="1.8" strokeLinecap="round" />
                <line x1="0" y1="-4.5" x2="0" y2="4.5" stroke="#64748B" strokeWidth="1.8" strokeLinecap="round" />
              </g>
            )}

            {/* Active Water Station Booth (Parent <g> handles SVG position; inner <motion.g> animates opacity/offset safely) */}
            {active && mode === 'water' && (
              <g transform={`translate(0, ${trackY})`}>
                <motion.g
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {/* Table Legs */}
                  <line x1="-13" y1="-16" x2="-13" y2="1" stroke="#0369A1" strokeWidth="3.5" strokeLinecap="round" />
                  <line x1="13" y1="-16" x2="13" y2="1" stroke="#0369A1" strokeWidth="3.5" strokeLinecap="round" />
                  {/* Booth Countertop */}
                  <rect x="-18" y="-21" width="36" height="7" rx="2.5" fill="#0284C7" />
                  <rect x="-17" y="-21" width="34" height="2.5" rx="1" fill="#38BDF8" opacity="0.6" />
                  {/* Paper Cup on Counter */}
                  <polygon points="8,-21 14,-21 13,-28 9,-28" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.2" />
                  {/* Water Cooler Jug */}
                  <rect x="-12" y="-47" width="18" height="26" rx="4" fill="#38BDF8" stroke="#0284C7" strokeWidth="2" />
                  <rect x="-7" y="-52" width="8" height="5" rx="1.5" fill="#0369A1" />
                  {/* Spigot */}
                  <rect x="-16" y="-29" width="4" height="3" rx="1" fill="#0F172A" />
                  {/* White Water Drop Emblem */}
                  <path d="M -3 -40 C 1 -35 1 -30 -3 -30 C -7 -30 -7 -35 -3 -40 Z" fill="#FFFFFF" opacity="0.95" />
                </motion.g>
              </g>
            )}

            {/* Active Child Volunteer Directing Runners (Cleanly Positioned Right Above Track Curb) */}
            {active && mode === 'child' && (
              <g transform={`translate(0, ${trackY})`}>
                <motion.g
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {/* Sneakers */}
                  <ellipse cx="-5.5" cy="1" rx="4" ry="2.2" fill="#0F172A" />
                  <ellipse cx="5.5" cy="1" rx="4" ry="2.2" fill="#0F172A" />
                  {/* Legs */}
                  <line x1="-3.5" y1="-16" x2="-5" y2="0" stroke="#1E3A8A" strokeWidth="4.2" strokeLinecap="round" />
                  <line x1="3.5" y1="-16" x2="5" y2="0" stroke="#1E3A8A" strokeWidth="4.2" strokeLinecap="round" />
                  {/* Left Arm */}
                  <line x1="-8" y1="-31" x2="-12" y2="-20" stroke="#FDBA74" strokeWidth="3.2" strokeLinecap="round" />
                  {/* Right Arm Holding Flag */}
                  <line x1="7" y1="-31" x2="14" y2="-35" stroke="#FDBA74" strokeWidth="3.2" strokeLinecap="round" />
                  {/* Track Jersey */}
                  <rect x="-8" y="-34" width="16" height="20" rx="5" fill="#F59E0B" stroke="#D97706" strokeWidth="1.2" />
                  {/* Bib Number */}
                  <rect x="-5" y="-29" width="10" height="8" rx="1.5" fill="#FFFFFF" />
                  <text
                    x="0"
                    y="-22.8"
                    textAnchor="middle"
                    fontSize="6.5"
                    fontWeight="800"
                    fill="#1E293B"
                    style={{ fontVariantNumeric: 'tabular-nums' }}
                  >
                    {idx + 1}
                  </text>
                  {/* Green Direction Pennant */}
                  <line x1="14" y1="-48" x2="14" y2="-24" stroke="#334155" strokeWidth="2" strokeLinecap="round" />
                  <polygon points="14,-48 25,-43 14,-38" fill="#16A34A" />
                  {/* Head & Hair */}
                  <circle cx="0" cy="-43" r="8" fill="#FDBA74" />
                  <path d="M -8 -44 C -8 -52 8 -52 8 -44 Z" fill="#1E293B" />
                  <circle cx="-2.5" cy="-42.5" r="1" fill="#0F172A" />
                  <circle cx="2.5" cy="-42.5" r="1" fill="#0F172A" />
                </motion.g>
              </g>
            )}

            {/* Clean Unboxed Metre Readout Below */}
            <text
              x="0"
              y={trackY + trackH + 24}
              textAnchor="middle"
              fontSize={maxItems > 6 ? '11.5' : '12.5'}
              fontWeight={active ? '700' : '500'}
              fill={active ? '#0F172A' : '#64748B'}
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {pos.toLocaleString()} m
            </text>
          </g>
        );
      })}
    </svg>
  );
};

/** Clean Track Zoom & 3,000 m Repeating Pattern Visual for Slide 5 (Alternating Flags every 50 m). */
const AlternatingFlagsVisual: React.FC<{ lang: 'en' | 'hi' | 'gu' }> = ({ lang }) => {
  const tr = (en: string, hi: string, gu: string) =>
    lang === 'hi' ? hi : lang === 'gu' ? gu : en;

  const zoomFlags = [
    { dist: '0 m', type: 'start' as const, x: 80 },
    { dist: '50 m', type: 'red' as const, x: 210 },
    { dist: '100 m', type: 'blue' as const, x: 340 },
    { dist: '150 m', type: 'red' as const, x: 470 },
    { dist: '200 m', type: 'blue' as const, x: 600 },
    { dist: '250 m', type: 'red' as const, x: 730 },
    { dist: '300 m', type: 'blue' as const, x: 860 },
  ];

  return (
    <div className="w-full max-w-[1060px] flex flex-col gap-3 select-none">
      {/* Zoomed-in 0 m – 300 m Track Pattern */}
      <svg viewBox="0 0 940 165" className="w-full h-auto">
        <defs>
          <clipPath id="flagTrackClip">
            <rect x="30" y="82" width="880" height="32" rx="16" />
          </clipPath>
          <linearGradient id="flagTrackGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#C2410C" />
          </linearGradient>
        </defs>

        {/* Turf Underlay */}
        <rect x="20" y="100" width="900" height="24" rx="12" fill="#DCFCE7" />

        {/* Clipped Stadium Track Strip */}
        <g clipPath="url(#flagTrackClip)">
          <rect x="30" y="82" width="880" height="32" fill="url(#flagTrackGrad)" />
          <line x1="30" y1="98" x2="910" y2="98" stroke="#FFF7ED" strokeWidth="2" strokeDasharray="10 8" />
        </g>

        {/* 100 m Grouping Brackets showing "1 Red + 1 Blue" per 100 m */}
        {[
          { x1: 155, x2: 375, label: `100 m = 1 ${tr('Red', 'लाल', 'લાલ')} + 1 ${tr('Blue', 'नीला', 'વાદળી')}` },
          { x1: 415, x2: 635, label: `100 m = 1 ${tr('Red', 'लाल', 'લાલ')} + 1 ${tr('Blue', 'नीला', 'વાદળી')}` },
          { x1: 675, x2: 895, label: `100 m = 1 ${tr('Red', 'लाल', 'લાલ')} + 1 ${tr('Blue', 'नीला', 'વાદળી')}` },
        ].map((grp, i) => (
          <g key={i}>
            <path
              d={`M ${grp.x1} 138 L ${grp.x1} 145 L ${grp.x2} 145 L ${grp.x2} 138`}
              fill="none"
              stroke="#64748B"
              strokeWidth="1.5"
            />
            <text
              x={(grp.x1 + grp.x2) / 2}
              y="160"
              textAnchor="middle"
              fontSize="12"
              fontWeight="600"
              fill="#334155"
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {grp.label}
            </text>
          </g>
        ))}

        {/* Alternating Red & Blue SVG Flags */}
        {zoomFlags.map((f) => (
          <g key={f.dist} transform={`translate(${f.x}, 0)`}>
            <line x1="0" y1="26" x2="0" y2="114" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="0" y1="82" x2="0" y2="114" stroke="#FFFFFF" strokeWidth="2" opacity="0.85" />
            {f.type === 'start' ? (
              <g transform="translate(1, 26)">
                <rect x="0" y="0" width="24" height="16" rx="2" fill="#0F172A" />
                <rect x="2" y="2" width="5" height="6" fill="#FFFFFF" />
                <rect x="12" y="2" width="5" height="6" fill="#FFFFFF" />
                <rect x="7" y="8" width="5" height="6" fill="#FFFFFF" />
                <rect x="17" y="8" width="5" height="6" fill="#FFFFFF" />
              </g>
            ) : f.type === 'red' ? (
              <path d="M 1 26 L 34 36 L 1 46 Z" fill="#E11D48" />
            ) : (
              <path d="M 1 26 L 34 36 L 1 46 Z" fill="#2563EB" />
            )}
            <text
              x="0"
              y="132"
              textAnchor="middle"
              fontSize="12.5"
              fontWeight="700"
              fill={f.type === 'red' ? '#BE123C' : f.type === 'blue' ? '#1D4ED8' : '#334155'}
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {f.dist}
            </text>
          </g>
        ))}
      </svg>

      {/* Full 3,000 m Repeating Pattern Summary Bar (30 × 100 m blocks) */}
      <div className="flex flex-col gap-1.5 px-2">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600 tabular-nums">
          <span>0 m</span>
          <span>
            {tr(
              '30 blocks of 100 m = 3,000 m total',
              '100 m के 30 हिस्से = कुल 3,000 m',
              '100 m ના 30 ભાગ = કુલ 3,000 m'
            )}
          </span>
          <span>3,000 m (3 km)</span>
        </div>
        <div className="w-full h-3.5 flex items-center gap-0.5">
          {Array.from({ length: 30 }).map((_, idx) => (
            <div key={idx} className="flex-1 h-full flex rounded-[2px] overflow-hidden">
              <div className="w-1/2 h-full bg-rose-500" />
              <div className="w-1/2 h-full bg-blue-600" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const Page6: React.FC = () => {
  const { nextTopic, markCompleted } = useAppContext();
  const { tr, lang } = useI18n();

  const [currentSlide, setCurrentSlide] = useState(1);
  const [completedSlides, setCompletedSlides] = useState<number[]>([]);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const [kmExpanded, setKmExpanded] = useState(false);
  const [waterCount, setWaterCount] = useState(1);
  const [waterPick, setWaterPick] = useState<number | null>(null);
  const [childCount, setChildCount] = useState(1);
  const [childPick, setChildPick] = useState<number | null>(null);
  const [flagPick, setFlagPick] = useState<string | null>(null);

  const waterRight = waterPick === 6;
  const childRight = childPick === 10;
  const flagRight = flagPick === '30-30';

  const waterPositions = Array.from({ length: waterCount }).map((_, i) => (i + 1) * 500);
  const childPositions = Array.from({ length: childCount }).map((_, i) => (i + 1) * 300);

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
      setKmExpanded(false);
      setWaterCount(1);
      setWaterPick(null);
      setChildCount(1);
      setChildPick(null);
      setFlagPick(null);
      setCompletedSlides([]);
    } else if (currentSlide === 2) {
      setKmExpanded(false);
      setCompletedSlides((p) => p.filter((s) => s !== 2));
    } else if (currentSlide === 3) {
      setWaterCount(1);
      setWaterPick(null);
      setCompletedSlides((p) => p.filter((s) => s !== 3));
    } else if (currentSlide === 4) {
      setChildCount(1);
      setChildPick(null);
      setCompletedSlides((p) => p.filter((s) => s !== 4));
    } else if (currentSlide === 5) {
      setFlagPick(null);
      setCompletedSlides((p) => p.filter((s) => s !== 5));
    }
  };

  const handleAction = () => {
    if (currentSlide < TOTAL_SLIDES) {
      markDone(currentSlide);
      selectSlide(currentSlide + 1);
    } else {
      markDone(5);
      markCompleted('page-6');
      nextTopic();
    }
  };

  const handlePrevious = () => {
    if (currentSlide > 1) selectSlide(currentSlide - 1);
  };

  const clueText =
    currentSlide === 2
      ? '3 km = 3 × 1,000 m = 3,000 m'
      : currentSlide === 3
        ? '3,000 m ÷ 500 m = 6 water stations (500, 1000, 1500, 2000, 2500, 3000 m)'
        : currentSlide === 4
          ? '3,000 m ÷ 300 m = 10 children (300, 600, ..., 2700, 3000 m)'
          : '3,000 m ÷ 50 m = 60 flags total → 30 Red + 30 Blue!';

  const answerText =
    currentSlide === 2
      ? '3 km = 3,000 m'
      : currentSlide === 3
        ? '6 water stations (500 m, 1,000 m, 1,500 m, 2,000 m, 2,500 m, 3,000 m)'
        : currentSlide === 4
          ? '10 children (300 m, 600 m, 900 m, ..., 2,700 m, 3,000 m)'
          : '30 Red flags & 30 Blue flags (60 total)';

  const feedback =
    currentSlide === 1
      ? tr('Help Sheena and Jennifer organise the 3-km race!', 'शीना और जेनिफ़र की 3 km दौड़ आयोजित करने में मदद करें!', 'શીના અને જેનિફરની 3 km દોડ આયોજિત કરવામાં મદદ કરો!')
      : currentSlide === 2
        ? kmExpanded
          ? tr('3 km = 1,000 m + 1,000 m + 1,000 m = 3,000 m!', '3 km = 3,000 m!', '3 km = 3,000 m!')
          : tr('Split the 3 km race track into 1,000-m sections.', '3 km की दौड़ को 1,000 m के हिस्सों में बाँटें।', '3 km દોડને 1,000 m ના ભાગમાં વહેંચો.')
        : currentSlide === 3
          ? waterRight
            ? tr('Exact! 6 water stations at 500, 1,000, 1,500, 2,000, 2,500, and 3,000 m!', 'बिल्कुल सही! 500 m से 3,000 m तक 6 पानी के स्टॉल!', 'એકદમ સાચું! 500 m થી 3,000 m સુધી 6 પાણીનાં બૂથ!')
            : waterPick != null
              ? tr('Count every 500 m all the way up to 3,000 m (3,000 ÷ 500). Try again!', '3,000 m तक हर 500 m पर स्टॉल गिनें (3,000 ÷ 500)। फिर चुनें!', '3,000 m સુધી દર 500 m પર બૂથ ગણો (3,000 ÷ 500). ફરી પ્રયાસ કરો!')
              : tr('Place water stations every 500 m along the track, then pick the total.', 'ट्रैक पर हर 500 m पर स्टॉल लगाएँ और कुल संख्या चुनें।', 'ટ્રેક પર દર 500 m પર બૂથ મૂકો અને કુલ સંખ્યા પસંદ કરો.')
          : currentSlide === 4
            ? childRight
              ? tr('Exact! 10 children stand every 300 m from 300 m to 3,000 m!', 'बिल्कुल सही! 300 m से 3,000 m तक 10 बच्चे!', 'એકદમ સાચું! 300 m થી 3,000 m સુધી 10 બાળકો!')
              : childPick != null
                ? tr('Divide 3,000 m by 300 m (300, 600, ..., 3,000 m). Try again!', '3,000 m को 300 m से भाग दें (300 से 3,000 m)। फिर चुनें!', '3,000 m ને 300 m વડે ભાગો (300 થી 3,000 m). ફરી પ્રયાસ કરો!')
                : tr('Place children every 300 m along the track and choose the total.', 'ट्रैक पर हर 300 m पर बच्चे खड़े करें और कुल संख्या चुनें।', 'ટ્રેક પર દર 300 m પર બાળકો ઊભા રાખો અને કુલ સંખ્યા પસંદ કરો.')
            : flagRight
              ? tr('30 Red + 30 Blue = 60 Flags across the 3-km race!', 'पूरे 3 km दौड़ में 30 लाल + 30 नीले = 60 झंडे!', 'આખી 3 km દોડમાં 30 લાલ + 30 વાદળી = 60 ધજા!')
              : flagPick != null
                ? tr('Every 100 m has 1 Red (50 m) and 1 Blue (100 m). Find how many 100s in 3,000 m!', 'हर 100 m में 1 लाल और 1 नीला झंडा है। 3,000 m में कितने 100 हैं?', 'દર 100 m માં 1 લાલ અને 1 વાદળી ધજા છે. 3,000 m માં કેટલા 100 છે?')
                : tr('Use the 100 m flag pattern to find how many Red and Blue flags are needed.', '100 m पैटर्न से लाल और नीले झंडों की संख्या चुनें।', '100 m પેટર્નથી લાલ અને વાદળી ધજાની સંખ્યા પસંદ કરો.');

  const mascotMood =
    currentSlide === 1
      ? 'wave'
      : (currentSlide === 2 && kmExpanded) ||
          (currentSlide === 3 && waterRight) ||
          (currentSlide === 4 && childRight) ||
          (currentSlide === 5 && flagRight)
        ? 'dance'
        : (currentSlide === 3 && waterPick != null) ||
            (currentSlide === 4 && childPick != null) ||
            (currentSlide === 5 && flagPick != null)
          ? 'thinking'
          : 'curious';

  const feedbackTone =
    (currentSlide === 2 && kmExpanded) ||
    (currentSlide === 3 && waterRight) ||
    (currentSlide === 4 && childRight) ||
    (currentSlide === 5 && flagRight)
      ? 'success'
      : (currentSlide === 3 && waterPick != null) ||
          (currentSlide === 4 && childPick != null) ||
          (currentSlide === 5 && flagPick != null)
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
        sectionLabel="Kilometre Race"
        partLabel="3 km Race"
        subtitle={tr('Book p. 60', 'पृष्ठ 60', 'પાનું 60')}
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
          imageAlt="Sheena and Jennifer organising a 3-km race"
          headline={tr('The 3-Kilometre Race!', '3 किलोमीटर की दौड़!', '3 કિલોમીટરની દોડ!')}
          body={tr(
            'Sheena and Jennifer are organising a 3-km race on the playground track. Help them place water stations, child volunteers, and flags!',
            'शीना और जेनिफ़र 3 km की दौड़ आयोजित कर रही हैं। ट्रैक पर पानी के स्टॉल, मददगार बच्चे और झंडे लगाने में उनकी मदद करें!',
            'શીના અને જેનિફર 3 km ની દોડનું આયોજન કરે છે. ટ્રેક પર પાણીના બૂથ, બાળકો અને ધજા લગાવવામાં મદદ કરો!'
          )}
          highlightNote="3 km = 3,000 m"
        />
      )}

      {currentSlide === 2 && (
        <>
          <QuestionHeader>
            {tr(
              'First Step: Turn the 3 km race distance into metres (m):',
              'पहला कदम: 3 km की दौड़ को मीटर (m) में बदलें:',
              'પહેલું પગલું: 3 km દોડનું અંતર મીટર (m) માં ફેરવો:'
            )}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-6 px-6" data-no-tap="true">
            <div className="w-full max-w-[1040px] flex flex-col items-center gap-7">
              <div className="text-center space-y-1">
                <div className="text-5xl font-bold text-slate-900 tabular-nums">
                  {kmExpanded ? '3 km = 3,000 m' : '3 km Race'}
                </div>
                <div className="text-base font-medium text-slate-500">
                  {tr('Remember: 1 km = 1,000 m', 'याद रखें: 1 km = 1,000 m', 'યાદ રાખો: 1 km = 1,000 m')}
                </div>
              </div>

              {/* Clean Visual 3-Kilometre Stadium Course Splitter */}
              <svg viewBox="0 0 960 150" className="w-full h-auto select-none">
                <defs>
                  <clipPath id="splitTrackClip">
                    <rect x="32" y="48" width="896" height="44" rx="22" />
                  </clipPath>
                  <linearGradient id="splitTrackGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F97316" />
                    <stop offset="100%" stopColor="#C2410C" />
                  </linearGradient>
                </defs>

                {/* Turf Underlay */}
                <rect x="20" y="74" width="920" height="36" rx="14" fill="#DCFCE7" />

                {/* Clipped Base Stadium Track */}
                <g clipPath="url(#splitTrackClip)">
                  <rect x="32" y="48" width="896" height="44" fill="url(#splitTrackGrad)" />
                  <line x1="60" y1="70" x2="900" y2="70" stroke="#FFF7ED" strokeWidth="2.5" strokeDasharray="12 10" />
                </g>

                {/* Exact 280px Thirds (x = 60..340, 340..620, 620..900) */}
                {[0, 1, 2].map((seg) => {
                  const segStart = 60 + seg * 280;
                  return (
                    <g key={seg}>
                      {kmExpanded && (
                        <g transform={`translate(${segStart + 5}, 53)`}>
                          <motion.g
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: seg * 0.1 }}
                          >
                            <rect x="0" y="0" width="270" height="34" rx="17" fill="#059669" stroke="#ECFDF5" strokeWidth="2" />
                            <text
                              x="135"
                              y="22"
                              textAnchor="middle"
                              fontSize="16"
                              fontWeight="700"
                              fill="#FFFFFF"
                              style={{ fontVariantNumeric: 'tabular-nums' }}
                            >
                              1,000 m
                            </text>
                          </motion.g>
                        </g>
                      )}
                      {/* Kilometre Marker Gate Line */}
                      <line
                        x1={segStart + 280}
                        y1="40"
                        x2={segStart + 280}
                        y2="100"
                        stroke="#1E293B"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                    </g>
                  );
                })}

                {/* Start Line */}
                <line x1="60" y1="40" x2="60" y2="100" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />

                {/* Distance Axis */}
                {[
                  { x: 60, label: '0 km (0 m)' },
                  { x: 340, label: kmExpanded ? '1,000 m' : '1 km' },
                  { x: 620, label: kmExpanded ? '2,000 m' : '2 km' },
                  { x: 900, label: kmExpanded ? '3,000 m' : '3 km' },
                ].map((m, idx) => (
                  <text
                    key={idx}
                    x={m.x}
                    y="126"
                    textAnchor={idx === 0 ? 'start' : idx === 3 ? 'end' : 'middle'}
                    fontSize="14"
                    fontWeight="700"
                    fill={kmExpanded ? '#047857' : '#475569'}
                    style={{ fontVariantNumeric: 'tabular-nums' }}
                  >
                    {m.label}
                  </text>
                ))}
              </svg>

              {kmExpanded ? (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-2xl font-bold text-emerald-700 tabular-nums"
                >
                  1,000 m + 1,000 m + 1,000 m = 3,000 m
                </motion.div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setKmExpanded(true);
                    markDone(2);
                  }}
                  className="px-7 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-base cursor-pointer transition-colors"
                >
                  {tr('Split 3 km into Metres', '3 km को मीटर में बदलें', '3 km ને મીટરમાં ફેરવો')}
                </button>
              )}
            </div>
          </div>
        </>
      )}

      {currentSlide === 3 && (
        <>
          <QuestionHeader>
            {tr(
              'Q1: Water stations are set up after every 500 m along the 3,000 m race. How many stations are needed?',
              'प्रश्न 1: 3,000 m की दौड़ में हर 500 m पर पानी का स्टॉल लगाना है। कुल कितने स्टॉल लगेंगे?',
              'પ્રશ્ન 1: 3,000 m ની દોડમાં દર 500 m પર પાણીનું બૂથ મૂકવું છે. કુલ કેટલાં બૂથ જોઈએ?'
            )}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4 px-6" data-no-tap="true">
            <div className="w-full max-w-[1120px] flex flex-col gap-3">
              {/* Top Controls & Live Positions Strip */}
              <div className="flex items-center justify-between gap-4 border-b border-slate-200/80 pb-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-200 text-sky-600 flex items-center justify-center shrink-0">
                    <Droplets size={18} />
                  </div>
                  <div className="text-sm font-medium text-slate-600 truncate tabular-nums">
                    <span className="font-semibold text-slate-800">{tr('Placed at:', 'स्थान:', 'સ્થાન:')}</span>{' '}
                    <span className="text-sky-700 font-bold">
                      {waterPositions.map((p) => `${p.toLocaleString()} m`).join(', ')}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={waterCount >= 6}
                    onClick={() => setWaterCount((c) => Math.min(6, c + 1))}
                    className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-semibold text-sm cursor-pointer inline-flex items-center gap-1.5 transition-colors tabular-nums"
                  >
                    <Plus size={15} /> {tr('Add Station (+500 m)', 'स्टॉल जोड़ें (+500 m)', 'બૂથ ઉમેરો (+500 m)')}
                  </button>
                  {waterCount > 1 && (
                    <button
                      type="button"
                      onClick={() => setWaterCount(1)}
                      aria-label="Reset stations"
                      className="p-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-600 cursor-pointer transition-colors"
                    >
                      <RotateCcw size={16} />
                    </button>
                  )}
                </div>
              </div>

              {/* Custom Vector Track */}
              <RaceTrackItemsVisual
                mode="water"
                interval={500}
                maxItems={6}
                count={waterCount}
                onSelectCount={setWaterCount}
              />

              {/* 4 Answer Cards */}
              <div className="w-full max-w-3xl mx-auto grid grid-cols-4 gap-4">
                {[5, 6, 7, 8].map((opt) => {
                  const sel = waterPick === opt;
                  const ok = sel && opt === 6;
                  const bad = sel && opt !== 6;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setWaterPick(opt);
                        setWaterCount(Math.min(6, opt));
                        if (opt === 6) markDone(3);
                      }}
                      className={`py-3.5 px-3 rounded-2xl border-2 font-bold text-2xl tabular-nums cursor-pointer transition-colors flex items-center justify-center gap-2 ${
                        ok
                          ? 'bg-emerald-500 border-emerald-600 text-white'
                          : bad
                            ? 'bg-rose-500 border-rose-600 text-white'
                            : 'bg-white border-slate-200 text-slate-900 hover:border-blue-400 hover:bg-blue-50/50'
                      }`}
                    >
                      <span>{opt}</span>
                      {ok && <Check size={20} />}
                      {bad && <X size={20} />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}

      {currentSlide === 4 && (
        <>
          <QuestionHeader>
            {tr(
              'Q2: Children stand every 300 m to direct runners along the 3,000 m route. How many children are needed?',
              'प्रश्न 2: 3,000 m के रास्ते में धावकों को रास्ता दिखाने के लिए हर 300 m पर एक बच्चा खड़ा है। कितने बच्चे चाहिए?',
              'પ્રશ્ન 2: 3,000 m ના માર્ગમાં દોડવીરોને રસ્તો બતાવવા દર 300 m પર એક બાળક ઊભું છે. કેટલાં બાળકો જોઈએ?'
            )}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4 px-6" data-no-tap="true">
            <div className="w-full max-w-[1120px] flex flex-col gap-3">
              {/* Top Controls & Live Positions Strip */}
              <div className="flex items-center justify-between gap-4 border-b border-slate-200/80 pb-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center shrink-0">
                    <Users size={18} />
                  </div>
                  <div className="text-sm font-medium text-slate-600 truncate tabular-nums">
                    <span className="font-semibold text-slate-800">{tr('Placed at:', 'स्थान:', 'સ્થાન:')}</span>{' '}
                    <span className="text-amber-700 font-bold">
                      {childPositions.map((p) => `${p.toLocaleString()} m`).join(', ')}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={childCount >= 10}
                    onClick={() => setChildCount((c) => Math.min(10, c + 1))}
                    className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-semibold text-sm cursor-pointer inline-flex items-center gap-1.5 transition-colors tabular-nums"
                  >
                    <Plus size={15} /> {tr('Add Child (+300 m)', 'बच्चा जोड़ें (+300 m)', 'બાળક ઉમેરો (+300 m)')}
                  </button>
                  {childCount > 1 && (
                    <button
                      type="button"
                      onClick={() => setChildCount(1)}
                      aria-label="Reset children"
                      className="p-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-600 cursor-pointer transition-colors"
                    >
                      <RotateCcw size={16} />
                    </button>
                  )}
                </div>
              </div>

              {/* Custom Vector Track */}
              <RaceTrackItemsVisual
                mode="child"
                interval={300}
                maxItems={10}
                count={childCount}
                onSelectCount={setChildCount}
              />

              {/* 4 Answer Cards */}
              <div className="w-full max-w-3xl mx-auto grid grid-cols-4 gap-4">
                {[8, 9, 10, 12].map((opt) => {
                  const sel = childPick === opt;
                  const ok = sel && opt === 10;
                  const bad = sel && opt !== 10;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setChildPick(opt);
                        setChildCount(Math.min(10, opt));
                        if (opt === 10) markDone(4);
                      }}
                      className={`py-3.5 px-3 rounded-2xl border-2 font-bold text-2xl tabular-nums cursor-pointer transition-colors flex items-center justify-center gap-2 ${
                        ok
                          ? 'bg-emerald-500 border-emerald-600 text-white'
                          : bad
                            ? 'bg-rose-500 border-rose-600 text-white'
                            : 'bg-white border-slate-200 text-slate-900 hover:border-blue-400 hover:bg-blue-50/50'
                      }`}
                    >
                      <span>{opt}</span>
                      {ok && <Check size={20} />}
                      {bad && <X size={20} />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}

      {currentSlide === 5 && (
        <>
          <QuestionHeader>
            {tr(
              'Q3: Red and blue flags are placed alternately every 50 m till the 3,000 m finish line. How many of each colour are needed?',
              'प्रश्न 3: 3,000 m की दौड़ में हर 50 m पर बारी-बारी से लाल और नीले झंडे लगाए जाते हैं। हर रंग के कितने झंडे लगेंगे?',
              'પ્રશ્ન 3: 3,000 m ની દોડમાં દર 50 m પર વારાફરતી લાલ અને વાદળી ધજા મુકાય છે. દરેક રંગની કેટલી ધજા જોઈએ?'
            )}
          </QuestionHeader>
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-5 px-6" data-no-tap="true">
            <AlternatingFlagsVisual lang={lang} />

            <div className="w-full max-w-4xl grid grid-cols-2 gap-3.5 tabular-nums">
              {[
                { id: '30-30', label: tr('30 Red flags & 30 Blue flags (60 total)', '30 लाल और 30 नीले झंडे (कुल 60)', '30 લાલ અને 30 વાદળી ધજા (કુલ 60)') },
                { id: '15-15', label: tr('15 Red flags & 15 Blue flags (30 total)', '15 लाल और 15 नीले झंडे (कुल 30)', '15 લાલ અને 15 વાદળી ધજા (કુલ 30)') },
                { id: '50-50', label: tr('50 Red flags & 50 Blue flags (100 total)', '50 लाल और 50 नीले झंडे (कुल 100)', '50 લાલ અને 50 વાદળી ધજા (કુલ 100)') },
                { id: '60-60', label: tr('60 Red flags & 60 Blue flags (120 total)', '60 लाल और 60 नीले झंडे (कुल 120)', '60 લાલ અને 60 વાદળી ધજા (કુલ 120)') },
              ].map((opt) => {
                const sel = flagPick === opt.id;
                const ok = sel && opt.id === '30-30';
                const bad = sel && opt.id !== '30-30';
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setFlagPick(opt.id);
                      if (opt.id === '30-30') {
                        markDone(5);
                        markCompleted('page-6');
                      }
                    }}
                    className={`py-4 px-5 rounded-2xl border-2 font-semibold text-base cursor-pointer transition-colors flex items-center justify-between gap-2 ${
                      ok
                        ? 'bg-emerald-500 border-emerald-600 text-white'
                        : bad
                          ? 'bg-rose-500 border-rose-600 text-white'
                          : 'bg-white border-slate-200 text-slate-900 hover:border-blue-400 hover:bg-blue-50/50'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Flag size={16} className={sel ? 'text-white' : 'text-rose-500'} />
                      <span>{opt.label}</span>
                    </span>
                    {ok && <Check size={20} className="shrink-0" />}
                    {bad && <X size={20} className="shrink-0" />}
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
