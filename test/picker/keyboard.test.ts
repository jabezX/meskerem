import { userEvent } from 'vitest/browser';
import { day, days, freezeToday, mount, shadow } from './helpers';

beforeEach(freezeToday);
afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
});

const focused = (el: HTMLElement) => (shadow(el).activeElement as HTMLElement | null)?.dataset.date;
async function press(el: HTMLElement, start: string, keys: string) {
  day(el, start).focus();
  await userEvent.keyboard(keys);
  return focused(el);
}

test('arrow keys move by day and week, crossing months', async () => {
  const el = mount('<meskerem-calendar></meskerem-calendar>');
  expect(await press(el, '2019-4-4', '{ArrowRight}')).toBe('2019-4-5');
  expect(await press(el, '2019-4-5', '{ArrowDown}')).toBe('2019-4-12');
  expect(await press(el, '2019-4-12', '{ArrowUp}{ArrowLeft}')).toBe('2019-4-4');
  expect(await press(el, '2019-4-1', '{ArrowLeft}')).toBe('2019-3-30');
  expect(days(el)).toHaveLength(30); // now showing Hidar
});

test('PageUp/PageDown move by month, with Shift by year; Home/End to the week edges', async () => {
  const el = mount('<meskerem-calendar></meskerem-calendar>');
  expect(await press(el, '2019-4-4', '{PageDown}')).toBe('2019-5-4');
  expect(await press(el, '2019-5-4', '{PageUp}')).toBe('2019-4-4');
  expect(await press(el, '2019-4-4', '{Shift>}{PageDown}{/Shift}')).toBe('2020-4-4');
  expect(await press(el, '2020-4-4', '{Shift>}{PageUp}{/Shift}')).toBe('2019-4-4');
  expect(await press(el, '2019-4-11', '{Home}')).toBe('2019-4-5'); // Sunday → Monday
  expect(await press(el, '2019-4-5', '{End}')).toBe('2019-4-11');
  expect(await press(el, '2019-4-4', '{Home}')).toBe('2019-4-1'); // the row's first day in this month
});

test('through Pagume', async () => {
  const el = mount('<meskerem-calendar value="2027-09-05"></meskerem-calendar>'); // Nehase 30, 2019
  expect(await press(el, '2019-12-30', '{ArrowRight}')).toBe('2019-13-1');
  expect(await press(el, '2019-13-1', '{End}')).toBe('2019-13-6'); // the row ends with Pagume 6: Home/End stay in the month
  expect(await press(el, '2019-13-6', '{ArrowRight}')).toBe('2020-1-1');
});

test('exactly one day is in the tab order', () => {
  const el = mount('<meskerem-calendar></meskerem-calendar>');
  expect(days(el).filter((b) => b.tabIndex === 0).map((b) => b.dataset.date)).toEqual(['2019-4-4']);
});

test('Enter selects and fires change', async () => {
  const el = mount('<meskerem-calendar></meskerem-calendar>');
  const seen: string[] = [];
  el.addEventListener('change', () => seen.push(el.value));
  await press(el, '2019-4-4', '{Enter}');
  expect(seen).toEqual(['2026-12-13']);
  expect(el.ethiopian).toEqual({ year: 2019, month: 4, day: 4 });
  expect(day(el, '2019-4-4').getAttribute('part')).toContain('selected');
  day(el, '2019-4-29').click();
  expect(el.value).toBe('2027-01-07');
});

test('min and max', async () => {
  const el = mount('<meskerem-calendar max="2026-12-20"></meskerem-calendar>'); // Tahsas 11
  expect(await press(el, '2019-4-11', '{ArrowRight}')).toBe('2019-4-11');
  expect(day(el, '2019-4-12').getAttribute('aria-disabled')).toBe('true');
  day(el, '2019-4-12').click();
  expect(el.value).toBe('');
  const low = mount('<meskerem-calendar min="2026-12-13"></meskerem-calendar>');
  expect(await press(low, '2019-4-4', '{ArrowLeft}')).toBe('2019-4-4');
});

test('works in a form', () => {
  document.body.innerHTML = '<form><meskerem-calendar name="d"></meskerem-calendar></form>';
  const form = document.querySelector('form')!;
  const el = form.querySelector('meskerem-calendar')!;
  day(el, '2019-4-4').click();
  expect(new FormData(form).get('d')).toBe('2026-12-13');
  form.reset();
  expect(el.value).toBe('');
  expect(new FormData(form).get('d')).toBeNull();
});

test('disabled', () => {
  const el = mount('<meskerem-calendar disabled></meskerem-calendar>');
  day(el, '2019-4-4').click();
  expect(el.value).toBe('');
  expect(days(el).every((b) => b.getAttribute('aria-disabled') === 'true')).toBe(true);
});

test('a min after today: the keyboard still reaches the first allowed day', async () => {
  const el = mount('<meskerem-calendar min="2027-01-20"></meskerem-calendar>'); // Tir 12
  expect(await press(el, '2019-4-4', '{ArrowRight}')).toBe('2019-5-12');
  await userEvent.keyboard('{Enter}');
  expect(el.value).toBe('2027-01-20');
  const other = mount('<meskerem-calendar min="2027-01-20"></meskerem-calendar>');
  shadow(other).querySelector<HTMLButtonElement>('[data-step="1"]')!.click();
  expect(days(other).filter((b) => b.tabIndex === 0).map((b) => b.dataset.date)).toEqual(['2019-5-12']);
});

test('the month buttons and the switch keep focus when pressed', async () => {
  const el = mount('<meskerem-calendar></meskerem-calendar>');
  shadow(el).querySelector<HTMLButtonElement>('[data-step="1"]')!.focus();
  await userEvent.keyboard('{Enter}{Enter}');
  expect(days(el)).toHaveLength(30);
  expect(day(el, '2019-6-1')).toBeTruthy(); // Yekatit
  expect((shadow(el).activeElement as HTMLElement).dataset.step).toBe('1');
  shadow(el).querySelector<HTMLButtonElement>('[data-primary="gregorian"]')!.focus();
  await userEvent.keyboard('{Enter}');
  expect((shadow(el).activeElement as HTMLElement).dataset.primary).toBe('gregorian');
});
