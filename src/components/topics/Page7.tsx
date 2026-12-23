import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Train, X } from 'lucide-react';
import { useMascot } from '../../context/MascotContext';
import { useAppContext } from '../../context/AppContext';
import { useDoubleTapHandler } from '../../hooks/useTapNavigation';
import { pick, useI18n } from '../../i18n/useI18n';
import { StageTopBar } from '../ui/TravelVisuals';
import { FADE_STAGE, HeroStageLayout, LText } from '../ui/Chapter5Widgets';

// 0: Hero
// 1: Interactive Vivek Express Route Explorer (Tap any 2 stops to see Far - Near)
// 2..6: 5 Clean One-by-One Question Stages (Q1..Q5)
const TOTAL_STEPS = 7;

interface TrainStop {
  id: string;
  stNo: number;
  name: string;
  km: number;
}

const VIVEK_STOPS: TrainStop[] = [
  { id: 'dimapur', stNo: 9, name: 'Dimapur', km: 306 },
  { id: 'guwahati', stNo: 14, name: 'Guwahati', km: 556 },
  { id: 'jalpaiguri', stNo: 22, name: 'Jalpaiguri Road', km: 983 },
  { id: 'bhubaneswar', stNo: 34, name: 'Bhubaneswar', km: 2007 },
  { id: 'visakhapatnam', stNo: 40, name: 'Visakhapatnam', km: 2450 },
  { id: 'vijayawada', stNo: 45, name: 'Vijayawada JN', km: 2800 },
  { id: 'coimbatore', stNo: 55, name: 'Coimbatore JN', km: 3675 },
  { id: 'kanniyakumari', stNo: 65, name: 'Kanniyakumari', km: 4187 },
];

interface TrainQuestion {
  id: string;
  badge: LText;
  prompt: LText;
  highlightIds: string[];
  options: string[];
  correct: string;
  why: LText;
}

const TRAIN_QUESTIONS: TrainQuestion[] = [
  {
    id: 'q1',
    badge: { en: 'Question 1 of 5', hi: 'प्रश्न 1 / 5', gu: 'પ્રશ્ન 1 / 5' },
    prompt: {
      en: 'The total length of the route from Dibrugarh to Kanniyakumari is:',
      hi: 'डिब्रूगढ़ से कन्याकुमारी तक के पूरे मार्ग की लंबाई कितनी है?',
      gu: 'દિબ્રુગઢથી કન્યાકુમારી સુધીના આખા રૂટની કુલ લંબાઈ કેટલી છે?',
    },
    highlightIds: ['kanniyakumari'],
    options: ['3,675 km', '4,187 km', '2,800 km', '4,817 km'],
    correct: '4,187 km',
    why: {
      en: 'Kanniyakumari is the last station (#65) at 4,187 km from Dibrugarh!',
      hi: 'कन्याकुमारी आखिरी स्टेशन (#65) है जो डिब्रूगढ़ से 4,187 km दूर है!',
      gu: 'કન્યાકુમારી છેલ્લું સ્ટેશન (#65) છે જે દિબ્રુગઢથી 4,187 km દૂર છે!',
    },
  },
  {
    id: 'q2',
    badge: { en: 'Question 2 of 5', hi: 'प्रश्न 2 / 5', gu: 'પ્રશ્ન 2 / 5' },
    prompt: {
      en: 'The distance between Vijayawada JN (2,800 km) and Jalpaiguri Road (983 km) is:',
      hi: 'विजयवाड़ा जं. (2,800 km) और जलपाईगुड़ी रोड (983 km) के बीच की दूरी कितनी है?',
      gu: 'વિજયવાડા જં. (2,800 km) અને જલપાઈગુડી રોડ (983 km) વચ્ચેનું અંતર કેટલું છે?',
    },
    highlightIds: ['jalpaiguri', 'vijayawada'],
    options: ['1,817 km', '1,917 km', '1,783 km', '3,783 km'],
    correct: '1,817 km',
    why: {
      en: '2,800 − 983 = 1,817 km!',
      hi: '2,800 − 983 = 1,817 km!',
      gu: '2,800 − 983 = 1,817 km!',
    },
  },
  {
    id: 'q3',
    badge: { en: 'Question 3 of 5', hi: 'प्रश्न 3 / 5', gu: 'પ્રશ્ન 3 / 5' },
    prompt: {
      en: 'Distance between Vijayawada JN (2,800 km) and Visakhapatnam (2,450 km) is:',
      hi: 'विजयवाड़ा जं. (2,800 km) और विशाखापट्टनम (2,450 km) के बीच की दूरी कितनी है?',
      gu: 'વિજયવાડા જં. (2,800 km) અને વિશાખાપટ્ટનમ (2,450 km) વચ્ચેનું અંતર કેટલું છે?',
    },
    highlightIds: ['visakhapatnam', 'vijayawada'],
    options: ['250 km', '350 km', '450 km', '300 km'],
    correct: '350 km',
    why: {
      en: '2,800 − 2,450 = 350 km!',
      hi: '2,800 − 2,450 = 350 km!',
      gu: '2,800 − 2,450 = 350 km!',
    },
  },
  {
    id: 'q4',
    badge: { en: 'Question 4 of 5', hi: 'प्रश्न 4 / 5', gu: 'પ્રશ્ન 4 / 5' },
    prompt: {
      en: 'Which two stations are farther apart — Guwahati & Dimapur OR Bhubaneswar & Jalpaiguri Road?',
      hi: 'कौन-से दो स्टेशन ज़्यादा दूर हैं — गुवाहाटी व दीमापुर या भुवनेश्वर व जलपाईगुड़ी रोड?',
      gu: 'કયા બે સ્ટેશન વધુ દૂર છે — ગુવાહાટી અને દીમાપુર કે ભુવનેશ્વર અને જલપાઈગુડી રોડ?',
    },
    highlightIds: ['dimapur', 'guwahati', 'jalpaiguri', 'bhubaneswar'],
    options: [
      'Guwahati & Dimapur (250 km)',
      'Bhubaneswar & Jalpaiguri Road (1,024 km)',
    ],
    correct: 'Bhubaneswar & Jalpaiguri Road (1,024 km)',
    why: {
      en: 'Bhubaneswar–Jalpaiguri = 2,007 − 983 = 1,024 km, which is much farther than 556 − 306 = 250 km!',
      hi: 'भुवनेश्वर–जलपाईगुड़ी = 2,007 − 983 = 1,024 km, जो 250 km से बहुत ज़्यादा है!',
      gu: 'ભુવનેશ્વર–જલપાઈગુડી = 2,007 − 983 = 1,024 km, જે 250 km કરતાં ઘણું વધુ છે!',
    },
  },
  {
    id: 'q5',
    badge: { en: 'Question 5 of 5', hi: 'प्रश्न 5 / 5', gu: 'પ્રશ્ન 5 / 5' },
    prompt: {
      en: 'What is the distance between Guwahati (556 km) and Coimbatore JN (3,675 km)?',
      hi: 'गुवाहाटी (556 km) और कोयंबटूर जं. (3,675 km) के बीच कितनी दूरी है?',
      gu: 'ગુવાહાટી (556 km) અને કોઈમ્બતુર જં. (3,675 km) વચ્ચે કેટલું અંતર છે?',
    },
    highlightIds: ['guwahati', 'coimbatore'],
    options: ['3,119 km', '3,219 km', '3,019 km', '4,231 km'],
    correct: '3,119 km',
    why: {
      en: '3,675 − 556 = 3,119 km!',
      hi: '3,675 − 556 = 3,119 km!',
      gu: '3,675 − 556 = 3,119 km!',
    },
  },
];

export const Page7: React.FC = () => {
  const { setMascot, setMascotVisible, stopTimer } = useMascot();
  const { nextTopic, prevTopic, markCompleted } = useAppContext();
  const { tr, lang } = useI18n();

  const [stage, setStage] = useState(0);
  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  // Stage 1: Simple 2D Train Track Example (Dimapur 306 km -> Guwahati 556 km)
  const [trainDriven, setTrainDriven] = useState(false);

  // Stages 2..6: Q1..Q5 picks
  const [picks, setPicks] = useState<Record<string, string>>({});

  const curQ = stage >= 2 && stage <= 6 ? TRAIN_QUESTIONS[stage - 2] : null;
  const curPick = curQ ? picks[curQ.id] : undefined;
  const curOk = curQ ? curPick === curQ.correct : false;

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
      setMascot('happy', tr('Tap any two stops! Distance between two stations = Far km − Near km!', 'कोई दो स्टेशन चुनो! दो स्टेशनों की दूरी = बड़ी दूरी − छोटी दूरी!', 'કોઈપણ બે સ્ટેશન પસંદ કરો! બે સ્ટેશન વચ્ચેનું અંતર = મોટું અંતર − નાનું અંતર!'));
    } else if (curQ) {
      setMascot(
        curOk ? 'dance' : curPick ? 'thinking' : 'curious',
        curOk
          ? pick(lang, curQ.why.en, curQ.why.hi, curQ.why.gu)
          : tr('Check the highlighted stations on the left table and subtract Far − Near!', 'बाईं तालिका में चमकते स्टेशन देखो और बड़ी दूरी − छोटी दूरी घटाओ!', 'ડાબા કોષ્ટકમાં હાઇલાઇટ થયેલા સ્ટેશન જુઓ અને મોટું − નાનું બાદ કરો!')
      );
    }
  }, [stage, curQ, curOk, curPick, tr, lang, setMascot, setMascotVisible, stopTimer]);

  useEffect(() => {
    if (stage === 6 && curOk) markCompleted('page-7');
  }, [stage, curOk, markCompleted]);

  const clueText = curQ
    ? pick(lang, curQ.why.en, curQ.why.hi, curQ.why.gu)
    : '556 km − 306 km = 250 km';

  const answerText = curQ ? curQ.correct : '250 km';

  const next = () => {
    if (stage < TOTAL_STEPS - 1) setStage((s) => s + 1);
    else {
      markCompleted('page-7');
      nextTopic();
    }
  };

  const back = () => {
    if (stage > 0) setStage((s) => s - 1);
    else prevTopic();
  };

  const rootTap = useDoubleTapHandler(next, back);

  return (
    <div
      onClick={rootTap}
      className={`w-full h-full flex flex-col justify-between relative select-none overflow-y-auto overflow-x-hidden custom-scrollbar cursor-pointer ${
        stage === 0 ? '' : 'px-5 sm:px-10 lg:px-14 py-4'
      }`}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={`ch5-p7-s${stage}`}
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

          {/* STAGE 0: Hero */}
          {stage === 0 && (
            <HeroStageLayout
              imageSrc="/images/vivek-express.jpg"
              imageAlt="The Vivek Express train from Dibrugarh to Kanniyakumari"
              badgeIcon={<Train size={16} />}
              badgeText={tr('Page 7 · Longest Train Journey (p. 60–61)', 'पेज 7 · सबसे लंबी रेल यात्रा (पेज 60–61)', 'પાનું 7 · સૌથી લાંબી ટ્રેન મુસાફરી')}
              badgeClass="bg-indigo-100/95 text-indigo-950"
              heroTitle={tr('The Vivek Express!', 'विवेक एक्सप्रेस!', 'વિવેક એક્સપ્રેસ!')}
              heroSubText={tr(
                'India’s longest train journey from Dibrugarh (Assam) to Kanniyakumari (Tamil Nadu) — 4,187 km!',
                'भारत की सबसे लंबी रेल यात्रा: डिब्रूगढ़ (असम) से कन्याकुमारी (तमिलनाडु) — 4,187 km!',
                'ભારતની સૌથી લાંબી ટ્રેન મુસાફરી: દિબ્રુગઢથી કન્યાકુમારી — 4,187 km!'
              )}
              totalSteps={TOTAL_STEPS}
              stage={stage}
              onBack={back}
              onNext={next}
            />
          )}

          {/* STAGE 1: Ultra-Simple Visual Train Track Rule */}
          {stage === 1 && (
            <div className="flex-1 flex flex-col items-center justify-center gap-7 max-w-4xl mx-auto w-full pb-8" data-no-tap="true">
              <div className="text-center space-y-2">
                <h2 className="text-3xl sm:text-4xl font-black text-slate-900">
                  {tr('How to Find Distance Between 2 Stations?', 'दो स्टेशनों के बीच की दूरी कैसे निकालें?', 'બે સ્ટેશન વચ્ચેનું અંતર કેવી રીતે શોધવું?')}
                </h2>
                <p className="text-lg font-bold text-slate-600">
                  {tr('Rule: Far Station km − Near Station km', 'आसान नियम: दूर का स्टेशन − पास का स्टेशन', 'સહેલો નિયમ: દૂરનું સ્ટેશન − નજીકનું સ્ટેશન')}
                </p>
              </div>

              {/* Clean Single Track Visual */}
              <div className="w-full bg-white rounded-3xl border-2 border-indigo-200 p-6 sm:p-8 shadow-sm space-y-6">
                <div className="relative w-full h-16 bg-slate-100 rounded-full border-2 border-slate-300 flex items-center px-4">
                  <motion.div
                    animate={{ left: trainDriven ? '82%' : '46%' }}
                    transition={{ duration: 1.1, ease: 'easeInOut' }}
                    className="absolute text-3xl sm:text-4xl -translate-x-1/2 z-10"
                  >
                    🚂
                  </motion.div>
                  <div className="w-full flex justify-between text-xs sm:text-sm font-black text-slate-700 pointer-events-none">
                    <span>Dibrugarh (0 km)</span>
                    <span className="text-indigo-700">Dimapur (306 km)</span>
                    <span className="text-emerald-700">Guwahati (556 km)</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="text-xl sm:text-2xl font-black text-slate-900">
                    {trainDriven
                      ? '556 km − 306 km = 250 km!'
                      : tr('Tap "Drive Train" to see Dimapur → Guwahati!', 'डिमापुर → गुवाहाटी देखने के लिए "ट्रेन चलाएँ" दबाओ!', 'દિમાપુર → ગુવાહાટી જોવા "ટ્રેન ચલાવો" દબાવો!')}
                  </div>
                  <button
                    type="button"
                    onClick={() => setTrainDriven((d) => !d)}
                    className="px-6 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-black text-base shadow-md cursor-pointer"
                  >
                    {trainDriven ? tr('Reset Train', 'वापस लाएँ', 'પાછી લાવો') : tr('Drive Train 🚂', 'ट्रेन चलाएँ 🚂', 'ટ્રેન ચલાવો 🚂')}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STAGES 2..6: One-by-One Questions (Left: Station Table with Highlights, Right: Clean Question + Options) */}
          {curQ && (
            <div className="flex-1 flex flex-col items-center justify-center max-w-6xl mx-auto w-full pb-6">
              <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                {/* Left: Clean Station Table */}
                <div className="md:col-span-5 bg-white rounded-3xl border-2 border-slate-200 p-4 shadow-sm" data-no-tap="true">
                  <div className="text-xs font-black uppercase tracking-wider text-indigo-600 mb-2 px-2">
                    🚂 Vivek Express (From Dibrugarh)
                  </div>
                  <div className="divide-y divide-slate-100">
                    {VIVEK_STOPS.map((st) => {
                      const hi = curQ.highlightIds.includes(st.id);
                      return (
                        <div
                          key={st.id}
                          className={`flex items-center justify-between px-3 py-2 rounded-xl text-sm font-black ${
                            hi ? 'bg-amber-100 text-amber-950' : 'text-slate-700'
                          }`}
                        >
                          <span>#{st.stNo} {st.name}</span>
                          <span className={hi ? 'text-indigo-700' : 'text-slate-500'}>{st.km.toLocaleString()} km</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right: Plain Question + Options */}
                <div className="md:col-span-7 flex flex-col gap-5" data-no-tap="true">
                  <span className="self-start px-4 py-1.5 rounded-full bg-indigo-100 text-indigo-800 font-black text-sm">
                    {pick(lang, curQ.badge.en, curQ.badge.hi, curQ.badge.gu)}
                  </span>

                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-snug">
                    {pick(lang, curQ.prompt.en, curQ.prompt.hi, curQ.prompt.gu)}
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {curQ.options.map((opt) => {
                      const picked = curPick === opt;
                      const isCorrect = opt === curQ.correct;
                      let btnStyle = 'bg-white border-slate-300 text-slate-900 hover:border-indigo-500 hover:bg-indigo-50/40';
                      if (picked && isCorrect) btnStyle = 'bg-emerald-500 border-emerald-700 text-white shadow-lg scale-[1.02]';
                      else if (picked && !isCorrect) btnStyle = 'bg-rose-500 border-rose-700 text-white shadow-lg';

                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setPicks((p) => ({ ...p, [curQ.id]: opt }))}
                          className={`py-4 px-5 rounded-2xl border-2 border-b-4 font-black text-lg text-left cursor-pointer transition flex items-center justify-between gap-2 ${btnStyle}`}
                        >
                          <span>{opt}</span>
                          {picked && isCorrect && <Check size={22} className="shrink-0" />}
                          {picked && !isCorrect && <X size={22} className="shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
