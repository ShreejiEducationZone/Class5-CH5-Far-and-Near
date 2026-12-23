import { useCallback } from 'react';
import { useAppContext } from '../context/AppContext';
import { Language, TopicId } from '../types';

export function pick<T>(lang: Language, en: T, hi: T, gu: T): T {
  if (lang === 'hi') return hi;
  if (lang === 'gu') return gu;
  return en;
}

export function useI18n() {
  const { language, cycleLanguage, setLanguage } = useAppContext();

  const tr = useCallback(
    <T,>(en: T, hi: T, gu: T): T => pick(language, en, hi, gu),
    [language]
  );

  return { lang: language, tr, cycleLanguage, setLanguage };
}

export const LANG_SHORT_LABEL: Record<Language, string> = {
  en: 'EN',
  hi: 'हिं',
  gu: 'ગુ',
};

export const LANG_TOOLTIP: Record<Language, string> = {
  en: 'Language: English (tap for हिन्दी)',
  hi: 'भाषा: हिन्दी (ગુજરાતી के लिए टैप करें)',
  gu: 'ભાષા: ગુજરાતી (English માટે ટેપ કરો)',
};

export const CHAPTER_META_I18N: Record<
  Language,
  { board: string; grade: string; subject: string; chapterCode: string; chapterTitle: string }
> = {
  en: {
    board: 'NCERT',
    grade: 'Class 5',
    subject: 'Mathematics',
    chapterCode: 'Chapter 5',
    chapterTitle: 'Far and Near',
  },
  hi: {
    board: 'NCERT',
    grade: 'कक्षा 5',
    subject: 'गणित',
    chapterCode: 'अध्याय 5',
    chapterTitle: 'पास और दूर',
  },
  gu: {
    board: 'NCERT',
    grade: 'ધોરણ 5',
    subject: 'ગણિત',
    chapterCode: 'પ્રકરણ 5',
    chapterTitle: 'દૂર અને નજીક',
  },
};

export const ROADMAP_I18N: Record<TopicId, { en: string; hi: string; gu: string }> = {
  'page-1': {
    en: 'Let Us Find: Metre (m) or cm',
    hi: 'आइए पता लगाएँ: मीटर (m) या cm',
    gu: 'ચાલો શોધીએ: મીટર (m) કે cm',
  },
  'page-2': {
    en: 'Different Units but Same Measure',
    hi: 'अलग इकाइयाँ, लेकिन वही माप',
    gu: 'અલગ એકમો, પણ એક જ માપ',
  },
  'page-3': {
    en: 'Let Us Compare: Rods & Statues',
    hi: 'आइए तुलना करें: छड़ें और मूर्तियाँ',
    gu: 'ચાલો સરખાવીએ: લાકડી અને પ્રતિમાઓ',
  },
  'page-4': {
    en: 'Measuring Long Distances & 1 km',
    hi: 'लंबी दूरियाँ नापना और 1 km',
    gu: 'લાંબાં અંતર માપવા અને 1 km',
  },
  'page-5': {
    en: 'Let Us Explore: 1,000 m = 1 km',
    hi: 'आइए जानें: 1,000 m = 1 km',
    gu: 'ચાલો જાણીએ: 1,000 m = 1 km',
  },
  'page-6': {
    en: 'Kilometre Race (3 km Track)',
    hi: 'किलोमीटर दौड़ (3 km ट्रैक)',
    gu: 'કિલોમીટર દોડ (3 km ટ્રેક)',
  },
  'page-7': {
    en: 'Longest Train Journey: Vivek Express',
    hi: 'सबसे लंबी रेल यात्रा: विवेक एक्सप्रेस',
    gu: 'સૌથી લાંબી ટ્રેન મુસાફરી: વિવેક એક્સપ્રેસ',
  },
  'page-8': {
    en: 'Small Things, Sprouts & Let Us Draw',
    hi: 'छोटी चीज़ें, अंकुर और रेखा खींचना',
    gu: 'નાની વસ્તુઓ, અંકુર અને રેખા દોરવી',
  },
  'page-9': {
    en: 'Double Number Lines & Unit Jumps',
    hi: 'दोहरी संख्या रेखा और इकाई छलांग',
    gu: 'બેવડી સંખ્યા રેખા અને એકમ છલાંગ',
  },
  'page-10': {
    en: 'Unit Splits & Adding Lengths',
    hi: 'इकाई तोड़ना और लंबाई जोड़ना',
    gu: 'એકમ છૂટા પાડો અને લંબાઈ ઉમેરો',
  },
  'page-11': {
    en: 'Subtracting Lengths: Cable Puzzle',
    hi: 'लंबाई घटाना: केबल पहेली',
    gu: 'લંબાઈની બાદબાકી: કેબલ કોયડો',
  },
  'page-12': {
    en: 'Compare, Multiply & Real-World Trips',
    hi: 'तुलना, गुणा और यात्रा के सवाल',
    gu: 'સરખામણી, ગુણાકાર અને મુસાફરી',
  },
  'page-13': {
    en: 'Cloth Cost, Thread & Road Division',
    hi: 'कपड़े की कीमत, धागा और सड़क भाग',
    gu: 'કાપડની કિંમત, દોરો અને રસ્તા ભાગાકાર',
  },
  'page-14': {
    en: 'Feet, Inches & Smart Estimation',
    hi: 'फुट, इंच और स्मार्ट अंदाज़ा',
    gu: 'ફૂટ, ઇંચ અને સ્માર્ટ અંદાજ',
  },
  'page-15': {
    en: 'Measure Height & Operation Sudoku',
    hi: 'लंबाई नाप और ऑपरेशन सुडोकू',
    gu: 'ઊંચાઈ માપ અને ઓપરેશન સુડોકુ',
  },
};
