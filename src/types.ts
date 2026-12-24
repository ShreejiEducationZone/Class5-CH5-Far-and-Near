export type Language = 'en' | 'hi' | 'gu';

export type TopicId =
  | 'page-1'
  | 'page-2'
  | 'page-3'
  | 'page-4'
  | 'page-5'
  | 'page-6'
  | 'page-7'
  | 'page-8'
  | 'page-9'
  | 'page-10'
  | 'page-11'
  | 'page-12'
  | 'page-13'
  | 'page-14'
  | 'page-15';

export interface Topic {
  id: TopicId;
  title: string;
  sectionLabel: string;
  partLabel: string;
  bookPage: number;
  isSubpage?: boolean;
}

export interface ChapterMeta {
  board: string;
  grade: string;
  subject: string;
  chapterCode: string;
  chapterTitle: string;
}

export interface SlideJumpTarget {
  topicId: TopicId;
  slide: number;
  nonce: number;
}

export interface AppState {
  currentTopicId: TopicId;
  completedTopics: TopicId[];
  isTeacherMode: boolean;
  revealAnswers: boolean;
  isPointerMode: boolean;
  isDrawMode: boolean;
  contentZoom: number;
  language: Language;
  isChapterCompleted: boolean;
}
