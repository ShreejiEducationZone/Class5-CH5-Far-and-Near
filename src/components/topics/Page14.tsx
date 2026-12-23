import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Building2, Ruler } from 'lucide-react';
import { useMascot } from '../../context/MascotContext';
import { useAppContext } from '../../context/AppContext';
import { useDoubleTapHandler } from '../../hooks/useTapNavigation';
import { pick, useI18n } from '../../i18n/useI18n';
import { StageTopBar } from '../ui/TravelVisuals';
import { FADE_STAGE, HeroStageLayout, LText } from '../ui/Chapter5Widgets';

// 0: Hero
// 1: Interactive Inch & cm Dual Ruler (1 inch = 2 cm 5 mm, 1 foot = 12 in = 30 cm)
// 2..6: 5 Clean One-by-One 2D Estimation Stages (Single-Storey House, Electric Pole, Tallest Building, Tallest Tree, Well/Pool)
const TOTAL_STEPS = 7;

interface EstItem {
  id: 'house' | 'pole' | 'building' | 'tree' | 'pool';
  badge: LText;
  title: LText;
  est: string;
  refHint: LText;
}

const EST_ITEMS: EstItem[] = [
  {
    id: 'house',
    badge: { en: 'Estimate 1 of 5', hi: 'अनुमान 1 / 5', gu: 'અંદાજ 1 / 5' },
    title: { en: 'Single-Storeyed House', hi: 'एक मंज़िला घर', gu: 'એક માળનું ઘર' },
    est: '3 m – 4 m (10–13 ft)',
    refHint: { en: 'Use the doorway (≈ 2 m) as your reference: a house is about 1.5 to 2 doorways tall!', hi: 'दरवाज़े (≈ 2 m) को आधार मानें: एक मंज़िला घर लगभग 3 से 4 m ऊँचा होता है!', gu: 'દરવાજા (≈ 2 m) નો આધાર લો: એક માળનું ઘર આશરે 3 થી 4 m ઊંચું હોય છે!' },
  },
  {
    id: 'pole',
    badge: { en: 'Estimate 2 of 5', hi: 'अनुमान 2 / 5', gu: 'અંદાજ 2 / 5' },
    title: { en: 'Electric Pole', hi: 'बिजली का खंभा', gu: 'વીજળીનો થાંભલો' },
    est: '8 m – 10 m',
    refHint: { en: 'Compare with a single-storey house (4 m): an electric pole is about 2 houses tall!', hi: 'एक मंज़िला घर (4 m) से तुलना करें: बिजली का खंभा लगभग 2 घरों जितना ऊँचा होता है!', gu: 'એક માળના ઘર (4 m) સાથે સરખાવો: થાંભલો આશરે 2 ઘર જેટલો ઊંચો હોય છે!' },
  },
  {
    id: 'building',
    badge: { en: 'Estimate 3 of 5', hi: 'अनुमान 3 / 5', gu: 'અંદાજ 3 / 5' },
    title: { en: 'Tallest Building Nearby', hi: 'आस-पास की सबसे ऊँची इमारत', gu: 'આસપાસની સૌથી ઊંચી ઇમારત' },
    est: '15 m (5 floors × 3 m)',
    refHint: { en: 'Count the floors and multiply by 3 m per floor (e.g., 5 floors ≈ 15 m)!', hi: 'मंज़िलें गिनो और हर मंज़िल के लिए 3 m गुणा करो (जैसे 5 मंज़िल ≈ 15 m)!', gu: 'માળ ગણો અને દરેક માળ માટે 3 m ગુણો (દા.ત., 5 માળ ≈ 15 m)!' },
  },
  {
    id: 'tree',
    badge: { en: 'Estimate 4 of 5', hi: 'अनुमान 4 / 5', gu: 'અંદાજ 4 / 5' },
    title: { en: 'Tallest Tree Nearby', hi: 'आस-पास का सबसे ऊँचा पेड़', gu: 'આસપાસનું સૌથી ઊંચું ઝાડ' },
    est: '12 m – 18 m',
    refHint: { en: 'Stand it next to a nearby electric pole (9 m) or 3-storey building to estimate!', hi: 'पास के बिजली के खंभे (9 m) या 3 मंज़िला इमारत से तुलना करके अंदाज़ा लगाएँ!', gu: 'પાસેના થાંભલા (9 m) કે 3 માળની ઇમારત સાથે સરખાવી અંદાજ લગાવો!' },
  },
  {
    id: 'pool',
    badge: { en: 'Estimate 5 of 5', hi: 'अनुमान 5 / 5', gu: 'અંદાજ 5 / 5' },
    title: { en: 'Well / Swimming Pool Depth', hi: 'कुएँ / स्विमिंग पूल की गहराई', gu: 'કૂવા / સ્વિમિંગ પૂલની ઊંડાઈ' },
    est: 'Pool ~2 m · Well ~20 m',
    refHint: { en: 'A swimming pool is about 1.5–2 m (your height), while a deep well is measured by its rope (~20 m)!', hi: 'स्विमिंग पूल लगभग 2 m गहरा होता है, जबकि कुएँ की गहराई रस्सी की लंबाई (~20 m) से पता चलती है!', gu: 'સ્વિમિંગ પૂલ ~2 m ઊંડો હોય, જ્યારે કૂવાની ઊંડાઈ દોરડાની લંબાઈ (~20 m) થી મપાય!' },
  },
];

const Estimate2DScene: React.FC<{ id: EstItem['id'] }> = ({ id }) => {
  if (id === 'house') {
    return (
      <svg viewBox="0 0 360 300" className="w-full h-full max-h-[380px] overflow-visible drop-shadow-md">
        <ellipse cx="180" cy="262" rx="140" ry="16" fill="#BBF7D0" />
        {/* House */}
        <rect x="88" y="132" width="164" height="126" rx="8" fill="#FEF3C7" stroke="#D97706" strokeWidth="4" />
        <polygon points="72,136 170,62 268,136" fill="#EF4444" stroke="#B91C1C" strokeWidth="4" />
        {/* Doorway (2 m reference!) */}
        <rect x="148" y="182" width="44" height="76" rx="4" fill="#92400E" />
        <rect x="104" y="160" width="32" height="32" rx="4" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2.5" />
        <rect x="204" y="160" width="32" height="32" rx="4" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2.5" />
        {/* Doorway 2m arrow */}
        <line x1="138" y1="182" x2="138" y2="258" stroke="#0284C7" strokeWidth="3" />
        <text x="114" y="226" fontSize="13" fontWeight="900" fill="#0369A1">2 m</text>
        {/* Total 3-4 m arrow */}
        <motion.g animate={{ opacity: [0.65, 1, 0.65] }} transition={{ duration: 2, repeat: Infinity }}>
          <line x1="292" y1="64" x2="292" y2="258" stroke="#0F172A" strokeWidth="3.5" strokeDasharray="6 4" />
          <text x="302" y="166" fontSize="15" fontWeight="900" fill="#0F172A">~4 m</text>
        </motion.g>
      </svg>
    );
  }
  if (id === 'pole') {
    return (
      <svg viewBox="0 0 360 300" className="w-full h-full max-h-[380px] overflow-visible drop-shadow-md">
        <ellipse cx="180" cy="264" rx="145" ry="16" fill="#BBF7D0" />
        {/* Reference House (4 m) */}
        <rect x="46" y="186" width="94" height="74" rx="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="3" />
        <polygon points="36,188 93,144 150,188" fill="#EF4444" stroke="#B91C1C" strokeWidth="3" />
        <text x="93" y="232" textAnchor="middle" fontSize="13" fontWeight="900" fill="#92400E">4 m</text>
        {/* Tall Electric Pole (9 m) */}
        <rect x="218" y="40" width="14" height="220" rx="4" fill="#64748B" stroke="#334155" strokeWidth="3" />
        <rect x="184" y="62" width="82" height="8" rx="3" fill="#475569" />
        <rect x="192" y="92" width="66" height="8" rx="3" fill="#475569" />
        <motion.path animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.4, repeat: Infinity }} d="M 188 62 Q 160 75 130 64" fill="none" stroke="#334155" strokeWidth="2.5" />
        <motion.path animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.4, repeat: Infinity }} d="M 262 62 Q 290 75 320 64" fill="none" stroke="#334155" strokeWidth="2.5" />
        <line x1="286" y1="42" x2="286" y2="260" stroke="#0F172A" strokeWidth="3.5" strokeDasharray="6 4" />
        <text x="296" y="156" fontSize="15" fontWeight="900" fill="#0F172A">~9 m</text>
      </svg>
    );
  }
  if (id === 'building') {
    return (
      <svg viewBox="0 0 360 300" className="w-full h-full max-h-[380px] overflow-visible drop-shadow-md">
        <ellipse cx="180" cy="264" rx="140" ry="16" fill="#CBD5E1" />
        {/* 5-Storey Building */}
        <rect x="108" y="42" width="128" height="220" rx="8" fill="#E0F2FE" stroke="#0284C7" strokeWidth="4" />
        {[0, 1, 2, 3, 4].map((floor) => (
          <g key={floor} transform={`translate(0, ${54 + floor * 40})`}>
            <rect x="124" y="0" width="26" height="24" rx="4" fill="#38BDF8" />
            <rect x="160" y="0" width="26" height="24" rx="4" fill="#38BDF8" />
            <rect x="196" y="0" width="26" height="24" rx="4" fill="#38BDF8" />
            <line x1="108" y1="32" x2="236" y2="32" stroke="#7DD3FC" strokeWidth="2" />
          </g>
        ))}
        <line x1="264" y1="42" x2="264" y2="262" stroke="#0F172A" strokeWidth="3.5" strokeDasharray="6 4" />
        <text x="274" y="154" fontSize="15" fontWeight="900" fill="#0F172A">~15 m</text>
      </svg>
    );
  }
  if (id === 'tree') {
    return (
      <svg viewBox="0 0 360 300" className="w-full h-full max-h-[380px] overflow-visible drop-shadow-md">
        <ellipse cx="180" cy="264" rx="140" ry="16" fill="#BBF7D0" />
        {/* Reference 9m Pole */}
        <rect x="64" y="132" width="10" height="130" rx="3" fill="#64748B" />
        <rect x="46" y="144" width="46" height="6" rx="2" fill="#475569" />
        <text x="69" y="122" textAnchor="middle" fontSize="12" fontWeight="900" fill="#475569">9 m</text>
        {/* Tall Tree */}
        <rect x="194" y="154" width="28" height="108" rx="6" fill="#78350F" />
        <motion.g animate={{ rotate: [-1.5, 1.5, -1.5] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }} style={{ transformOrigin: '208px 160px' }}>
          <circle cx="208" cy="108" r="56" fill="#15803D" />
          <circle cx="172" cy="126" r="36" fill="#16A34A" />
          <circle cx="244" cy="126" r="36" fill="#22C55E" />
        </motion.g>
        <line x1="296" y1="52" x2="296" y2="262" stroke="#0F172A" strokeWidth="3.5" strokeDasharray="6 4" />
        <text x="304" y="160" fontSize="15" fontWeight="900" fill="#0F172A">~15 m</text>
      </svg>
    );
  }
  // pool / well
  return (
    <svg viewBox="0 0 360 300" className="w-full h-full max-h-[380px] overflow-visible drop-shadow-md">
      <rect x="42" y="120" width="276" height="140" rx="16" fill="#D6D3D1" />
      <rect x="112" y="120" width="136" height="128" rx="6" fill="#1E293B" />
      <rect x="112" y="206" width="136" height="42" fill="#0EA5E9" rx="4" />
      <rect x="98" y="102" width="164" height="22" rx="6" fill="#94A3B8" stroke="#475569" strokeWidth="3" />
      <motion.g animate={{ y: [-6, 8, -6] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}>
        <line x1="180" y1="42" x2="180" y2="188" stroke="#F59E0B" strokeWidth="4" />
        <path d="M 164 188 L 196 188 L 192 206 L 168 206 Z" fill="#EA580C" />
      </motion.g>
      <line x1="276" y1="104" x2="276" y2="246" stroke="#0F172A" strokeWidth="3.5" strokeDasharray="6 4" />
      <text x="284" y="180" fontSize="15" fontWeight="900" fill="#0F172A">~20 m</text>
    </svg>
  );
};

export const Page14: React.FC = () => {
  const { setMascot, setMascotVisible, stopTimer } = useMascot();
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { tr, lang } = useI18n();

  const [stage, setStage] = useState(0);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [inches, setInches] = useState<number>(1);

  const curEst = stage >= 2 && stage <= 6 ? EST_ITEMS[stage - 2] : null;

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
      setMascot('curious', tr('Slide the ruler! 1 inch = 2 cm 5 mm (2.5 cm), and 12 inches = 1 foot = 30 cm!', 'स्केल खिसकाओ! 1 इंच = 2 cm 5 mm, और 12 इंच = 1 फुट = 30 cm!', 'ફૂટપટ્ટી સરકાવો! 1 ઇંચ = 2 cm 5 mm, અને 12 ઇંચ = 1 ફૂટ = 30 cm!'));
    } else if (curEst) {
      setMascot('happy', pick(lang, curEst.refHint.en, curEst.refHint.hi, curEst.refHint.gu));
      if (stage === 6) markCompleted('page-14');
    }
  }, [stage, curEst, tr, lang, setMascot, setMascotVisible, stopTimer, markCompleted]);

  const clueText =
    stage === 1
      ? '1 inch = 2.5 cm = 25 mm · 12 inches = 1 foot = 30 cm'
      : curEst
        ? pick(lang, curEst.refHint.en, curEst.refHint.hi, curEst.refHint.gu)
        : '';

  const answerText = curEst ? curEst.est : '1 inch = 2 cm 5 mm · 1 foot = 12 inches = 30 cm';

  const next = () => {
    if (stage < TOTAL_STEPS - 1) setStage((s) => s + 1);
    else {
      markCompleted('page-14');
      nextTopic();
    }
  };

  const back = () => {
    if (stage > 0) setStage((s) => s - 1);
    else prevTopic();
  };

  const rootTap = useDoubleTapHandler(next, back);

  const totalMm = inches * 25;
  const cmPart = Math.floor(totalMm / 10);
  const mmPart = totalMm % 10;

  return (
    <div
      onClick={rootTap}
      className={`w-full h-full flex flex-col justify-between relative select-none overflow-y-auto overflow-x-hidden custom-scrollbar cursor-pointer ${
        stage === 0 ? '' : 'px-5 sm:px-10 lg:px-14 py-4'
      }`}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={`ch5-p14-s${stage}`}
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
              imageSrc="/images/tallest-statues.jpg"
              imageAlt="Feet, inches, and estimating tall structures"
              badgeIcon={<Building2 size={16} />}
              badgeText={tr('Page 14 · Feet, Inches & Estimation (p. 68)', 'पेज 14 · फुट, इंच और अनुमान (पेज 68)', 'પાનું 14 · ફૂટ, ઇંચ અને અંદાજ')}
              badgeClass="bg-amber-100/95 text-amber-950"
              heroTitle={tr('Feet, Inches & Smart Estimation!', 'फुट, इंच और स्मार्ट अंदाज़ा!', 'ફૂટ, ઇંચ અને સ્માર્ટ અંદાજ!')}
              heroSubText={tr(
                'Discover how inches and feet relate to cm on your ruler, then estimate houses, poles, buildings, trees, and wells!',
                'स्केल पर इंच और फुट को समझो, और घर, खंभे, इमारत, पेड़ व कुएँ की ऊँचाई का अंदाज़ा लगाओ!',
                'ફૂટપટ્ટી પર ઇંચ અને ફૂટ સમજો, અને ઘર, થાંભલા, ઇમારત, ઝાડ તથા કૂવાનો અંદાજ લગાવો!'
              )}
              totalSteps={TOTAL_STEPS}
              stage={stage}
              onBack={back}
              onNext={next}
            />
          )}

          {stage === 1 && (
            <div className="flex-1 flex flex-col items-center justify-center max-w-3xl mx-auto w-full pb-6" data-no-tap="true">
              <div className="w-full bg-white rounded-3xl border-2 border-amber-200 p-6 shadow-sm flex flex-col gap-5">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
                    <Ruler size={22} className="text-amber-600" /> {tr('Inches & Feet Dual Ruler', 'इंच और फुट का स्केल', 'ઇંચ અને ફૂટની ફૂટપટ્ટી')}
                  </h2>
                  <span className="px-4 py-1.5 rounded-full bg-amber-100 text-amber-950 font-black text-sm">
                    1 inch = 2 cm 5 mm · 1 foot = 12 in = 30 cm
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-[#FDE047] border-2 border-amber-600 flex flex-col gap-3">
                  <div className="grid grid-cols-12 border-b-2 border-slate-900 pb-1 text-center text-xs font-black">
                    {Array.from({ length: 12 }).map((_, i) => (
                      <div key={i} className={`py-1 rounded ${i + 1 <= inches ? 'bg-indigo-600 text-white' : 'text-slate-700'}`}>
                        {i + 1}"
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between font-black text-slate-900 text-lg">
                    <span>{inches} {inches === 1 ? 'inch' : 'inches'} {inches === 12 ? '(1 foot!)' : ''}</span>
                    <span>= {cmPart} cm {mmPart} mm</span>
                  </div>
                </div>

                <input type="range" min={1} max={12} value={inches} onChange={(e) => setInches(Number(e.target.value))} className="w-full accent-amber-600 cursor-pointer" />
              </div>
            </div>
          )}

          {/* STAGES 2..6: Box-Free Big 2D Reference Scene (Left) + Big Bold Info (Right) */}
          {curEst && (
            <div className="flex-1 flex flex-col items-center justify-center max-w-6xl mx-auto w-full pb-6">
              <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                <div className="md:col-span-6 h-[290px] sm:h-[380px] flex items-center justify-center">
                  <Estimate2DScene id={curEst.id} />
                </div>

                <div className="md:col-span-6 space-y-5 text-center md:text-left">
                  <span className="inline-block px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-900 font-black text-sm">
                    {pick(lang, curEst.badge.en, curEst.badge.hi, curEst.badge.gu)}
                  </span>
                  <h2 className="text-4xl sm:text-5xl font-black text-slate-900 leading-tight">
                    {pick(lang, curEst.title.en, curEst.title.hi, curEst.title.gu)}
                  </h2>
                  <div className="inline-block px-6 py-2.5 rounded-2xl bg-indigo-600 text-white font-black text-2xl sm:text-3xl shadow-md">
                    {curEst.est}
                  </div>
                  <p className="text-xl sm:text-2xl font-bold text-slate-700 leading-relaxed">
                    {pick(lang, curEst.refHint.en, curEst.refHint.hi, curEst.refHint.gu)}
                  </p>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
