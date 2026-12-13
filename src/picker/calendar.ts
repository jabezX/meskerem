import {
  addDays,
  addMonths,
  addYears,
  compare,
  daysInMonth,
  diffDays,
  toEthiopian,
  toGregorian,
  today as todayIn,
  weekday,
  type EthiopianDate,
  type GregorianDate,
} from '../calendar';
import { format } from '../format';
import { toGeez } from '../geez';
import { holidaysIn, nextHoliday, type Holiday, type HolidayFilter } from '../holidays';
import { LOCALES, weekdayName, type Locale, type Numerals } from '../locale';
import { formatTime } from '../time';
import { css } from './styles';

type Primary = 'ethiopian' | 'gregorian';

const sheet = typeof CSSStyleSheet === 'function' ? new CSSStyleSheet() : null;
sheet?.replaceSync(css);

const UI: Record<Locale, { prev: string; next: string; switch: string; eth: string; greg: string }> = {
  am: { prev: 'ያለፈው ወር', next: 'የሚቀጥለው ወር', switch: 'የትኛው የቀን አቆጣጠር ይቅደም', eth: 'የኢትዮጵያ አቆጣጠር', greg: 'የፈረንጅ አቆጣጠር' },
  en: { prev: 'Previous month', next: 'Next month', switch: 'Which calendar comes first', eth: 'Ethiopian calendar', greg: 'Gregorian calendar' },
};

const gregLong = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const gregMonth = (g: GregorianDate, style: 'long' | 'short') =>
  new Intl.DateTimeFormat('en-GB', { month: style, year: 'numeric', timeZone: 'UTC' }).format(Date.UTC(g.year, g.month - 1, 1));
const utc = (g: GregorianDate) => Date.UTC(g.year, g.month - 1, g.day);

export const isoOf = (g: GregorianDate): string =>
  `${String(g.year).padStart(4, '0')}-${String(g.month).padStart(2, '0')}-${String(g.day).padStart(2, '0')}`;

export function fromIso(value: string | null): GregorianDate | null {
  const m = value ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(value) : null;
  if (!m) return null;
  const g = { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]) };
  try {
    toEthiopian(g); // throws on 2026-02-30 and the like
    return g;
  } catch {
    return null;
  }
}

const key = (e: EthiopianDate) => `${e.year}-${e.month}-${e.day}`;
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** `<meskerem-calendar>`: an Ethiopian month grid with the Gregorian dates alongside. */
export class MeskeremCalendar extends HTMLElement {
  static formAssociated = true;
  static observedAttributes = ['value', 'min', 'max', 'locale', 'numerals', 'week-start', 'show-gregorian', 'holidays', 'theme', 'disabled'];

  protected root: ShadowRoot;
  protected view: { year: number; month: number } | null = null;
  protected primary: Primary = 'ethiopian';
  /** The day that keeps keyboard focus while moving around. */
  protected focusDate: EthiopianDate | null = null;
  protected internals: ElementInternals;
  private formDisabled = false;
  private timer: ReturnType<typeof setInterval> | undefined;

  constructor() {
    super();
    this.root = this.attachShadow({ mode: 'open', delegatesFocus: false });
    if (sheet) this.root.adoptedStyleSheets = [sheet];
    else this.root.innerHTML = `<style>${css}</style>`;
    this.internals = this.attachInternals();
    this.root.addEventListener('click', (e) => this.onClick(e));
    this.root.addEventListener('keydown', (e) => this.onKey(e as KeyboardEvent));
  }

  connectedCallback() {
    this.render();
    this.timer = setInterval(() => this.renderFooter(), 30_000);
  }

  disconnectedCallback() {
    clearInterval(this.timer);
  }

  attributeChangedCallback(name: string, old: string | null, value: string | null) {
    if (old === value) return;
    if (name === 'value') {
      this.view = null; // show the month of the new value
      this.focusDate = null;
      this.internals.setFormValue(this.value || null);
    }
    if (this.isConnected) this.render();
  }

  // ── Properties ──

  get value(): string {
    const g = fromIso(this.getAttribute('value'));
    return g ? isoOf(g) : '';
  }
  set value(v: string) {
    if (v) this.setAttribute('value', v);
    else this.removeAttribute('value');
  }

  /** The selected date in the Ethiopian calendar, or null. */
  get ethiopian(): EthiopianDate | null {
    const g = fromIso(this.getAttribute('value'));
    return g ? toEthiopian(g) : null;
  }

  protected get locale(): Locale {
    return this.getAttribute('locale') === 'en' ? 'en' : 'am';
  }
  protected get numerals(): Numerals {
    const n = this.getAttribute('numerals');
    if (n === 'geez' || n === 'latin') return n;
    return this.getAttribute('theme') === 'manuscript' ? 'geez' : 'latin';
  }
  protected get weekStart(): number {
    return this.getAttribute('week-start') === 'sunday' ? 0 : 1;
  }
  protected get showGregorian(): boolean {
    return this.getAttribute('show-gregorian') !== 'false';
  }
  protected get holidayFilter(): HolidayFilter | null {
    const h = this.getAttribute('holidays');
    return h === 'off' ? null : h === 'all' ? {} : { public: true };
  }
  protected bound(name: 'min' | 'max'): EthiopianDate | null {
    const g = fromIso(this.getAttribute(name));
    return g ? toEthiopian(g) : null;
  }
  protected outOfRange(e: EthiopianDate): boolean {
    const min = this.bound('min');
    const max = this.bound('max');
    return (!!min && compare(e, min) < 0) || (!!max && compare(e, max) > 0);
  }
  protected isDisabled(e: EthiopianDate): boolean {
    return this.hasAttribute('disabled') || this.formDisabled || this.outOfRange(e);
  }
  protected num(n: number): string {
    return this.numerals === 'geez' ? toGeez(n) : String(n);
  }

  protected currentView(): { year: number; month: number } {
    if (!this.view) {
      const e = this.ethiopian ?? todayIn();
      this.view = { year: e.year, month: e.month };
    }
    return this.view;
  }

  /** Shows another month; `step` is in months. */
  showMonth(step: number) {
    const v = this.currentView();
    const e = addMonths({ ...v, day: 1 }, step);
    this.view = { year: e.year, month: e.month };
    this.render();
  }

  // ── Rendering ──

  protected render() {
    const { year, month } = this.currentView();
    const locale = this.locale;
    const ui = UI[locale];
    const today = todayIn();
    const selected = this.ethiopian;
    const filter = this.holidayFilter;
    const marks = new Map<string, Holiday>();
    if (filter) for (const h of holidaysIn(year, month, filter)) marks.set(key(h.date), h);

    const length = daysInMonth(year, month);
    const first = toGregorian({ year, month, day: 1 });
    const last = toGregorian({ year, month, day: length });
    const span = (style: 'long' | 'short') => {
      const a = gregMonth(first, style);
      const b = gregMonth(last, style);
      return a === b ? a : `${a} – ${b}`;
    };
    const ethTitle = `${LOCALES[locale].months[month - 1]} <span class="year">${this.num(year)}</span>`;
    const otherName = LOCALES[locale === 'am' ? 'en' : 'am'].months[month - 1];
    const [title, sub] =
      this.primary === 'ethiopian'
        ? [ethTitle, `${otherName} · ${span('short')}`]
        : [span('long'), `${LOCALES[locale].months[month - 1]} ${this.num(year)}`];

    // Weekday header, starting on Monday or Sunday
    const order = Array.from({ length: 7 }, (_, i) => (i + this.weekStart) % 7);
    const head = order
      .map((wd) => `<div role="columnheader" class="${wd === 0 ? 'sunday' : ''}" aria-label="${weekdayName(wd, locale)}">${weekdayName(wd, locale, true)}</div>`)
      .join('');

    // Day cells
    const lead = (weekday({ year, month, day: 1 }) - this.weekStart + 7) % 7;
    const cells: string[] = Array.from({ length: lead }, () => '<div role="gridcell"></div>');
    const focus = this.focusTarget(year, month, length, today, selected);
    for (let day = 1; day <= length; day++) {
      const e = { year, month, day };
      const g = toGregorian(e);
      const holiday = marks.get(key(e));
      const isToday = compare(e, today) === 0;
      const isSelected = !!selected && compare(e, selected) === 0;
      const disabled = this.isDisabled(e);
      const parts = ['day', isToday && 'today', holiday && 'holiday', isSelected && 'selected', disabled && 'disabled'].filter(Boolean).join(' ');
      const classes = parts + (weekday(e) === 0 ? ' sunday' : '');
      const label = [format(e, { locale, style: 'full' }), gregLong.format(utc(g)), holiday?.name[locale]].filter(Boolean).join(', ');
      const [big, small] = this.primary === 'ethiopian' ? [this.num(day), String(g.day)] : [String(g.day), this.num(day)];
      cells.push(
        `<div role="gridcell" aria-selected="${isSelected}"><button type="button" part="${parts}" class="${classes}" data-date="${key(e)}" data-gregorian="${isoOf(g)}"` +
          ` tabindex="${focus === day ? 0 : -1}"${isToday ? ' aria-current="date"' : ''}${disabled ? ' aria-disabled="true"' : ''}` +
          `${holiday ? ` data-name="${esc(holiday.name[locale])}"` : ''}>` +
          `<span class="big" aria-hidden="true">${big}</span>${this.showGregorian ? `<span class="small" aria-hidden="true">${small}</span>` : ''}` +
          `<span class="sr">${esc(label)}</span></button></div>`,
      );
    }
    while (cells.length % 7) cells.push('<div role="gridcell"></div>');
    const rows = [];
    for (let i = 0; i < cells.length; i += 7) rows.push(`<div role="row" class="row">${cells.slice(i, i + 7).join('')}</div>`);

    const pressed = (p: Primary) => `aria-pressed="${this.primary === p}"`;
    const body =
      `<div class="root" part="root">` +
      `<div class="header" part="header"><div class="title" id="title">${title}</div><div class="sub">${sub}</div>` +
      `<div class="controls"><div class="switch" role="group" aria-label="${ui.switch}">` +
      `<button type="button" data-primary="ethiopian" ${pressed('ethiopian')}>ዓ.ም<span class="sr"> (${ui.eth})</span></button>` +
      `<button type="button" data-primary="gregorian" ${pressed('gregorian')}>G.C.<span class="sr"> (${ui.greg})</span></button></div>` +
      `<div class="nav"><button type="button" data-step="-1" aria-label="${ui.prev}">‹</button><button type="button" data-step="1" aria-label="${ui.next}">›</button></div></div></div>` +
      `<div class="grid" role="grid" part="grid" aria-labelledby="title"><div role="row" class="row weekdays">${head}</div>${rows.join('')}</div>` +
      `<div class="footer" part="footer"></div></div>`;

    const style = sheet ? '' : `<style>${css}</style>`;
    this.root.innerHTML = style + body;
    this.renderFooter();
  }

  /** The day that gets tabindex=0: the selected day, else today, else the 1st, if they are in this month. */
  protected focusTarget(year: number, month: number, _length: number, today: EthiopianDate, selected: EthiopianDate | null): number {
    let day = 1;
    for (const d of [this.focusDate, selected, today]) if (d && d.year === year && d.month === month) { day = d.day; break; }
    // Prefer an allowed day, so keyboard users never start stuck on a disabled one
    const allowed = this.clamp({ year, month, day });
    return allowed.year === year && allowed.month === month ? allowed.day : day;
  }

  /** The date moved inside min..max. */
  protected clamp(e: EthiopianDate): EthiopianDate {
    const min = this.bound('min');
    const max = this.bound('max');
    if (min && compare(e, min) < 0) return min;
    if (max && compare(e, max) > 0) return max;
    return e;
  }

  protected renderFooter() {
    const footer = this.root.querySelector('.footer');
    if (!footer) return;
    const locale = this.locale;
    const now = new Date();
    const today = todayIn();
    const left = `${weekdayName(weekday(today), locale)} · ${formatTime(now, { locale, numerals: this.numerals })}`;
    let right = '';
    const filter = this.holidayFilter;
    if (filter) {
      const h = nextHoliday(today, filter);
      const name = h.name[locale].split(' (')[0]!;
      const days = diffDays(today, h.date);
      const n = this.num(days);
      right =
        locale === 'am'
          ? days === 0 ? `ዛሬ ${name}` : days === 1 ? `${name} ነገ` : `${name} ከ${n} ቀን በኋላ`
          : days === 0 ? `${name} is today` : days === 1 ? `${name} tomorrow` : `${name} in ${n} days`;
    }
    footer.innerHTML = `<span>${left}</span>${right ? `<span class="next">${right}</span>` : ''}`;
  }

  // ── Interaction ──

  /** Selects a day, as a click or Enter would. Ignored for disabled days. */
  select(e: EthiopianDate) {
    if (this.isDisabled(e)) return;
    this.value = isoOf(toGregorian(e));
    this.focusDate = e;
    this.render();
    this.focusDay(e);
    this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  }

  /** Moves keyboard focus to the day in the tab order (the selected day, else today, else the 1st). */
  focusActive() {
    this.root.querySelector<HTMLButtonElement>('button[data-date][tabindex="0"]')?.focus();
  }

  protected focusDay(e: EthiopianDate) {
    this.root.querySelector<HTMLButtonElement>(`button[data-date="${key(e)}"]`)?.focus();
  }

  protected moveFocus(target: EthiopianDate) {
    // Moves stop at min/max; from a day outside them, any move goes to the nearest allowed day.
    const to = this.clamp(target);
    this.focusDate = to;
    this.view = { year: to.year, month: to.month };
    this.render();
    this.focusDay(to);
  }

  protected onKey(event: KeyboardEvent) {
    const button = (event.target as Element).closest<HTMLButtonElement>('button[data-date]');
    if (!button) return;
    const [year, month, day] = button.dataset.date!.split('-').map(Number) as [number, number, number];
    const from = { year, month, day };
    const column = (weekday(from) - this.weekStart + 7) % 7;
    const last = daysInMonth(year, month);
    const step = (months: number) => (event.shiftKey ? addYears(from, months) : addMonths(from, months));
    const moves: Record<string, () => EthiopianDate> = {
      ArrowRight: () => addDays(from, 1),
      ArrowLeft: () => addDays(from, -1),
      ArrowDown: () => addDays(from, 7),
      ArrowUp: () => addDays(from, -7),
      PageDown: () => step(1),
      PageUp: () => step(-1),
      // The ends of the week row, without leaving the month shown
      Home: () => ({ year, month, day: Math.max(1, day - column) }),
      End: () => ({ year, month, day: Math.min(last, day + 6 - column) }),
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    this.moveFocus(move());
  }

  formResetCallback() {
    this.value = '';
  }

  formDisabledCallback(disabled: boolean) {
    this.formDisabled = disabled;
    if (this.isConnected) this.render();
  }

  protected onClick(event: Event) {
    const target = (event.target as Element).closest('button');
    if (!target) return;
    if (target.dataset.date) {
      const [year, month, day] = target.dataset.date.split('-').map(Number) as [number, number, number];
      this.select({ year, month, day });
    } else if (target.dataset.step) {
      this.showMonth(Number(target.dataset.step));
      this.root.querySelector<HTMLButtonElement>(`[data-step="${target.dataset.step}"]`)?.focus();
    } else if (target.dataset.primary) {
      this.primary = target.dataset.primary as Primary;
      this.render();
      this.root.querySelector<HTMLButtonElement>(`[data-primary="${this.primary}"]`)?.focus();
    }
  }
}
