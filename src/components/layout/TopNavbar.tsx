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
  X,
  Globe,
  BookOpen,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { TextbookPdfDrawer } from './TextbookPdfDrawer';

export const TopNavbar: React.FC = () => {
  const {
    revealAnswers,
    isPointerMode,
    toggleRevealAnswers,
    togglePointerMode,
    nextTopic,
    prevTopic,
    currentTopicId,
    completedTopics,
    setCurrentTopic,
  } = useAppContext();

  const { lang, tr, cycleLanguage } = useI18n();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isPdfOpen, setIsPdfOpen] = useState(false);
  const meta = CHAPTER_META_I18N[lang];
  const currentIdx = roadmap.findIndex((t) => t.id === currentTopicId);

  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  return (
    <>
      <header className="sticky top-0 z-20 min-h-[44px] bg-white/45 backdrop-blur-xl border-b border-white/65 px-4 py-1.5 flex items-center justify-between gap-3 shrink-0">
        {/* Zone 1: Left Breadcrumb */}
        <div className="flex items-center gap-1.5 text-[13px] font-medium whitespace-nowrap min-w-0 flex-1">
          <button
            type="button"
            onClick={() => setCurrentTopic('page-1')}
            className="text-blue-600 hover:text-blue-700 font-semibold transition-colors cursor-pointer"
          >
            {meta.board}
          </button>
          <span className="text-slate-400">•</span>
          <span className="text-slate-600">{meta.grade}</span>
          <span className="text-slate-400">•</span>
          <span className="text-slate-700 font-medium truncate">
            {lang === 'en' ? `Ch 5 ${meta.chapterTitle}` : `${meta.chapterCode} ${meta.chapterTitle}`}
          </span>
        </div>

        {/* Zone 2: Center Glass Pill */}
        <div className="flex items-center gap-1 bg-white/65 p-0.5 rounded-full border border-white/80 shrink-0">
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
          <ControlButton
            icon={<MousePointer2 size={14} />}
            active={isPointerMode}
            onClick={togglePointerMode}
            label={tr('Pointer Mode', 'पॉइंटर मोड', 'પોઇન્ટર મોડ')}
          />
          <ControlButton
            icon={<Info size={14} />}
            active={isDrawerOpen}
            onClick={() => setIsDrawerOpen(true)}
            label={tr('Topic Index', 'विषय-सूची', 'અનુક્રમણિકા')}
          />
          <ControlButton
            icon={<BookOpen size={14} />}
            active={isPdfOpen}
            onClick={() => setIsPdfOpen(true)}
            label={tr('Book PDF', 'पुस्तक PDF', 'પુસ્તક PDF')}
          />
        </div>

        {/* Zone 3: Right Navigation Pill (+ subtle language switcher) */}
        <div className="flex items-center justify-end gap-2 flex-1 shrink-0">
          <button
            type="button"
            onClick={cycleLanguage}
            title={LANG_TOOLTIP[lang]}
            aria-label={LANG_TOOLTIP[lang]}
            className="inline-flex items-center gap-1 bg-white/65 hover:bg-white text-slate-700 hover:text-blue-700 rounded-full border border-white/80 px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer"
          >
            <Globe size={13} className="text-blue-600" />
            <span>{LANG_SHORT_LABEL[lang]}</span>
          </button>

          <div className="flex items-center gap-0.5 bg-white/65 rounded-full border border-white/80 p-0.5">
            <button
              type="button"
              onClick={prevTopic}
              disabled={currentIdx <= 0}
              className="p-1.5 rounded-full text-slate-600 hover:bg-white hover:text-slate-900 disabled:opacity-35 disabled:cursor-default transition-colors cursor-pointer"
              title={tr('Previous Page', 'पिछला पृष्ठ', 'પાછળનું પાનું')}
              aria-label={tr('Previous Page', 'पिछला पृष्ठ', 'પાછળનું પાનું')}
            >
              <ChevronLeft size={14} />
            </button>
            <button
              type="button"
              onClick={nextTopic}
              disabled={currentIdx >= roadmap.length - 1}
              className="p-1.5 rounded-full text-slate-600 hover:bg-white hover:text-slate-900 disabled:opacity-35 disabled:cursor-default transition-colors cursor-pointer"
              title={tr('Next Page', 'अगला पृष्ठ', 'આગળનું પાનું')}
              aria-label={tr('Next Page', 'अगला पृष्ठ', 'આગળનું પાનું')}
            >
              <ChevronRight size={14} />
            </button>
            <div className="w-px h-3.5 bg-slate-200 mx-0.5" />
            <button
              type="button"
              onClick={handleFullscreen}
              className="p-1.5 rounded-full text-slate-600 hover:bg-white hover:text-slate-900 transition-colors cursor-pointer"
              title={tr('Fullscreen', 'पूर्ण स्क्रीन', 'ફુલસ્ક્રીન')}
              aria-label={tr('Fullscreen', 'पूर्ण स्क्रीन', 'ફુલસ્ક્રીન')}
            >
              <Expand size={14} />
            </button>
          </div>
        </div>
      </header>

      {/* Topic Index Drawer */}
      <AnimatePresence>
        {isDrawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDrawerOpen(false)}
              className="fixed inset-0 bg-slate-900/20 backdrop-blur-xs z-50"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              className="fixed top-0 right-0 h-full w-88 max-w-[92vw] bg-white shadow-2xl z-50 flex flex-col"
            >
              <div className="flex items-start justify-between px-5 py-4 border-b border-slate-100">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    {tr('Chapter 5 Index', 'अध्याय 5 विषय-सूची', 'પ્રકરણ 5 અનુક્રમણિકા')}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {tr(
                      'Pick by red textbook label or page number',
                      'लाल पुस्तक लेबल या पृष्ठ संख्या से चुनें',
                      'લાલ પાઠ્યપુસ્તક લેબલ અથવા પાના નંબરથી પસંદ કરો'
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(false)}
                  aria-label="Close index"
                  className="p-1.5 rounded-full text-slate-500 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-3 space-y-1.5 custom-scrollbar">
                {roadmap.map((topic, index) => {
                  const isActive = currentTopicId === topic.id;
                  const isCompleted = completedTopics.includes(topic.id);
                  const num = index + 1;
                  const prevTopicItem = index > 0 ? roadmap[index - 1] : null;
                  const showSectionHeader =
                    !prevTopicItem || prevTopicItem.sectionLabel !== topic.sectionLabel;
                  const titleText = ROADMAP_I18N[topic.id]?.[lang] ?? topic.title;

                  return (
                    <React.Fragment key={topic.id}>
                      {showSectionHeader && (
                        <div className={`flex items-center gap-2.5 ${index > 0 ? 'pt-3 pb-1' : 'pb-1'}`}>
                          <span className="bg-red-600 text-white rounded-full px-2.5 py-0.5 text-[11px] font-bold shrink-0">
                            {topic.sectionLabel}
                          </span>
                          <div className="flex-1 h-px bg-slate-200" />
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setCurrentTopic(topic.id);
                          setIsDrawerOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 text-left px-2.5 py-2 rounded-xl border transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-blue-50/90 border-blue-200 text-blue-800'
                            : 'bg-transparent border-transparent hover:bg-slate-50 hover:border-slate-200/80 text-slate-800'
                        }`}
                      >
                        <span
                          className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold tabular-nums shrink-0 ${
                            isActive
                              ? 'bg-blue-600 text-white'
                              : isCompleted
                                ? 'bg-green-100 text-green-700'
                                : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {num}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div
                            className={`text-sm leading-snug truncate ${
                              isActive ? 'text-blue-800 font-semibold' : 'text-slate-800 font-medium'
                            }`}
                          >
                            {titleText}
                          </div>
                          <div className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                            {topic.partLabel} · Book p. {topic.bookPage}
                          </div>
                        </div>
                      </button>
                    </React.Fragment>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Half-Page NCERT Textbook PDF Auditor Drawer */}
      <TextbookPdfDrawer isOpen={isPdfOpen} onClose={() => setIsPdfOpen(false)} />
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
    type="button"
    onClick={onClick}
    title={label}
    aria-label={label}
    className={`p-1.5 rounded-full transition-colors cursor-pointer ${
      active
        ? 'bg-white shadow-xs text-blue-600 ring-1 ring-slate-200/80'
        : 'text-slate-600 hover:bg-white/80 hover:text-slate-900'
    }`}
  >
    {icon}
  </button>
);
