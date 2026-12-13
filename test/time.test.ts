import { formatTime, fromEthiopianTime, toEthiopianTime } from '../src/index';

test('the Ethiopian clock starts at dawn', () => {
  expect(toEthiopianTime(9, 0)).toEqual({ hour: 3, minute: 0, period: 'morning' });
  expect(toEthiopianTime(6, 0)).toEqual({ hour: 12, minute: 0, period: 'morning' });
  expect(toEthiopianTime(7, 15)).toEqual({ hour: 1, minute: 15, period: 'morning' });
  expect(toEthiopianTime(12, 0)).toEqual({ hour: 6, minute: 0, period: 'afternoon' });
  expect(toEthiopianTime(18, 30)).toEqual({ hour: 12, minute: 30, period: 'evening' });
  expect(toEthiopianTime(0, 0)).toEqual({ hour: 6, minute: 0, period: 'night' });
  expect(toEthiopianTime(5, 59)).toEqual({ hour: 11, minute: 59, period: 'night' });
});

test('round-trips every hour', () => {
  for (let h = 0; h < 24; h++) expect(fromEthiopianTime(toEthiopianTime(h, 7))).toEqual({ hours: h, minutes: 7 });
});

test('formats in Amharic and English', () => {
  expect(formatTime({ hours: 9, minutes: 0 })).toBe('ከጠዋቱ 3:00');
  expect(formatTime({ hours: 14, minutes: 5 })).toBe('ከሰዓት በኋላ 8:05');
  expect(formatTime({ hours: 20, minutes: 0 })).toBe('ከምሽቱ 2:00');
  expect(formatTime({ hours: 2, minutes: 0 })).toBe('ከሌሊቱ 8:00');
  expect(formatTime({ hours: 9, minutes: 0 }, { locale: 'en' })).toBe('3:00 in the morning');
  expect(formatTime({ hours: 14, minutes: 5 }, { locale: 'en' })).toBe('8:05 in the afternoon');
  expect(formatTime({ hours: 20, minutes: 0 }, { locale: 'en' })).toBe('2:00 in the evening');
  expect(formatTime({ hours: 2, minutes: 0 }, { locale: 'en' })).toBe('8:00 at night');
  expect(formatTime(new Date(2026, 11, 13, 9, 41))).toBe('ከጠዋቱ 3:41');
  expect(formatTime({ hours: 9, minutes: 5 }, { numerals: 'geez' })).toBe('ከጠዋቱ ፫:05');
});

test('rejects impossible times', () => {
  expect(() => toEthiopianTime(24, 0)).toThrow(RangeError);
  expect(() => toEthiopianTime(3, 60)).toThrow(RangeError);
  expect(() => fromEthiopianTime({ hour: 13, minute: 0, period: 'morning' })).toThrow(RangeError);
});
