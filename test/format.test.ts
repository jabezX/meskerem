import { format, monthName, parse, weekdayName, type EthiopianDate } from '../src/index';

const t: EthiopianDate = { year: 2019, month: 4, day: 4 }; // Sunday 13 December 2026
const pagume: EthiopianDate = { year: 2019, month: 13, day: 6 };
const styles = ['full', 'long', 'medium', 'short'] as const;
const locales = ['am', 'en'] as const;

test('styles in Amharic', () => {
  expect(format(t, { style: 'full' })).toBe('እሁድ፣ ታኅሣሥ 4 ቀን 2019 ዓ.ም.');
  expect(format(t, { style: 'long' })).toBe('ታኅሣሥ 4 ቀን 2019 ዓ.ም.');
  expect(format(t)).toBe('ታኅሣሥ 4, 2019');
  expect(format(t, { style: 'short' })).toBe('4/4/2019');
});

test('styles in English', () => {
  expect(format(t, { locale: 'en', style: 'full' })).toBe('Sunday, Tahsas 4, 2019 E.C.');
  expect(format(t, { locale: 'en', style: 'long' })).toBe('Tahsas 4, 2019 E.C.');
  expect(format(t, { locale: 'en' })).toBe('Tahsas 4, 2019');
  expect(format(t, { locale: 'en', style: 'short' })).toBe('4/4/2019');
});

test("Ge'ez numerals", () => {
  expect(format(t, { style: 'long', numerals: 'geez' })).toBe('ታኅሣሥ ፬ ቀን ፳፻፲፱ ዓ.ም.');
  expect(format(t, { style: 'short', numerals: 'geez' })).toBe('፬/፬/፳፻፲፱');
});

test('patterns', () => {
  expect(format(t, { pattern: 'EEEE d MMMM yyyy G' })).toBe('እሁድ 4 ታኅሣሥ 2019 ዓ.ም.');
  expect(format(t, { locale: 'en', pattern: "EEE dd/MM/yyyy 'at home'" })).toBe('Sun 04/04/2019 at home');
  expect(format(t, { locale: 'en', pattern: 'MMM d' })).toBe('Tah 4');
});

test('Pagume and no ERA anywhere', () => {
  const all: string[] = [];
  for (const locale of locales) for (const style of styles) for (const d of [t, pagume]) {
    all.push(format(d, { locale, style }), format(d, { locale, style, numerals: 'geez' }));
  }
  expect(format(pagume, { locale: 'en', style: 'long' })).toBe('Pagume 6, 2019 E.C.');
  expect(format(pagume, { style: 'medium' })).toBe('ጳጉሜ 6, 2019');
  expect(all.join('\n')).not.toMatch(/ERA/);
});

test('names', () => {
  expect(monthName(1, 'am')).toBe('መስከረም');
  expect(monthName(13, 'en')).toBe('Pagume');
  expect(monthName(4, 'en', true)).toBe('Tah');
  expect(weekdayName(0, 'am')).toBe('እሁድ');
  expect(weekdayName(1, 'am', true)).toBe('ሰኞ');
  expect(weekdayName(6, 'en')).toBe('Saturday');
});

test('parse accepts the common ways of writing a date', () => {
  for (const s of ['4/4/2019', ' 4-4-2019 ', '04.04.2019', '፬/፬/፳፻፲፱', 'Tahsas 4, 2019', '4 Tahsas 2019',
    'ታኅሣሥ 4 2019', '4 ታኅሣሥ 2019', 'ታኅሣሥ 4 ቀን 2019 ዓ.ም.', 'tahsas 4 2019', 'Tah 4 2019']) {
    expect(parse(s), s).toEqual(t);
  }
  expect(parse('6/13/2019')).toEqual(pagume);
});

test('parse rejects what is not a date', () => {
  for (const s of ['31/1/2019', '6/13/2018', '0/1/2019', 'Tahsas 2019', '', 'hello', '4/4', '4/4/2019/1', '፬፬/፬/፳፻፲፱x']) {
    expect(parse(s), s).toBeNull();
  }
});

test('parse reads back everything format writes', () => {
  for (const locale of locales) for (const style of styles) for (const numerals of ['latin', 'geez'] as const) {
    for (const d of [t, pagume]) expect(parse(format(d, { locale, style, numerals }))).toEqual(d);
  }
});

test('parse wants a four-digit year', () => {
  expect(parse('4/4/19')).toBeNull();
  expect(parse('Tahsas 4, 19')).toBeNull();
  expect(parse('1/1/0')).toBeNull();
  expect(parse('፬/፬/፲፱')).toBeNull();
});
