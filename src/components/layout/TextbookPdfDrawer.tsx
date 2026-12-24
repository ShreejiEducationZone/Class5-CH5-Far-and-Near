import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import {
  BOOK_START_PAGE,
  PDF_AUDIT_BLOCKS,
  PDF_TOTAL_PAGES,
  PdfAuditBlock,
  bookPageToPdfPage,
} from '../../data/pdfAuditMap';
import { roadmap } from '../../data/roadmap';
import { useI18n } from '../../i18n/useI18n';

const TEXTBOOK_PAGE_MODULES = import.meta.glob<string>(
  '../../assets/textbook/page-*.webp',
  { eager: true, import: 'default' }
);

const TEXTBOOK_PAGE_IMAGES: string[] = Object.keys(TEXTBOOK_PAGE_MODULES)
  .sort()
  .map((key) => TEXTBOOK_PAGE_MODULES[key]);

interface TextbookPdfDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TextbookPdfDrawer: React.FC<TextbookPdfDrawerProps> = ({ isOpen, onClose }) => {
  const { currentTopicId, jumpToSlide } = useAppContext();
  const { tr } = useI18n();

  const activeTopic = useMemo(
    () => roadmap.find((t) => t.id === currentTopicId) ?? roadmap[0],
    [currentTopicId]
  );

  const [pdfPage, setPdfPage] = useState<number>(() => bookPageToPdfPage(activeTopic.bookPage));
  const [zoom, setZoom] = useState<number>(1);
  const [hoveredBlock, setHoveredBlock] = useState<PdfAuditBlock | null>(null);
  const [viewportWidth, setViewportWidth] = useState<number>(560);
  const [isImgLoading, setIsImgLoading] = useState<boolean>(true);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const wasOpenRef = useRef(false);

  // Sync textbook page to active simulation lesson whenever drawer opens
  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      setPdfPage(bookPageToPdfPage(activeTopic.bookPage));
      setHoveredBlock(null);
    }
    wasOpenRef.current = isOpen;
  }, [isOpen, activeTopic.bookPage]);

  // Close on Escape and support arrow navigation when open
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'SELECT' || tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowLeft') {
        setPdfPage((p) => Math.max(1, p - 1));
      } else if (e.key === 'ArrowRight') {
        setPdfPage((p) => Math.min(PDF_TOTAL_PAGES, p + 1));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Measure available container width for crisp page fitting
  useEffect(() => {
    if (!isOpen) return;
    const el = scrollContainerRef.current;
    if (!el) return;

    const measure = () => {
      const w = el.clientWidth;
      if (w > 120) setViewportWidth(w);
    };
    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [isOpen]);

  // Clear hover, mark image loading, and preload adjacent pages when switching pages
  useEffect(() => {
    setHoveredBlock(null);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
    if (!isOpen) return;
    setIsImgLoading(true);
    [pdfPage - 2, pdfPage].forEach((idx) => {
      const src = TEXTBOOK_PAGE_IMAGES[idx];
      if (src) {
        const img = new Image();
        img.src = src;
      }
    });
  }, [pdfPage, isOpen]);

  const pageBlocks = useMemo(
    () => PDF_AUDIT_BLOCKS.filter((b) => b.pdfPage === pdfPage),
    [pdfPage]
  );

  const currentBookPage = BOOK_START_PAGE + pdfPage - 1;
  const pageImageSrc = TEXTBOOK_PAGE_IMAGES[pdfPage - 1] ?? '';
  const fittedPageWidth = Math.round(Math.max(260, viewportWidth - 36) * zoom);

  const handleBlockClick = (block: PdfAuditBlock) => {
    if (block.covered && block.topicId) {
      jumpToSlide(block.topicId, block.slide ?? 1);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Subtle click-away backdrop keeping left simulation visible */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/15 z-50"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 260 }}
            aria-label={tr('NCERT Textbook Viewer', 'NCERT पुस्तक व्यूअर', 'NCERT પાઠ્યપુસ્તક')}
            className="fixed top-0 right-0 h-full w-[52vw] min-w-[500px] max-w-[780px] max-sm:w-[96vw] max-sm:min-w-0 bg-white shadow-2xl border-l border-slate-200 z-50 flex flex-col"
          >
            {/* Header Row 1: Title + Close */}
            <div className="px-4 py-3 border-b border-slate-200/80 flex items-center justify-between gap-3 shrink-0 bg-white">
              <div className="flex items-center gap-2 min-w-0">
                <BookOpen size={16} className="text-blue-600 shrink-0" />
                <h2 className="text-sm font-bold text-slate-900 truncate">
                  {tr('NCERT Textbook · Ch 5 Far and Near', 'NCERT पुस्तक · अध्याय 5 पास और दूर', 'NCERT પાઠ્યપુસ્તક · પ્રકરણ 5')}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label={tr('Close textbook viewer', 'पुस्तक बंद करें', 'પુસ્તક બંધ કરો')}
                className="p-1.5 rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors cursor-pointer shrink-0"
              >
                <X size={18} />
              </button>
            </div>

            {/* Header Row 2: Page Switcher + Zoom */}
            <div className="px-4 py-2 border-b border-slate-200/80 bg-slate-50/70 flex items-center justify-between gap-2 shrink-0">
              {/* Page Selector with round < > buttons */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPdfPage((p) => Math.max(1, p - 1))}
                  disabled={pdfPage <= 1}
                  title={tr('Previous book page', 'पिछला पृष्ठ', 'પાછળનું પાનું')}
                  aria-label={tr('Previous book page', 'पिछला पृष्ठ', 'પાછળનું પાનું')}
                  className="w-7 h-7 rounded-full border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-35 disabled:cursor-default flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft size={15} />
                </button>
                <select
                  value={pdfPage}
                  onChange={(e) => setPdfPage(Number(e.target.value))}
                  aria-label={tr('Select textbook page', 'पुस्तक पृष्ठ चुनें', 'પાઠ્યપુસ્તક પાનું પસંદ કરો')}
                  className="h-7 px-2.5 rounded-full border border-slate-200 bg-white text-xs font-semibold text-slate-800 tabular-nums cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                >
                  {Array.from({ length: PDF_TOTAL_PAGES }, (_, idx) => {
                    const pNum = idx + 1;
                    const bNum = BOOK_START_PAGE + idx;
                    return (
                      <option key={pNum} value={pNum}>
                        Book p. {bNum} ({pNum}/{PDF_TOTAL_PAGES})
                      </option>
                    );
                  })}
                </select>
                <button
                  type="button"
                  onClick={() => setPdfPage((p) => Math.min(PDF_TOTAL_PAGES, p + 1))}
                  disabled={pdfPage >= PDF_TOTAL_PAGES}
                  title={tr('Next book page', 'अगला पृष्ठ', 'આગળનું પાનું')}
                  aria-label={tr('Next book page', 'अगला पृष्ठ', 'આગળનું પાનું')}
                  className="w-7 h-7 rounded-full border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-35 disabled:cursor-default flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight size={15} />
                </button>
              </div>

              {/* Zoom Controls */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.75, Math.round((z - 0.15) * 100) / 100))}
                  disabled={zoom <= 0.75}
                  title={tr('Zoom out', 'ज़ूम आउट', 'ઝૂમ આઉટ')}
                  aria-label={tr('Zoom out', 'ज़ूम आउट', 'ઝૂમ આઉટ')}
                  className="w-7 h-7 rounded-full border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-35 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ZoomOut size={13} />
                </button>
                <span className="text-[11px] font-semibold text-slate-600 tabular-nums w-10 text-center">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(1.5, Math.round((z + 0.15) * 100) / 100))}
                  disabled={zoom >= 1.5}
                  title={tr('Zoom in', 'ज़ूम इन', 'ઝૂમ ઇન')}
                  aria-label={tr('Zoom in', 'ज़ूम इन', 'ઝૂમ ઇન')}
                  className="w-7 h-7 rounded-full border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-35 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ZoomIn size={13} />
                </button>
              </div>
            </div>

            {/* Rendered Textbook Page + Interactive Highlight Overlays */}
            <div
              ref={scrollContainerRef}
              className="flex-1 overflow-auto bg-slate-100/90 p-4 flex justify-center items-start custom-scrollbar"
            >
              <div
                className="relative inline-block bg-white shadow-md rounded-sm border border-slate-200/80 shrink-0 min-h-[320px]"
                style={{ width: `${fittedPageWidth}px` }}
              >
                {pageImageSrc && (
                  <img
                    key={pageImageSrc}
                    src={pageImageSrc}
                    alt={`NCERT Class 5 Maths Ch 5 Book p. ${currentBookPage}`}
                    onLoad={() => setIsImgLoading(false)}
                    onError={() => setIsImgLoading(false)}
                    className={`block w-full h-auto select-none transition-opacity duration-150 ${
                      isImgLoading ? 'opacity-40' : 'opacity-100'
                    }`}
                    draggable={false}
                  />
                )}

                {/* Interactive Bounding Highlight Overlays */}
                <div className="absolute inset-0 z-10">
                  {pageBlocks.map((block) => {
                    const isActiveTopic = block.covered && block.topicId === currentTopicId;
                    const isHovered = hoveredBlock?.id === block.id;

                    const boxStyle = block.covered
                      ? isActiveTopic
                        ? 'bg-blue-500/16 border-2 border-blue-600/85 hover:bg-blue-500/24'
                        : 'bg-emerald-500/10 border border-emerald-600/50 hover:bg-emerald-500/22 hover:border-emerald-600/85'
                      : 'bg-amber-500/14 border border-dashed border-amber-600/85 hover:bg-amber-500/24';

                    const tagStyle = block.covered
                      ? isActiveTopic
                        ? 'bg-blue-600 text-white'
                        : 'bg-emerald-700 text-white'
                      : 'bg-amber-600 text-white';

                    const showTooltipBelow = block.topPct < 18;

                    return (
                      <button
                        key={block.id}
                        type="button"
                        onMouseEnter={() => setHoveredBlock(block)}
                        onMouseLeave={() => setHoveredBlock(null)}
                        onFocus={() => setHoveredBlock(block)}
                        onBlur={() => setHoveredBlock(null)}
                        onClick={() => handleBlockClick(block)}
                        aria-label={
                          block.covered
                            ? `${block.title} — Page ${block.pageNumber} Slide ${block.slide}`
                            : `${block.title} — Not Covered`
                        }
                        style={{
                          top: `${block.topPct}%`,
                          left: `${block.leftPct}%`,
                          width: `${block.widthPct}%`,
                          height: `${block.heightPct}%`,
                        }}
                        className={`absolute rounded-md transition-colors cursor-pointer text-left group focus:outline-none ${boxStyle} ${
                          isHovered ? 'z-30' : 'z-10'
                        }`}
                      >
                        <span
                          className={`pointer-events-none absolute -top-2.5 right-1 px-1.5 py-0.5 rounded text-[10px] font-bold leading-none tabular-nums whitespace-nowrap shadow-xs ${tagStyle}`}
                        >
                          {block.covered
                            ? `P${block.pageNumber} · S${block.slide}`
                            : tr('Not Covered', 'कवर नहीं', 'બાકી')}
                        </span>

                        {isHovered && (
                          <span
                            className={`pointer-events-none absolute left-0 max-w-[280px] px-2.5 py-1.5 rounded-lg bg-slate-900 text-white text-[11px] leading-snug shadow-lg z-40 ${
                              showTooltipBelow ? 'top-full mt-1.5' : 'bottom-full mb-1.5'
                            }`}
                          >
                            <span className="block font-bold tabular-nums">
                              {block.covered
                                ? `Page ${block.pageNumber} · Slide ${block.slide}${block.stepLabel ? ` · ${block.stepLabel}` : ''}`
                                : tr('Not Covered in Simulation', 'सिमुलेशन में शामिल नहीं', 'સિમ્યુલેશનમાં સામેલ નથી')}
                            </span>
                            <span className="block text-slate-300 text-[10px] mt-0.5">
                              {block.note ?? block.title}
                            </span>
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
