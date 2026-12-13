import { addDays, addMonths, addYears, compare, diffDays, today, type EthiopianDate } from '../src/index';

const frozen = <T>(d: EthiopianDate, fn: (d: EthiopianDate) => T): T => {
  const copy = { ...d };
  const out = fn(d);
  expect(d).toEqual(copy);
  return out;
};

test('addDays crosses Pagume into the new year', () => {
  expect(frozen({ year: 2018, month: 13, day: 5 }, (d) => addDays(d, 1))).toEqual({ year: 2019, month: 1, day: 1 });
  expect(addDays({ year: 2019, month: 1, day: 1 }, -1)).toEqual({ year: 2018, month: 13, day: 5 });
});

test('addMonths clamps to the end of Pagume', () => {
  expect(frozen({ year: 2019, month: 12, day: 30 }, (d) => addMonths(d, 1))).toEqual({ year: 2019, month: 13, day: 6 });
  expect(addMonths({ year: 2018, month: 12, day: 30 }, 1)).toEqual({ year: 2018, month: 13, day: 5 });
  expect(addMonths({ year: 2019, month: 13, day: 3 }, 1)).toEqual({ year: 2020, month: 1, day: 3 });
  expect(addMonths({ year: 2019, month: 1, day: 10 }, -1)).toEqual({ year: 2018, month: 13, day: 5 });
  expect(addMonths({ year: 2019, month: 4, day: 4 }, 26)).toEqual({ year: 2021, month: 4, day: 4 });
});

test('addYears clamps Pagume 6', () => {
  expect(frozen({ year: 2019, month: 13, day: 6 }, (d) => addYears(d, 1))).toEqual({ year: 2020, month: 13, day: 5 });
  expect(addYears({ year: 2019, month: 4, day: 4 }, -1)).toEqual({ year: 2018, month: 4, day: 4 });
});

test('diffDays and compare', () => {
  expect(diffDays({ year: 2019, month: 4, day: 4 }, { year: 2019, month: 4, day: 29 })).toBe(25);
  expect(diffDays({ year: 2019, month: 4, day: 29 }, { year: 2019, month: 4, day: 4 })).toBe(-25);
  expect(compare({ year: 2019, month: 4, day: 4 }, { year: 2019, month: 4, day: 5 })).toBe(-1);
  expect(compare({ year: 2019, month: 4, day: 5 }, { year: 2019, month: 4, day: 4 })).toBe(1);
  expect(compare({ year: 2019, month: 4, day: 4 }, { year: 2019, month: 4, day: 4 })).toBe(0);
});

describe('today', () => {
  afterEach(() => vi.useRealTimers());
  test('in a time zone', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-13T22:30:00Z')); // 01:30 on the 14th in Addis Ababa
    expect(today({ timeZone: 'Africa/Addis_Ababa' })).toEqual({ year: 2019, month: 4, day: 5 });
    expect(today({ timeZone: 'UTC' })).toEqual({ year: 2019, month: 4, day: 4 });
  });
  test('in local time by default', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 13, 12, 0));
    expect(today()).toEqual({ year: 2019, month: 4, day: 4 });
  });
});
