import { compare, diffDays, holidays, holidaysIn, nextHoliday, toEthiopian, toGregorian, type GregorianDate, type Holiday } from '../src/index';

const g = (s: string): GregorianDate => {
  const [year, month, day] = s.split('-').map(Number) as [number, number, number];
  return { year, month, day };
};
const find = (list: Holiday[], key: string) => list.find((h) => h.key === key)!;

test('Fasika from Bahire Hasab matches the published dates', () => {
  const known: [number, string][] = [[2016, '2024-05-05'], [2017, '2025-04-20'], [2018, '2026-04-12'], [2019, '2027-05-02'], [2020, '2028-04-16']];
  for (const [year, date] of known) expect(find(holidays(year), 'fasika').gregorian).toEqual(g(date));
});

test('Genna stays on 7 January and Timket on Tir 11', () => {
  for (let year = 2014; year <= 2030; year++) {
    const list = holidays(year);
    const genna = find(list, 'genna');
    expect(genna.gregorian.month).toBe(1);
    expect(genna.gregorian.day).toBe(7);
    expect(genna.date.day).toBe(year % 4 === 0 ? 28 : 29);
    expect(find(list, 'timket').date).toEqual({ year, month: 5, day: 11 });
  }
  expect(find(holidays(2016), 'timket').gregorian).toEqual(g('2024-01-20'));
  expect(find(holidays(2017), 'timket').gregorian).toEqual(g('2025-01-19'));
  expect(find(holidays(2018), 'timket').gregorian).toEqual(g('2026-01-19'));
  expect(find(holidays(2020), 'timket').gregorian).toEqual(g('2028-01-20'));
});

test('Muslim holidays are estimated and within a day of what was observed', () => {
  const close = (key: string, year: number, date: string) => {
    const h = find(holidays(year), key);
    expect(h.estimated).toBe(true);
    expect(Math.abs(diffDays(h.date, toEthiopian(g(date))))).toBeLessThanOrEqual(1);
  };
  close('eid-al-fitr', 2016, '2024-04-10');
  close('eid-al-fitr', 2017, '2025-03-30');
  close('eid-al-adha', 2016, '2024-06-16');
  close('eid-al-adha', 2017, '2025-06-06');
});

test('a Muslim holiday that falls twice in one Ethiopian year is listed twice', () => {
  let found = false;
  for (let year = 2000; year <= 2040 && !found; year++) {
    const keys = holidays(year).map((h) => h.key);
    for (const key of ['eid-al-fitr', 'eid-al-adha', 'mawlid']) if (keys.filter((k) => k === key).length === 2) found = true;
  }
  expect(found).toBe(true);
});

test('every entry is consistent and the list is sorted', () => {
  for (let year = 2010; year <= 2030; year++) {
    const list = holidays(year, { fasts: true });
    for (const h of list) {
      expect(h.gregorian).toEqual(toGregorian(h.date));
      expect(h.date.year).toBe(year);
      if (h.type === 'fast') expect(compare(h.end!, h.date)).toBe(1);
      expect(h.name.am && h.name.en).toBeTruthy();
    }
    for (let i = 1; i < list.length; i++) expect(compare(list[i - 1]!.date, list[i]!.date)).toBeLessThanOrEqual(0);
  }
});

test('filters', () => {
  const pub = holidays(2019, { public: true }).map((h) => h.key);
  expect(pub).toContain('fasika');
  expect(pub).toContain('eid-al-fitr');
  expect(pub).not.toContain('hosanna');
  expect(holidays(2019).some((h) => h.type === 'fast')).toBe(false);
  expect(holidays(2019, { traditions: ['muslim'] }).every((h) => h.tradition === 'muslim')).toBe(true);
  const withFasts = holidays(2019, { fasts: true });
  const lent = find(withFasts, 'abiy-tsom');
  expect(diffDays(lent.end!, find(withFasts, 'fasika').date)).toBe(1);
  expect(diffDays(lent.date, lent.end!)).toBe(54); // 55 days
  expect(holidaysIn(2019, 4).map((h) => h.key)).toEqual(['genna']);
});

test('nextHoliday', () => {
  expect(nextHoliday({ year: 2019, month: 4, day: 4 }, { public: true }).key).toBe('genna');
  const fromPagume = nextHoliday({ year: 2018, month: 13, day: 3 });
  expect(fromPagume.key).toBe('enkutatash');
  expect(fromPagume.date.year).toBe(2019);
  expect(nextHoliday({ year: 2019, month: 4, day: 29 }).key).toBe('genna'); // on the day itself
});
