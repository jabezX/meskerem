import { userEvent } from 'vitest/browser';
import type { MeskeremDatePicker } from '../../src/picker/date-picker';
import { day, expectNoAxeViolations, freezeToday, mount, shadow } from './helpers';

beforeEach(freezeToday);
afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
});

const parts = (el: MeskeremDatePicker) => {
  const s = shadow(el);
  return {
    input: s.querySelector<HTMLInputElement>('input')!,
    button: s.querySelector<HTMLButtonElement>('button[part~="button"]')!,
    popover: s.querySelector<HTMLElement>('[popover]')!,
    calendar: s.querySelector<HTMLElement>('meskerem-calendar')!,
  };
};
const isOpen = (el: MeskeremDatePicker) => parts(el).popover.matches(':popover-open');

async function typeDate(el: MeskeremDatePicker, text: string) {
  const { input } = parts(el);
  input.focus();
  input.select();
  await userEvent.keyboard(text ? text : '{Backspace}');
  await userEvent.tab();
}

test('the button opens the calendar on today, Escape closes it and returns focus', async () => {
  const el = mount<MeskeremDatePicker>('<meskerem-date-picker></meskerem-date-picker>');
  const { button, calendar } = parts(el);
  button.click();
  expect(isOpen(el)).toBe(true);
  expect(button.getAttribute('aria-expanded')).toBe('true');
  expect((shadow(calendar).activeElement as HTMLElement).dataset.date).toBe('2019-4-4');
  await userEvent.keyboard('{Escape}');
  expect(isOpen(el)).toBe(false);
  expect(shadow(el).activeElement).toBe(button);
});

test('picking a day fills the field, sets the value and closes', async () => {
  const el = mount<MeskeremDatePicker>('<meskerem-date-picker></meskerem-date-picker>');
  const changes: string[] = [];
  el.addEventListener('change', () => changes.push(el.value));
  parts(el).button.click();
  day(parts(el).calendar, '2019-4-4').click();
  expect(isOpen(el)).toBe(false);
  expect(parts(el).input.value).toBe('ታኅሣሥ 4, 2019');
  expect(el.value).toBe('2026-12-13');
  expect(el.ethiopian).toEqual({ year: 2019, month: 4, day: 4 });
  expect(changes).toEqual(['2026-12-13']);
});

test('typing a date, in Ge\'ez numerals too', async () => {
  const el = mount<MeskeremDatePicker>('<meskerem-date-picker locale="en"></meskerem-date-picker>');
  await typeDate(el, '፬/፬/፳፻፲፱');
  expect(el.value).toBe('2026-12-13');
  expect(parts(el).input.value).toBe('Tahsas 4, 2019');
  expect(el.validity.valid).toBe(true);
});

test('text that is not a date makes the field invalid', async () => {
  document.body.innerHTML = '<form><meskerem-date-picker name="d" locale="en"></meskerem-date-picker></form>';
  const form = document.querySelector('form')!;
  const el = form.querySelector('meskerem-date-picker')!;
  await typeDate(el, '31/1/2019');
  expect(el.validity.badInput).toBe(true);
  expect(form.checkValidity()).toBe(false);
  expect(el.validationMessage).toMatch(/date/i);
  expect(el.value).toBe('');
  await typeDate(el, '4/4/2019');
  expect(el.validity.valid).toBe(true);
  expect(new FormData(form).get('d')).toBe('2026-12-13');
});

test('required and max', async () => {
  const el = mount<MeskeremDatePicker>('<meskerem-date-picker required max="2026-12-20"></meskerem-date-picker>');
  expect(el.validity.valueMissing).toBe(true);
  expect(el.validationMessage).not.toBe('');
  await typeDate(el, '20/4/2019'); // 29 December 2026
  expect(el.validity.rangeOverflow).toBe(true);
  await typeDate(el, '11/4/2019');
  expect(el.validity.valid).toBe(true);
});

test('value set from code shows in the field', () => {
  const el = mount<MeskeremDatePicker>('<meskerem-date-picker value="2027-01-07" numerals="geez"></meskerem-date-picker>');
  expect(parts(el).input.value).toBe('ታኅሣሥ ፳፱, ፳፻፲፱');
  el.value = '';
  expect(parts(el).input.value).toBe('');
});

test('no accessibility violations with the calendar open', async () => {
  const el = mount<MeskeremDatePicker>('<meskerem-date-picker label="Appointment"></meskerem-date-picker>');
  parts(el).button.click();
  await expectNoAxeViolations(el);
});

test('the calendar button closes the popover it opened', async () => {
  const el = mount<MeskeremDatePicker>('<meskerem-date-picker></meskerem-date-picker>');
  await userEvent.click(parts(el).button);
  expect(isOpen(el)).toBe(true);
  await userEvent.click(parts(el).button);
  expect(isOpen(el)).toBe(false);
});

test('clicking another field while the calendar is open leaves focus there', async () => {
  document.body.innerHTML = '<input id="other"><br><meskerem-date-picker></meskerem-date-picker>';
  const el = document.querySelector('meskerem-date-picker')!;
  const other = document.querySelector<HTMLInputElement>('#other')!;
  await userEvent.click(parts(el).button);
  await userEvent.click(other);
  await userEvent.keyboard('abc');
  expect(isOpen(el)).toBe(false);
  expect(other.value).toBe('abc');
});
