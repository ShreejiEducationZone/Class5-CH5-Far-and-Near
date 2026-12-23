import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CHAPTER_META_I18N, useI18n } from '../../i18n/useI18n';

// Staggered glass-tile rows matching the reference poster's stepped silhouette
const TILE_ROWS: number[][] = [
  [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 0, 0],
  [1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];

export const SplashScreen: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const { lang } = useI18n();
  const meta = CHAPTER_META_I18N[lang];
  const [isVisible, setIsVisible] = useState(true);
  const onCompleteRef = useRef(onComplete);
  const dismissedRef = useRef(false);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    let exitTimer: number | undefined;

    const dismiss = () => {
      if (dismissedRef.current) return;
      dismissedRef.current = true;
      setIsVisible(false);
      exitTimer = window.setTimeout(() => {
        onCompleteRef.current();
      }, 450);
    };

    const showTimer = window.setTimeout(dismiss, 3200);

    return () => {
      window.clearTimeout(showTimer);
      if (exitTimer !== undefined) window.clearTimeout(exitTimer);
    };
  }, []);

  const handleSkip = () => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    setIsVisible(false);
    window.setTimeout(() => {
      onCompleteRef.current();
    }, 300);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="splash"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.4, 0, 0.2, 1] }}
          onClick={handleSkip}
          className="fixed inset-0 z-50 flex flex-col items-center justify-start pt-14 sm:pt-20 bg-[#F4F4F7] overflow-hidden cursor-pointer select-none"
        >
          {/* Subtle vertical architectural grid lines */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(15, 23, 42, 0.055) 1px, transparent 1px)',
              backgroundSize: 'calc(100% / 12) 100%',
            }}
          />

          {/* Ambient Violet Glow Behind the Bottom Glass Tiles */}
          <div
            className="absolute -bottom-24 left-1/4 w-[70vw] h-[62vh] rounded-full blur-[90px] pointer-events-none opacity-85"
            style={{
              background:
                'radial-gradient(circle at 45% 55%, #8B5CF6 0%, #A855F7 40%, #D8B4FE 72%, transparent 100%)',
            }}
          />
          <div
            className="absolute bottom-0 -left-16 w-[45vw] h-[45vh] rounded-full blur-[80px] pointer-events-none opacity-75"
            style={{
              background: 'radial-gradient(circle, #C084FC 0%, #E9D5FF 65%, transparent 100%)',
            }}
          />

          {/* 3D Frosted Bevelled Glass Tile Matrix in Lower Half */}
          <div className="absolute bottom-0 inset-x-0 h-[56vh] sm:h-[60vh] pointer-events-none grid grid-rows-6">
            {TILE_ROWS.map((row, rIdx) => (
              <div key={rIdx} className="grid grid-cols-12 h-full">
                {row.map((active, cIdx) => (
                  <motion.div
                    key={`${rIdx}-${cIdx}`}
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: active ? 1 : 0, scale: active ? 1 : 0.92 }}
                    transition={{ duration: 0.45, delay: 0.04 * rIdx + 0.015 * cIdx }}
                    className={active ? 'relative rounded-[6px] m-[1px]' : ''}
                    style={
                      active
                        ? {
                            background:
                              'linear-gradient(135deg, rgba(255,255,255,0.48) 0%, rgba(255,255,255,0.12) 48%, rgba(126,34,206,0.14) 100%)',
                            boxShadow:
                              'inset 1.5px 1.5px 3px rgba(255,255,255,0.65), inset -2px -2px 6px rgba(107,33,168,0.14), 0 4px 16px rgba(139,92,246,0.08)',
                            backdropFilter: 'blur(10px)',
                          }
                        : undefined
                    }
                  />
                ))}
              </div>
            ))}
          </div>

          {/* Clean Centered Content: Red NCERT Badge + Welcome + Chapter 5: Far and Near */}
          <div className="relative z-10 flex flex-col items-center text-center px-6">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="px-5 py-1.5 rounded-2xl bg-rose-600 text-white font-semibold uppercase tracking-widest text-xs sm:text-sm shadow-sm mb-5"
            >
              {meta.board}
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-6xl sm:text-8xl lg:text-[6.5rem] font-semibold tracking-tight text-[#1E1E24] leading-[0.95] mb-3"
            >
              Welcome
            </motion.h1>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-2xl sm:text-4xl lg:text-[2.6rem] font-medium tracking-tight bg-clip-text text-transparent"
              style={{
                backgroundImage: 'linear-gradient(135deg, #7E22CE 0%, #9333EA 50%, #A855F7 100%)',
              }}
            >
              {meta.chapterCode}: {meta.chapterTitle}
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
