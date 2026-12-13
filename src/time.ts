import { toGeez } from './geez';
import { LOCALES, type Locale, type Numerals } from './locale';

export type Period = 'morning' | 'afternoon' | 'evening' | 'night';

export interface EthiopianTime {
  hour: number; // 1–12
  minute: number;
  period: Period;
}

// Where each part of the day starts on the 24-hour clock.
const STARTS: Record<Period, number> = { night: 0, morning: 6, afternoon: 12, evening: 18 };

/**
 * The Ethiopian clock counts 12 hours from dawn and 12 from dusk: 7:00 is 1 o'clock in the morning.
 * Takes a 24-hour time.
 */
export function toEthiopianTime(hours: number, minutes: number): EthiopianTime {
  if (!Number.isInteger(hours) || hours < 0 || hours > 23 || !Number.isInteger(minutes) || minutes < 0 || minutes > 59) {
    throw new RangeError(`Not a time: ${hours}:${minutes}`);
  }
  const period: Period = hours < 6 ? 'night' : hours < 12 ? 'morning' : hours < 18 ? 'afternoon' : 'evening';
  return { hour: ((hours + 5) % 12) + 1, minute: minutes, period };
}

export function fromEthiopianTime({ hour, minute, period }: EthiopianTime): { hours: number; minutes: number } {
  if (!Number.isInteger(hour) || hour < 1 || hour > 12 || !(period in STARTS) || !Number.isInteger(minute) || minute < 0 || minute > 59) {
    throw new RangeError(`Not an Ethiopian time: ${hour}:${minute} ${period}`);
  }
  const h = (hour + 6) % 12; // the same hour on a 12-hour Western clock, 0–11
  const start = STARTS[period];
  // Of h and h + 12, the one inside this part of the day.
  return { hours: h >= start && h < start + 6 ? h : h + 12, minutes: minute };
}

/** "ከጠዋቱ 3:00" or "3:00 in the morning". A `Date` is read in local time. */
export function formatTime(
  time: Date | { hours: number; minutes: number },
  options: { locale?: Locale; numerals?: Numerals } = {},
): string {
  const { locale = 'am', numerals = 'latin' } = options;
  const { hours, minutes } = time instanceof Date ? { hours: time.getHours(), minutes: time.getMinutes() } : time;
  const t = toEthiopianTime(hours, minutes);
  const clock = `${numerals === 'geez' ? toGeez(t.hour) : t.hour}:${String(t.minute).padStart(2, '0')}`;
  const label = LOCALES[locale].periods[t.period];
  return locale === 'am' ? `${label} ${clock}` : `${clock} ${label}`;
}
