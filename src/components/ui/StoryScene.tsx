import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';

export interface StorySceneProps {
  /** Image URL or local `/images/...` path for the background story illustration. */
  imageUrl?: string;
  imageAlt?: string;
  /** Optional character/narrator pill above the typing narration text. */
  speaker?: string;
  /** Full story text revealed smoothly with a typing animation. */
  storyText: string;
  /** Typing speed in milliseconds per character (default 22ms). */
  speedMs?: number;
  /** Optional interactive content (omit Next buttons so Tap = Next works naturally). */
  children?: React.ReactNode;
  className?: string;
}

/**
 * Full-bleed atmospheric story frame with a dark bottom gradient scrim
 * and crisp white typing narration. While typing, a tap finishes the text;
 * once complete, tapping bubbles up cleanly to Tap = Next / Double Tap = Back.
 */
export const StoryScene: React.FC<StorySceneProps> = ({
  imageUrl,
  imageAlt = 'Story background illustration',
  speaker,
  storyText,
  speedMs = 22,
  children,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [typedCount, setTypedCount] = useState(0);

  useEffect(() => {
    setTypedCount(0);
    if (!storyText) return;
    const timer = window.setInterval(() => {
      setTypedCount((prev) => {
        if (prev >= storyText.length) {
          window.clearInterval(timer);
          return prev;
        }
        return prev + 1;
      });
    }, speedMs);

    return () => window.clearInterval(timer);
  }, [storyText, speedMs]);

  const isTypingDone = typedCount >= storyText.length;

  return (
    <div
      onClick={(e) => {
        if (!isTypingDone) {
          e.stopPropagation();
          setTypedCount(storyText.length);
        }
      }}
      className={`relative w-full max-w-[1440px] flex-1 min-h-[440px] sm:min-h-[520px] lg:min-h-[580px] rounded-3xl overflow-hidden border border-slate-200/80 shadow-lg flex flex-col justify-end bg-slate-900 ${className}`}
    >
      {/* Background Story Artwork (unobstructed across top/center) */}
      {imageUrl && !imgFailed && (
        <img
          src={imageUrl}
          alt={imageAlt}
          onError={() => setImgFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-top select-none"
        />
      )}

      {/* Smooth Bottom Dark Gradient Scrim only */}
      <div
        className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/65 via-[34%] to-transparent pointer-events-none"
        aria-hidden="true"
      />

      {/* Crisp White Typing Narration Anchored Directly Over Bottom Scrim */}
      <div className="relative z-10 px-6 pb-7 pt-20 sm:px-10 sm:pb-9 flex flex-col gap-3.5 text-left">
        {speaker && (
          <span className="self-start inline-flex items-center px-3.5 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-amber-200 text-xs sm:text-sm font-bold tracking-wide shadow-xs">
            {speaker}
          </span>
        )}

        <p className="text-lg sm:text-2xl lg:text-[1.65rem] font-medium text-white leading-relaxed drop-shadow-sm min-h-[3.75rem] max-w-4xl">
          {storyText.slice(0, typedCount)}
          {!isTypingDone && (
            <motion.span
              animate={{ opacity: [1, 0, 1] }}
              transition={{ duration: 0.7, repeat: Infinity }}
              className="inline-block w-0.5 h-6 bg-amber-300 ml-1 align-middle"
            />
          )}
        </p>

        {isTypingDone && children && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-wrap gap-3"
          >
            {children}
          </motion.div>
        )}
      </div>
    </div>
  );
};
