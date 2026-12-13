import axe from 'axe-core';
import '../../src/picker/index';
import type { MeskeremCalendar } from '../../src/picker/calendar';

export function mount<T extends HTMLElement = MeskeremCalendar>(html: string): T {
  document.body.innerHTML = html;
  return document.body.firstElementChild as T;
}

export const shadow = (el: HTMLElement) => el.shadowRoot!;
export const day = (el: HTMLElement, ethiopian: string) =>
  shadow(el).querySelector<HTMLButtonElement>(`button[data-date="${ethiopian}"]`)!;
export const days = (el: HTMLElement) => [...shadow(el).querySelectorAll<HTMLButtonElement>('button[data-date]')];
/** The text a screen reader announces for a day button. */
export const name = (b: HTMLElement) => b.querySelector('.sr')!.textContent!;
export const text = (el: HTMLElement, part: string) => shadow(el).querySelector(`[part~="${part}"]`)!.textContent!.replace(/\s+/g, ' ').trim();

/** Freezes the clock at 13 December 2026 (Tahsas 4, 2019), 09:00 local. */
export function freezeToday() {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 13, 9, 0));
}

export async function expectNoAxeViolations(el: HTMLElement) {
  const result = await axe.run(el);
  expect(result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
}
