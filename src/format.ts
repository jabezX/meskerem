import { weekday, type EthiopianDate } from './calendar';
import { toGeez } from './geez';
import { LOCALES, monthName, weekdayName, type Locale, type Numerals } from './locale';

export type DateStyle = 'full' | 'long' | 'medium' | 'short';

export interface FormatOptions {
  locale?: Locale;
  numerals?: Numerals;
  style?: DateStyle;
  /** Tokens: d dd M MM MMM MMMM yyyy EEE EEEE G; text in single quotes is copied as is. */
  pattern?: string;
}

const STYLES: Record<Locale, Record<DateStyle, string>> = {
  am: { full: "EEEE፣ MMMM d 'ቀን' yyyy G", long: "MMMM d 'ቀን' yyyy G", medium: 'MMMM d, yyyy', short: 'd/M/yyyy' },
  en: { full: 'EEEE, MMMM d, yyyy G', long: 'MMMM d, yyyy G', medium: 'MMMM d, yyyy', short: 'd/M/yyyy' },
};

const TOKENS = /'[^']*'|EEEE|EEE|MMMM|MMM|MM|M|dd|d|yyyy|G/g;

export function format(date: EthiopianDate, options: FormatOptions = {}): string {
  const { locale = 'am', numerals = 'latin', style = 'medium' } = options;
  const num = (n: number, pad = false) => (numerals === 'geez' ? toGeez(n) : pad ? String(n).padStart(2, '0') : String(n));
  const pattern = options.pattern ?? STYLES[locale][style];
  return pattern.replace(TOKENS, (token) => {
    switch (token) {
      case 'EEEE': return weekdayName(weekday(date), locale);
      case 'EEE': return weekdayName(weekday(date), locale, true);
      case 'MMMM': return monthName(date.month, locale);
      case 'MMM': return monthName(date.month, locale, true);
      case 'MM': return num(date.month, true);
      case 'M': return num(date.month);
      case 'dd': return num(date.day, true);
      case 'd': return num(date.day);
      case 'yyyy': return num(date.year);
      case 'G': return LOCALES[locale].era;
      default: return token.slice(1, -1);
    }
  });
}
