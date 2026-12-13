/** A date in the Ethiopian calendar. `month` is 1–13; Pagume, the short thirteenth month, is 13. */
export interface EthiopianDate {
  year: number;
  month: number;
  day: number;
}

/** A date in the Gregorian calendar. `month` is 1–12. */
export interface GregorianDate {
  year: number;
  month: number;
  day: number;
}

// Julian Day Number of Meskerem 1, 1 E.C. All conversions go through day numbers.
const EPOCH = 1724221;

/** Ethiopian years with `year % 4 === 3` end with a sixth day of Pagume. */
export const isLeapYear = (year: number): boolean => ((year % 4) + 4) % 4 === 3;

export const daysInMonth = (year: number, month: number): number =>
  month === 13 ? (isLeapYear(year) ? 6 : 5) : 30;

export function isValid(d: EthiopianDate): boolean {
  const { year, month, day } = d;
  return (
    Number.isInteger(year) &&
    Number.isInteger(month) &&
    Number.isInteger(day) &&
    month >= 1 &&
    month <= 13 &&
    day >= 1 &&
    day <= daysInMonth(year, month)
  );
}

export const toJdn = ({ year, month, day }: EthiopianDate): number =>
  EPOCH + 365 * (year - 1) + Math.floor(year / 4) + 30 * (month - 1) + day - 1;

export function fromJdn(jdn: number): EthiopianDate {
  const year = Math.floor((4 * (jdn - EPOCH) + 1463) / 1461);
  const dayOfYear = jdn - toJdn({ year, month: 1, day: 1 });
  return { year, month: Math.floor(dayOfYear / 30) + 1, day: (dayOfYear % 30) + 1 };
}

export function gregorianToJdn({ year, month, day }: GregorianDate): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
}

export function jdnToGregorian(jdn: number): GregorianDate {
  const a = jdn + 32044;
  const b = Math.floor((4 * a + 3) / 146097);
  const c = a - Math.floor((146097 * b) / 4);
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  return {
    year: 100 * b + d - 4800 + Math.floor(m / 10),
    month: m + 3 - 12 * Math.floor(m / 10),
    day: e - Math.floor((153 * m + 2) / 5) + 1,
  };
}

/** Converts a Gregorian date to Ethiopian. A `Date` is read by its local year, month and day. */
export function toEthiopian(date: Date | GregorianDate): EthiopianDate {
  const g =
    date instanceof Date ? { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() } : date;
  const jdn = gregorianToJdn(g);
  const back = jdnToGregorian(jdn);
  if (back.year !== g.year || back.month !== g.month || back.day !== g.day) {
    throw new RangeError(`Not a Gregorian date: ${g.year}-${g.month}-${g.day}`);
  }
  return fromJdn(jdn);
}

export function toGregorian(date: EthiopianDate): GregorianDate {
  if (!isValid(date)) throw new RangeError(`Not an Ethiopian date: ${date.year}-${date.month}-${date.day}`);
  return jdnToGregorian(toJdn(date));
}

/** Day of the week, 0 = Sunday … 6 = Saturday, as in JavaScript. */
export const weekday = (date: EthiopianDate): number => (toJdn(date) + 1) % 7;

export const addDays = (date: EthiopianDate, days: number): EthiopianDate => fromJdn(toJdn(date) + days);

/** Moves by whole months (13 a year). A day past the end of the target month becomes its last day. */
export function addMonths(date: EthiopianDate, months: number): EthiopianDate {
  const index = date.year * 13 + (date.month - 1) + months;
  const year = Math.floor(index / 13);
  const month = index - year * 13 + 1;
  return { year, month, day: Math.min(date.day, daysInMonth(year, month)) };
}

export const addYears = (date: EthiopianDate, years: number): EthiopianDate => addMonths(date, years * 13);

/** Days from `a` to `b` (negative when `b` is earlier). */
export const diffDays = (a: EthiopianDate, b: EthiopianDate): number => toJdn(b) - toJdn(a);

export const compare = (a: EthiopianDate, b: EthiopianDate): -1 | 0 | 1 => Math.sign(toJdn(a) - toJdn(b)) as -1 | 0 | 1;

/** Today's Ethiopian date, in local time unless a time zone such as `Africa/Addis_Ababa` is given. */
export function today(options: { timeZone?: string } = {}): EthiopianDate {
  const now = new Date();
  if (!options.timeZone) return toEthiopian(now);
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: options.timeZone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return toEthiopian({ year: get('year'), month: get('month'), day: get('day') });
}
