import { isValid, type EthiopianDate } from './calendar';
import { fromGeez } from './geez';
import { LOCALES } from './locale';

const ERA_AND_FILLER = /ዓ\.ም\.?|E\.C\.?|ቀን/gi;
const GEEZ_DIGITS = /[\u1369-\u137C]+/g;
const NUMERIC = /^(\d{1,2})\s*([/.-])\s*(\d{1,2})\s*\2\s*(\d{4})$/; // a short year (19) is too ambiguous to guess

const monthIndex = new Map<string, number>();
const weekdays = new Set<string>();
for (const text of Object.values(LOCALES)) {
  [text.months, text.monthsShort].forEach((list) => list.forEach((m, i) => monthIndex.set(m.toLowerCase(), i + 1)));
  [...text.weekdays, ...text.weekdaysShort].forEach((w) => weekdays.add(w.toLowerCase()));
}

/**
 * Reads an Ethiopian date typed by a person: `4/4/2019`, `4-4-2019`, `፬/፬/፳፻፲፱`, `Tahsas 4, 2019`, `4 ታኅሣሥ 2019`,
 * or anything `format` writes. Returns null when the text is not a real Ethiopian date.
 */
export function parse(text: string): EthiopianDate | null {
  let s = text.trim();
  let bad = false;
  s = s.replace(GEEZ_DIGITS, (run) => {
    const n = fromGeez(run);
    if (n === null) bad = true;
    return ` ${n} `;
  });
  if (bad) return null;
  s = s.replace(ERA_AND_FILLER, ' ').trim();

  const numeric = NUMERIC.exec(s.replace(/\s+/g, ''));
  if (numeric) return check(Number(numeric[4]), Number(numeric[3]), Number(numeric[1]));

  const tokens = s.split(/[\s,፣]+/).filter(Boolean).filter((w) => !weekdays.has(w.toLowerCase()));
  if (tokens.length !== 3) return null;
  const m = tokens.findIndex((w) => monthIndex.has(w.toLowerCase()));
  if (m === 2 || m < 0) return null;
  const month = monthIndex.get(tokens[m]!.toLowerCase())!;
  const [day, year] = m === 0 ? [tokens[1], tokens[2]] : [tokens[0], tokens[2]];
  if (!/^\d{1,2}$/.test(day!) || !/^\d{4}$/.test(year!)) return null;
  return check(Number(year), month, Number(day));
}

function check(year: number, month: number, day: number): EthiopianDate | null {
  const d = { year, month, day };
  return isValid(d) ? d : null;
}
