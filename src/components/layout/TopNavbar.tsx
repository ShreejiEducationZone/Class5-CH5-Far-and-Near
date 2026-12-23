import React, { useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import { roadmap } from '../../data/roadmap';
import {
  CHAPTER_META_I18N,
  LANG_SHORT_LABEL,
  LANG_TOOLTIP,
  ROADMAP_I18N,
  useI18n,
} from '../../i18n/useI18n';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  MousePointer2,
  Info,
  Expand,
  Minus,
  Plus,
  X,
  Globe,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const TopNavbar: React.FC = () => {
  const {
    revealAnswers,
    isPointerMode,
    contentZoom,
    toggleRevealAnswers,
    togglePointerMode,
    zoomIn,
    zoomOut,
    resetZoom,
    nextTopic,
    prevTopic,
    currentTopicId,
    setCurrentTopic,
  } = useAppContext();

  const { lang, tr, cycleLanguage } = useI18n();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const meta = CHAPTER_META_I18N[lang];

  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.log(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  };

  return (
    <>
      <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-xl border-b border-blue-100/60 px-3 sm:px-4 py-1.5 flex items-center justify-between flex-shrink-0 min-h-[44px]">
        <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-[13px] font-medium whitespace-nowrap overflow-x-auto no-scrollbar flex-1">
          <span className="text-blue-500 hover:text-blue-600 cursor-pointer transition-colors">
            {meta.board}
          </span>
          <span className="w-1 h-1 rounded-full bg-gray-300 flex-shrink-0"></span>
          <span className="text-gray-500 hover:text-gray-700 cursor-pointer transition-colors">
            {meta.grade}
          </span>
          <span className="w-1 h-1 rounded-full bg-gray-300 flex-shrink-0"></span>
          <span className="text-gray-400 truncate">
            {meta.chapterCode} · {meta.chapterTitle}
          </span>
        </div>

        <div className="flex items-center gap-0.5 sm:gap-1 bg-gray-50 p-0.5 rounded-full border border-gray-200/70 flex-shrink-0 mx-1.5">
          <ControlButton
            icon={<Eye size={14} />}
            active={revealAnswers}
            onClick={toggleRevealAnswers}
            label={
              revealAnswers
                ? tr('Hide Answers', 'उत्तर छिपाएँ', 'જવાબો છુપાવો')
                : tr('Reveal Answers', 'उत्तर दिखाएँ', 'જવાબો બતાવો')
            }
          />
          <div className="w-px h-4 bg-gray-200 mx-0.5 hidden sm:block"></div>
          <ControlButton
            icon={<MousePointer2 size={14} />}
            active={isPointerMode}
            onClick={togglePointerMode}
            label={tr('Pointer', 'पॉइंटर', 'પોઇન્ટર')}
          />
          <ControlButton
            icon={<Info size={14} />}
            active={isDrawerOpen}
            onClick={() => setIsDrawerOpen(true)}
            label={tr('Index', 'विषय-सूची', 'અનુક્રમણિકા')}
          />
        </div>

        <div className="flex items-center gap-1.5 ml-1.5 flex-shrink-0">
          <button
            type="button"
            onClick={cycleLanguage}
            title={LANG_TOOLTIP[lang]}
            aria-label={LANG_TOOLTIP[lang]}
            className="inline-flex items-center gap-1 bg-gray-50 hover:bg-blue-50 text-gray-700 hover:text-blue-700 rounded-full border border-gray-200/80 px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer"
          >
            <Globe size={14} className="text-blue-600" />
            <span>{LANG_SHORT_LABEL[lang]}</span>
          </button>

          <div className="flex items-center gap-0.5 bg-gray-50 rounded-full border border-gray-200/70 p-0.5">
            <button
              onClick={zoomOut}
              disabled={contentZoom <= 0.8}
              className="p-1.5 rounded-full text-gray-500 hover:bg-white hover:text-gray-800 disabled:opacity-35 disabled:cursor-default transition-colors cursor-pointer"
              title={tr('Zoom Out', 'छोटा करें', 'ઝૂમ આઉટ')}
              aria-label={tr('Zoom Out', 'छोटा करें', 'ઝૂમ આઉટ')}
            >
              <Minus size={14} />
            </button>
            {contentZoom !== 1 && (
              <button
                onClick={resetZoom}
                className="px-1.5 text-[11px] font-bold text-blue-600 hover:text-blue-700 cursor-pointer tabular-nums"
                title={tr('Reset Zoom to 100%', 'ज़ूम 100% पर रीसेट करें', 'ઝૂમ 100% પર રીસેટ કરો')}
              >
                {Math.round(contentZoom * 100)}%
              </button>
            )}
            <button
              onClick={zoomIn}
              disabled={contentZoom >= 1.4}
              className="p-1.5 rounded-full text-gray-500 hover:bg-white hover:text-gray-800 disabled:opacity-35 disabled:cursor-default transition-colors cursor-pointer"
              title={tr('Zoom In', 'बड़ा करें', 'ઝૂમ ઇન')}
              aria-label={tr('Zoom In', 'बड़ा करें', 'ઝૂમ ઇન')}
            >
              <Plus size={14} />
            </button>
          </div>

          <div className="flex items-center gap-0.5 bg-gray-50 rounded-full border border-gray-200/70 p-0.5">
            <button
              onClick={prevTopic}
              className="p-1.5 rounded-full text-gray-500 hover:bg-white hover:text-gray-800 transition-colors cursor-pointer"
              title={tr('Previous', 'पिछला', 'પાછળ')}
            >
              <ChevronLeft size={14} />
            </button>
            <button
              onClick={nextTopic}
              className="p-1.5 rounded-full text-gray-500 hover:bg-white hover:text-gray-800 transition-colors cursor-pointer"
              title={tr('Next', 'अगला', 'આગળ')}
            >
              <ChevronRight size={14} />
            </button>
            <div className="w-px h-3.5 bg-gray-200 mx-0.5"></div>
            <button
              onClick={handleFullscreen}
              className="p-1.5 rounded-full text-gray-500 hover:bg-white hover:text-gray-800 transition-colors cursor-pointer"
              title={tr('Fullscreen', 'पूर्ण स्क्रीन', 'ફુલસ્ક્રીન')}
            >
              <Expand size={14} />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {isDrawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDrawerOpen(false)}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-72 bg-white shadow-2xl z-50 flex flex-col"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                <h2 className="text-base font-bold text-gray-900 font-outfit">
                  {tr('Index', 'विषय-सूची', 'અનુક્રમણિકા')}
                </h2>
                <button
                  onClick={() => setIsDrawerOpen(false)}
                  className="p-1.5 rounded-full text-gray-500 hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-3 space-y-1.5 custom-scrollbar">
                {roadmap.map((topic) => {
                  const isActive = currentTopicId === topic.id;
                  const titleText = ROADMAP_I18N[topic.id]?.[lang] ?? topic.title;
                  return (
                    <button
                      key={topic.id}
                      onClick={() => {
                        setCurrentTopic(topic.id);
                        setIsDrawerOpen(false);
                      }}
                      className={`w-full flex items-start text-left px-3 py-2.5 rounded-xl transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-blue-50 border-blue-200 text-blue-700'
                          : 'bg-transparent hover:bg-gray-50 hover:border-gray-200 text-gray-700'
                      }`}
                    >
                      <span className={`leading-tight ${isActive ? 'text-blue-700 font-semibold' : 'text-gray-800 font-medium'}`}>
                        <span className="mr-1.5">•</span>
                        {titleText}
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

const ControlButton: React.FC<{
  icon: React.ReactNode;
  active: boolean;
  onClick: () => void;
  label: string;
}> = ({ icon, active, onClick, label }) => (
  <button
    onClick={onClick}
    title={label}
    className={`p-1.5 rounded-full transition-colors cursor-pointer ${
      active
        ? 'bg-white shadow-xs text-blue-600 ring-1 ring-gray-200'
        : 'text-gray-500 hover:bg-white/60 hover:text-gray-900'
    }`}
  >
    {icon}
  </button>
);
