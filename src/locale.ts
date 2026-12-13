export type Locale = 'am' | 'en';
export type Numerals = 'latin' | 'geez';

export interface LocaleText {
  months: string[];
  monthsShort: string[];
  weekdays: string[]; // Sunday first
  weekdaysShort: string[];
  era: string;
  /** Parts of the day on the Ethiopian clock. */
  periods: Record<'morning' | 'afternoon' | 'evening' | 'night', string>;
}

/** All the words Meskerem writes, one table per language. */
export const LOCALES: Record<Locale, LocaleText> = {
  am: {
    months: ['መስከረም', 'ጥቅምት', 'ኅዳር', 'ታኅሣሥ', 'ጥር', 'የካቲት', 'መጋቢት', 'ሚያዝያ', 'ግንቦት', 'ሰኔ', 'ሐምሌ', 'ነሐሴ', 'ጳጉሜ'],
    monthsShort: ['መስከ', 'ጥቅም', 'ኅዳር', 'ታኅሣ', 'ጥር', 'የካቲ', 'መጋቢ', 'ሚያዝ', 'ግንቦ', 'ሰኔ', 'ሐምሌ', 'ነሐሴ', 'ጳጉሜ'],
    weekdays: ['እሁድ', 'ሰኞ', 'ማክሰኞ', 'ረቡዕ', 'ሐሙስ', 'ዓርብ', 'ቅዳሜ'],
    weekdaysShort: ['እሁ', 'ሰኞ', 'ማክ', 'ረቡ', 'ሐሙ', 'ዓር', 'ቅዳ'],
    era: 'ዓ.ም.',
    periods: { morning: 'ከጠዋቱ', afternoon: 'ከሰዓት በኋላ', evening: 'ከምሽቱ', night: 'ከሌሊቱ' },
  },
  en: {
    months: ['Meskerem', 'Tikimt', 'Hidar', 'Tahsas', 'Tir', 'Yekatit', 'Megabit', 'Miyazya', 'Ginbot', 'Sene', 'Hamle', 'Nehase', 'Pagume'],
    monthsShort: ['Mes', 'Tik', 'Hid', 'Tah', 'Tir', 'Yek', 'Meg', 'Miy', 'Gin', 'Sen', 'Ham', 'Neh', 'Pag'],
    weekdays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    weekdaysShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    era: 'E.C.',
    periods: { morning: 'in the morning', afternoon: 'in the afternoon', evening: 'in the evening', night: 'at night' },
  },
};

export const monthName = (month: number, locale: Locale = 'am', short = false): string =>
  (short ? LOCALES[locale].monthsShort : LOCALES[locale].months)[month - 1]!;

export const weekdayName = (weekday: number, locale: Locale = 'am', short = false): string =>
  (short ? LOCALES[locale].weekdaysShort : LOCALES[locale].weekdays)[weekday]!;
