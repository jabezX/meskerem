import { addDays, compare, fromJdn, toGregorian, toJdn, type EthiopianDate, type GregorianDate } from './calendar';
import { FROM_NINEVEH, nineveh } from './bahire-hasab';
import { islamicToJdn, islamicYearOf } from './islamic';

export type Tradition = 'national' | 'orthodox' | 'muslim';

export interface Holiday {
  key: string;
  type: 'holiday' | 'fast';
  name: { am: string; en: string };
  date: EthiopianDate;
  gregorian: GregorianDate;
  /** Last day, for fasts. */
  end?: EthiopianDate;
  tradition: Tradition;
  /** An official day off in Ethiopia. */
  public: boolean;
  /** True for Muslim holidays: the actual day follows the moon sighting. */
  estimated: boolean;
}

export interface HolidayFilter {
  public?: boolean;
  traditions?: Tradition[];
  /** Include fasts. Off by default. */
  fasts?: boolean;
}

type Entry = Omit<Holiday, 'gregorian' | 'estimated' | 'type' | 'public' | 'end'> &
  Partial<Pick<Holiday, 'estimated' | 'type' | 'public' | 'end'>>;

const n = (am: string, en: string) => ({ am, en });

function all(year: number): Holiday[] {
  const d = (month: number, day: number): EthiopianDate => ({ year, month, day });
  const nin = nineveh(year);
  const moving = (days: number) => addDays(nin, days);
  const genna = d(4, year % 4 === 0 ? 28 : 29);

  const list: Entry[] = [
    { key: 'enkutatash', name: n('እንቁጣጣሽ', 'Enkutatash (New Year)'), date: d(1, 1), tradition: 'national', public: true },
    { key: 'meskel', name: n('መስቀል', 'Meskel'), date: d(1, 17), tradition: 'orthodox', public: true },
    { key: 'genna', name: n('ገና', 'Genna (Christmas)'), date: genna, tradition: 'orthodox', public: true },
    { key: 'timket', name: n('ጥምቀት', 'Timket (Epiphany)'), date: d(5, 11), tradition: 'orthodox', public: true },
    { key: 'adwa', name: n('የዓድዋ ድል በዓል', 'Adwa Victory Day'), date: d(6, 23), tradition: 'national', public: true },
    { key: 'labour', name: n('የሠራተኞች ቀን', 'International Labour Day'), date: d(8, 23), tradition: 'national', public: true },
    { key: 'patriots', name: n('የአርበኞች ቀን', "Patriots' Victory Day"), date: d(8, 27), tradition: 'national', public: true },
    { key: 'derg', name: n('ደርግ የወደቀበት ቀን', 'Derg Downfall Day'), date: d(9, 20), tradition: 'national', public: true },
    { key: 'debre-zeit', name: n('ደብረ ዘይት', 'Debre Zeit'), date: moving(FROM_NINEVEH.debreZeit), tradition: 'orthodox' },
    { key: 'hosanna', name: n('ሆሳዕና', 'Hosanna'), date: moving(FROM_NINEVEH.hosanna), tradition: 'orthodox' },
    { key: 'siklet', name: n('ስቅለት', 'Siklet (Good Friday)'), date: moving(FROM_NINEVEH.siklet), tradition: 'orthodox', public: true },
    { key: 'fasika', name: n('ፋሲካ', 'Fasika (Easter)'), date: moving(FROM_NINEVEH.fasika), tradition: 'orthodox', public: true },
    { key: 'erget', name: n('ዕርገት', 'Erget (Ascension)'), date: moving(FROM_NINEVEH.erget), tradition: 'orthodox' },
    { key: 'paraclete', name: n('ጰራቅሊጦስ', 'Paraclete (Pentecost)'), date: moving(FROM_NINEVEH.paraclete), tradition: 'orthodox' },
    // Fasts
    { key: 'nineveh', type: 'fast', name: n('ጾመ ነነዌ', 'Fast of Nineveh'), date: nin, end: moving(2), tradition: 'orthodox' },
    { key: 'abiy-tsom', type: 'fast', name: n('ዐቢይ ጾም', 'Abiy Tsom (Great Lent)'), date: moving(FROM_NINEVEH.abiyTsom), end: moving(FROM_NINEVEH.fasika - 1), tradition: 'orthodox' },
    { key: 'tsome-hawaryat', type: 'fast', name: n('ጾመ ሐዋርያት', 'Fast of the Apostles'), date: moving(FROM_NINEVEH.tsomeHawaryat), end: d(11, 4), tradition: 'orthodox' },
    { key: 'filseta', type: 'fast', name: n('ጾመ ፍልሰታ', 'Filseta'), date: d(12, 1), end: d(12, 15), tradition: 'orthodox' },
    { key: 'tsome-nebiyat', type: 'fast', name: n('ጾመ ነቢያት', 'Fast of the Prophets'), date: d(3, 15), end: addDays(genna, -1), tradition: 'orthodox' },
  ];

  // Muslim holidays: every occurrence that falls inside this Ethiopian year.
  const start = toJdn(d(1, 1));
  const end = toJdn({ year: year + 1, month: 1, day: 1 });
  const islamic: [string, ReturnType<typeof n>, number, number][] = [
    ['eid-al-fitr', n('ኢድ አል ፈጥር', 'Eid al-Fitr'), 10, 1],
    ['eid-al-adha', n('ኢድ አል አድሐ', 'Eid al-Adha'), 12, 10],
    ['mawlid', n('መውሊድ', 'Mawlid'), 3, 12],
  ];
  for (let iy = islamicYearOf(start) - 1; iy <= islamicYearOf(end) + 1; iy++) {
    for (const [key, name, month, day] of islamic) {
      const jdn = islamicToJdn(iy, month, day);
      if (jdn >= start && jdn < end) list.push({ key, name, date: fromJdn(jdn), tradition: 'muslim', public: true, estimated: true });
    }
  }

  return list
    .map((e) => ({ type: 'holiday' as const, public: false, estimated: false, ...e, gregorian: toGregorian(e.date) }))
    .sort((a, b) => compare(a.date, b.date));
}

const keep = (filter: HolidayFilter) => (h: Holiday) =>
  (filter.fasts || h.type === 'holiday') &&
  (!filter.public || h.public) &&
  (!filter.traditions || filter.traditions.includes(h.tradition));

/** Holidays of an Ethiopian year, sorted by date. Fasts only when `fasts: true`. */
export const holidays = (year: number, filter: HolidayFilter = {}): Holiday[] => all(year).filter(keep(filter));

/** Holidays that start in the given Ethiopian month. */
export const holidaysIn = (year: number, month: number, filter: HolidayFilter = {}): Holiday[] =>
  holidays(year, filter).filter((h) => h.date.month === month);

/** The first holiday on or after `from`. */
export function nextHoliday(from: EthiopianDate, filter: HolidayFilter = {}): Holiday {
  for (const year of [from.year, from.year + 1]) {
    const next = holidays(year, filter).find((h) => compare(h.date, from) >= 0);
    if (next) return next;
  }
  throw new RangeError('No holiday matches the filter');
}
