import { daysInMonth, isLeapYear, isValid, toEthiopian, toGregorian, weekday } from '../src/index';

const intl = new Intl.DateTimeFormat('en-u-ca-ethiopic', { timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric' });
function viaIntl(y: number, m: number, d: number) {
  const p = Object.fromEntries(intl.formatToParts(new Date(Date.UTC(y, m - 1, d))).map((x) => [x.type, x.value]));
  return { year: Number(p.relatedYear ?? p.year), month: Number(p.month), day: Number(p.day) };
}

test('matches the built-in Ethiopian calendar for every day 1900–2100', () => {
  for (let t = Date.UTC(1900, 0, 1); t <= Date.UTC(2100, 11, 31); t += 864e5) {
    const g = new Date(t);
    const greg = { year: g.getUTCFullYear(), month: g.getUTCMonth() + 1, day: g.getUTCDate() };
    const e = toEthiopian(greg);
    expect(e).toEqual(viaIntl(greg.year, greg.month, greg.day));
    expect(toGregorian(e)).toEqual(greg);
  }
});

test('known dates', () => {
  expect(toEthiopian({ year: 2026, month: 12, day: 13 })).toEqual({ year: 2019, month: 4, day: 4 });
  expect(toEthiopian({ year: 2023, month: 9, day: 12 })).toEqual({ year: 2016, month: 1, day: 1 });
  expect(weekday({ year: 2019, month: 4, day: 1 })).toBe(4); // Thursday 10 Dec 2026
});

test('a Date uses its local fields', () => {
  expect(toEthiopian(new Date(2026, 11, 13, 23, 30))).toEqual({ year: 2019, month: 4, day: 4 });
  expect(toEthiopian(new Date(2026, 11, 13, 0, 5))).toEqual({ year: 2019, month: 4, day: 4 });
});

test('leap years and Pagume', () => {
  expect(isLeapYear(2019)).toBe(true);
  expect(isLeapYear(2018)).toBe(false);
  expect(daysInMonth(2019, 13)).toBe(6);
  expect(daysInMonth(2018, 13)).toBe(5);
  expect(daysInMonth(2018, 4)).toBe(30);
  expect(isValid({ year: 2018, month: 13, day: 6 })).toBe(false);
  expect(isValid({ year: 2019, month: 13, day: 6 })).toBe(true);
  expect(isValid({ year: 2019, month: 14, day: 1 })).toBe(false);
  expect(isValid({ year: 2019, month: 1, day: 0 })).toBe(false);
  expect(isValid({ year: 2019.5, month: 1, day: 1 })).toBe(false);
});

test('rejects invalid input', () => {
  expect(() => toGregorian({ year: 2018, month: 13, day: 6 })).toThrow(RangeError);
  expect(() => toEthiopian({ year: 2026, month: 2, day: 30 })).toThrow(RangeError);
});
