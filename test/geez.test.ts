import { fromGeez, toGeez } from '../src/index';

const cases: [number, string][] = [
  [1, '፩'], [9, '፱'], [10, '፲'], [11, '፲፩'], [30, '፴'], [99, '፺፱'], [100, '፻'], [101, '፻፩'],
  [110, '፻፲'], [200, '፪፻'], [1000, '፲፻'], [2019, '፳፻፲፱'], [9999, '፺፱፻፺፱'], [10000, '፼'], [10001, '፼፩'],
  [20000, '፪፼'], [10100, '፼፻'], [100000, '፲፼'], [1000000, '፻፼'], [12345678, '፲፪፻፴፬፼፶፮፻፸፰'],
];

test.each(cases)('%i ⇄ %s', (n, s) => {
  expect(toGeez(n)).toBe(s);
  expect(fromGeez(s)).toBe(n);
});

test('round-trips 1–10000', () => {
  for (let n = 1; n <= 10000; n++) expect(fromGeez(toGeez(n))).toBe(n);
});

test('rejects', () => {
  expect(() => toGeez(0)).toThrow(RangeError);
  expect(() => toGeez(1.5)).toThrow(RangeError);
  expect(() => toGeez(100_000_000)).toThrow(RangeError);
  expect(fromGeez('abc')).toBeNull();
  expect(fromGeez('')).toBeNull();
});
