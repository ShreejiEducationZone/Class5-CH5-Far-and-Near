import React, { useEffect } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  Eye,
  Lightbulb,
  RotateCcw,
} from 'lucide-react';
import { Mascot3D } from '../mascot/Mascot3D';
import { MascotMood } from '../mascot/mascotTypes';
import { useAppContext } from '../../context/AppContext';
import { useI18n } from '../../i18n/useI18n';

export const LessonStage: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <div className={`w-full h-full flex flex-col justify-between gap-2 overflow-hidden ${className}`}>
    {children}
  </div>
);

export interface LessonTopBarProps {
  sectionLabel: string;
  partLabel: string;
  subtitle?: string;
  totalSlides: number;
  currentSlide: number; // 1-based: 1 = Intro, 2..N = Activities
  completedSlides?: number[];
  onSelectSlide: (slide: number) => void;
  showClue?: boolean;
  onToggleClue?: () => void;
  clueText?: string;
  showAnswer?: boolean;
  onToggleAnswer?: () => void;
  answerText?: string;
  onReset: () => void;
}

export const LessonTopBar: React.FC<LessonTopBarProps> = ({
  sectionLabel,
  partLabel,
  subtitle,
  totalSlides,
  currentSlide,
  completedSlides = [],
  onSelectSlide,
  showClue = false,
  onToggleClue,
  clueText,
  showAnswer = false,
  onToggleAnswer,
  answerText,
  onReset,
}) => {
  const { revealAnswers, currentTopicId, pendingSlideJump, clearSlideJump } = useAppContext();
  const { tr } = useI18n();
  const isActivity = currentSlide > 1;
  const effectiveAnswerShown = isActivity && (showAnswer || revealAnswers);

  useEffect(() => {
    if (pendingSlideJump && pendingSlideJump.topicId === currentTopicId) {
      const clamped = Math.max(1, Math.min(totalSlides, pendingSlideJump.slide));
      onSelectSlide(clamped);
      clearSlideJump();
    }
  }, [pendingSlideJump, currentTopicId, totalSlides, onSelectSlide, clearSlideJump]);

  return (
    <div className="w-full flex flex-col gap-1.5 shrink-0" data-no-tap="true">
      <div className="w-full flex items-center justify-between gap-3">
        {/* Left: Solid Red Textbook Label + Subtle Subtitle */}
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <span className="bg-red-600 text-white rounded-full px-3.5 py-1 text-sm font-bold whitespace-nowrap shrink-0">
            {sectionLabel} · {partLabel}
          </span>
          {subtitle && (
            <span className="text-sm font-medium text-slate-500 truncate">
              · {subtitle}
            </span>
          )}
        </div>

        {/* Center: Circular Slide Numbers 1, 2, 3... */}
        <div className="flex items-center justify-center gap-1.5 shrink-0">
          {Array.from({ length: totalSlides }, (_, idx) => {
            const slideNum = idx + 1;
            const isActive = slideNum === currentSlide;
            const isDone = !isActive && completedSlides.includes(slideNum);

            return (
              <button
                key={slideNum}
                type="button"
                onClick={() => onSelectSlide(slideNum)}
                aria-label={`Slide ${slideNum}`}
                className={`w-8 h-8 rounded-full border text-xs font-semibold tabular-nums flex items-center justify-center transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : isDone
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-300 hover:bg-emerald-200/80'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {slideNum}
              </button>
            );
          })}
        </div>

        {/* Right: Per-Slide Clue, Answer (activity slides), and Reset (every slide) */}
        <div className="flex items-center justify-end gap-1.5 flex-1 shrink-0">
          {isActivity && onToggleClue && (
            <button
              type="button"
              onClick={onToggleClue}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                showClue
                  ? 'bg-amber-100 border-amber-300 text-amber-900'
                  : 'bg-white/90 border-slate-200 text-slate-700 hover:bg-amber-50'
              }`}
            >
              <Lightbulb size={14} />
              <span>{tr('Clue', 'संकेत', 'સંકેત')}</span>
            </button>
          )}

          {isActivity && onToggleAnswer && (
            <button
              type="button"
              onClick={onToggleAnswer}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                effectiveAnswerShown
                  ? 'bg-blue-100 border-blue-300 text-blue-900'
                  : 'bg-white/90 border-slate-200 text-slate-700 hover:bg-blue-50'
              }`}
            >
              <Eye size={14} />
              <span>{tr('Answer', 'उत्तर', 'જવાબ')}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/90 hover:bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
          >
            <RotateCcw size={13} />
            <span>{tr('Reset', 'रीसेट', 'રીસેટ')}</span>
          </button>
        </div>
      </div>

      {/* Inline Clue & Answer Callout Banners directly below LessonTopBar */}
      {((isActivity && showClue && clueText) || (effectiveAnswerShown && answerText)) && (
        <div className="flex flex-wrap items-center gap-2">
          {isActivity && showClue && clueText && (
            <div className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/95 px-3.5 py-1.5 text-sm font-medium text-amber-900">
              <Lightbulb size={15} className="text-amber-600 shrink-0" />
              <span>{clueText}</span>
            </div>
          )}
          {effectiveAnswerShown && answerText && (
            <div className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50/95 px-3.5 py-1.5 text-sm font-medium text-blue-900 tabular-nums">
              <Eye size={15} className="text-blue-600 shrink-0" />
              <span>{answerText}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const QuestionHeader: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <h2 className={`text-[22px] font-semibold text-slate-900 leading-snug shrink-0 ${className}`}>
    {children}
  </h2>
);

export const StepDots: React.FC<{
  total: number;
  current: number; // 0-based index
  onSelect?: (index: number) => void;
}> = ({ total, current, onSelect }) => (
  <div className="flex items-center justify-center gap-2 py-1 shrink-0" aria-label={`Step ${current + 1} of ${total}`}>
    {Array.from({ length: total }, (_, i) => {
      const isActive = i === current;
      const isDone = i < current;
      return (
        <button
          key={i}
          type="button"
          disabled={!onSelect}
          onClick={onSelect ? () => onSelect(i) : undefined}
          aria-label={`Step ${i + 1}`}
          className={`h-3 rounded-full transition-all ${
            isActive
              ? 'w-8 bg-blue-600'
              : isDone
                ? 'w-3 bg-emerald-400'
                : 'w-3 bg-slate-300'
          } ${onSelect ? 'cursor-pointer' : 'cursor-default'}`}
        />
      );
    })}
  </div>
);

export const OpenIntroCanvas: React.FC<{
  headline: string;
  body: string;
  imageSrc?: string;
  imageAlt?: string;
  visual?: React.ReactNode;
  highlightNote?: string;
  mascotMood?: MascotMood;
}> = ({
  headline,
  body,
  imageSrc,
  imageAlt = '',
  visual,
  highlightNote,
  mascotMood = 'wave',
}) => {
  const resolvedImageSrc =
    imageSrc && imageSrc.startsWith('/')
      ? `${import.meta.env.BASE_URL}${imageSrc.slice(1)}`
      : imageSrc;

  return (
    <div className="flex-1 min-h-0 flex items-center justify-center px-4">
      <div className="w-full max-w-5xl grid grid-cols-12 items-center gap-8">
        {/* Left: Copy + 3D Mascot */}
        <div className="col-span-6 flex flex-col items-start gap-4">
          <div className="flex items-end gap-4">
            <div className="shrink-0 -ml-2">
              <Mascot3D mood={mascotMood} width={160} height={175} />
            </div>
            {highlightNote && (
              <div className="mb-4 rounded-2xl bg-white/85 border border-white/95 px-4 py-2.5 text-sm font-medium text-slate-700 shadow-xs">
                {highlightNote}
              </div>
            )}
          </div>
          <h1 className="text-4xl font-bold text-slate-900 leading-[1.15] tracking-tight">
            {headline}
          </h1>
          <p className="text-lg font-medium text-slate-600 leading-relaxed">
            {body}
          </p>
        </div>

        {/* Right: Hero Visual or Image */}
        <div className="col-span-6 flex items-center justify-center">
          {visual ? (
            <div className="w-full flex items-center justify-center">{visual}</div>
          ) : resolvedImageSrc ? (
            <div className="w-full h-[380px] rounded-3xl overflow-hidden bg-white/80 border border-white/95 shadow-sm">
              <img
                src={resolvedImageSrc}
                alt={imageAlt}
                className="w-full h-full object-cover"
              />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export const ActionButton: React.FC<{
  label: string;
  onClick: () => void;
  disabled?: boolean;
}> = ({ label, onClick, disabled = false }) => (
  <button
    type="button"
    disabled={disabled}
    onClick={onClick}
    className="min-h-[44px] pl-5 pr-2 py-1.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-semibold text-[15px] inline-flex items-center gap-3 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
  >
    <span>{label}</span>
    <span className="w-8 h-8 rounded-full bg-white text-blue-600 flex items-center justify-center shrink-0">
      <ArrowRight size={16} strokeWidth={2.25} />
    </span>
  </button>
);

export const BottomActionDock: React.FC<{
  isActivitySlide: boolean;
  mascotMood?: MascotMood;
  feedback?: string;
  feedbackTone?: 'neutral' | 'success' | 'error' | 'hint';
  showPrevious?: boolean;
  previousLabel?: string;
  onPrevious?: () => void;
  actionLabel: string;
  onAction: () => void;
  actionDisabled?: boolean;
}> = ({
  isActivitySlide,
  mascotMood = 'idle',
  feedback = '',
  feedbackTone = 'neutral',
  showPrevious = false,
  previousLabel,
  onPrevious,
  actionLabel,
  onAction,
  actionDisabled = false,
}) => {
  const { tr } = useI18n();

  const toneTextClass =
    feedbackTone === 'success'
      ? 'text-emerald-700'
      : feedbackTone === 'error'
        ? 'text-rose-700'
        : feedbackTone === 'hint'
          ? 'text-amber-700'
          : 'text-slate-600';

  return (
    <div className="w-full flex items-center justify-between gap-4 pt-1 shrink-0" data-no-tap="true">
      {/* Left: Mini Mascot + Status Icon + Live Feedback */}
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        {isActivitySlide && (
          <div className="shrink-0 w-[44px] h-[48px] flex items-center justify-center overflow-hidden">
            <Mascot3D mood={mascotMood} width={44} height={48} />
          </div>
        )}
        {feedback && (
          <div className={`flex items-center gap-2 min-w-0 ${toneTextClass}`}>
            {feedbackTone === 'success' && <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />}
            {(feedbackTone === 'error' || feedbackTone === 'hint') && (
              <AlertCircle
                size={18}
                className={`shrink-0 ${feedbackTone === 'error' ? 'text-rose-600' : 'text-amber-600'}`}
              />
            )}
            <span className="text-[15px] font-medium truncate tabular-nums">
              {feedback}
            </span>
          </div>
        )}
      </div>

      {/* Right: Optional Previous Pill + Unified Blue ActionButton */}
      <div className="flex items-center gap-2.5 shrink-0">
        {showPrevious && onPrevious && (
          <button
            type="button"
            onClick={onPrevious}
            className="min-h-[44px] px-4 py-2 rounded-full border border-slate-300/90 bg-white/80 hover:bg-white text-slate-700 font-semibold text-[15px] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ChevronLeft size={16} />
            <span>{previousLabel ?? tr('Previous', 'पिछला', 'પાછળ')}</span>
          </button>
        )}
        <ActionButton label={actionLabel} onClick={onAction} disabled={actionDisabled} />
      </div>
    </div>
  );
};
