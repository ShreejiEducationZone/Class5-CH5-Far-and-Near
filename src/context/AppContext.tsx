import React, { createContext, useCallback, useContext, useEffect, useState, ReactNode } from 'react';
import { AppState, Language, SlideJumpTarget, TopicId } from '../types';
import { roadmap } from '../data/roadmap';

interface AppContextType extends AppState {
  setCurrentTopic: (id: TopicId) => void;
  pendingSlideJump: SlideJumpTarget | null;
  jumpToSlide: (id: TopicId, slide: number) => void;
  clearSlideJump: () => void;
  markCompleted: (id: TopicId) => void;
  toggleTeacherMode: () => void;
  toggleRevealAnswers: () => void;
  togglePointerMode: () => void;
  toggleDrawMode: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
  resetZoom: () => void;
  nextTopic: () => void;
  prevTopic: () => void;
  setLanguage: (lang: Language) => void;
  cycleLanguage: () => void;
  completeChapter: () => void;
  resetChapterCompletion: () => void;
}

const LANG_STORAGE_KEY = 'far_near_ch5_lang';
const LANG_ORDER: Language[] = ['en', 'hi', 'gu'];

const getInitialLanguage = (): Language => {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'hi' || saved === 'gu') return saved;
  } catch {
    // ignore storage errors
  }
  return 'en';
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentTopicId, setCurrentTopicId] = useState<TopicId>('page-1');
  const [completedTopics, setCompletedTopics] = useState<TopicId[]>([]);
  const [isTeacherMode, setIsTeacherMode] = useState(true);
  const [revealAnswers, setRevealAnswers] = useState(false);
  const [isPointerMode, setIsPointerMode] = useState(false);
  const [isDrawMode, setIsDrawMode] = useState(false);
  const [contentZoom, setContentZoom] = useState(1);
  const [language, setLanguageState] = useState<Language>(getInitialLanguage);
  const [isChapterCompleted, setIsChapterCompleted] = useState(false);
  const [pendingSlideJump, setPendingSlideJump] = useState<SlideJumpTarget | null>(null);

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // ignore storage errors
    }
  }, [language]);

  const setLanguage = (lang: Language) => setLanguageState(lang);
  const cycleLanguage = () => {
    setLanguageState((prev) => {
      const idx = LANG_ORDER.indexOf(prev);
      return LANG_ORDER[(idx + 1) % LANG_ORDER.length];
    });
  };

  const setCurrentTopic = (id: TopicId) => {
    setCurrentTopicId(id);
    setRevealAnswers(false);
    setIsChapterCompleted(false);
  };

  const jumpToSlide = useCallback((id: TopicId, slide: number) => {
    setCurrentTopicId(id);
    setRevealAnswers(false);
    setIsChapterCompleted(false);
    setPendingSlideJump({ topicId: id, slide, nonce: Date.now() + Math.random() });
  }, []);

  const clearSlideJump = useCallback(() => {
    setPendingSlideJump(null);
  }, []);

  const markCompleted = (id: TopicId) => {
    setCompletedTopics((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const nextTopic = () => {
    setIsChapterCompleted(false);
    const currentIndex = roadmap.findIndex((t) => t.id === currentTopicId);
    if (currentIndex < roadmap.length - 1) {
      markCompleted(currentTopicId);
      setCurrentTopicId(roadmap[currentIndex + 1].id);
      setRevealAnswers(false);
    }
  };

  const prevTopic = () => {
    if (isChapterCompleted) {
      setIsChapterCompleted(false);
      return;
    }
    const currentIndex = roadmap.findIndex((t) => t.id === currentTopicId);
    if (currentIndex > 0) {
      setCurrentTopicId(roadmap[currentIndex - 1].id);
      setRevealAnswers(false);
    }
  };

  const completeChapter = () => {
    markCompleted(currentTopicId);
    setIsChapterCompleted(true);
  };

  const resetChapterCompletion = () => setIsChapterCompleted(false);

  const toggleTeacherMode = () => setIsTeacherMode((v) => !v);
  const toggleRevealAnswers = () => setRevealAnswers((v) => !v);
  const togglePointerMode = () => setIsPointerMode((v) => !v);
  const toggleDrawMode = () => setIsDrawMode((v) => !v);
  const zoomIn = () => setContentZoom((z) => Math.min(1.4, Math.round((z + 0.1) * 10) / 10));
  const zoomOut = () => setContentZoom((z) => Math.max(0.8, Math.round((z - 0.1) * 10) / 10));
  const resetZoom = () => setContentZoom(1);

  return (
    <AppContext.Provider
      value={{
        currentTopicId,
        completedTopics,
        isTeacherMode,
        revealAnswers,
        isPointerMode,
        isDrawMode,
        contentZoom,
        language,
        isChapterCompleted,
        setCurrentTopic,
        pendingSlideJump,
        jumpToSlide,
        clearSlideJump,
        markCompleted,
        toggleTeacherMode,
        toggleRevealAnswers,
        togglePointerMode,
        toggleDrawMode,
        zoomIn,
        zoomOut,
        resetZoom,
        nextTopic,
        prevTopic,
        setLanguage,
        cycleLanguage,
        completeChapter,
        resetChapterCompletion,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
