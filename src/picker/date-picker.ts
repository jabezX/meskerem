import { compare, toEthiopian, toGregorian, type EthiopianDate } from '../calendar';
import { format } from '../format';
import type { Locale, Numerals } from '../locale';
import { parse } from '../parse';
import { fromIso, isoOf, type MeskeremCalendar } from './calendar';
import { css } from './styles';

const fieldCss = /* css */ `
:host { display: inline-block; }
.field {
  box-sizing: border-box; display: flex; align-items: center; gap: 4px;
  width: var(--mk-field-width, 16rem); height: 44px; padding: 0 4px 0 14px;
  background: var(--mk-bg); color: var(--mk-text); border: 1px solid var(--mk-border); border-radius: 12px;
  box-shadow: 0 1px 2px rgb(0 0 0 / 0.04);
}
.field:focus-within { outline: 2px solid var(--mk-accent-text); outline-offset: 1px; }
.field.invalid { border-color: #c2412d; }
:host([theme="manuscript"]) .field { border-radius: 2px; border-color: var(--mk-accent); box-shadow: none; }
input {
  flex: 1; min-width: 0; border: 0; background: none; outline: none; padding: 0;
  font: inherit; font-size: 15px; color: inherit;
}
input::placeholder { color: var(--mk-faint); }
.open { width: 36px; height: 36px; border-radius: 9px; display: grid; place-items: center; color: var(--mk-muted); }
.open:hover { background: var(--mk-surface); color: var(--mk-text); }
.open svg { width: 18px; height: 18px; }
:host([disabled]) .field { opacity: 0.55; }
[popover] { margin: 0; padding: 0; border: 0; background: none; overflow: visible; position: fixed; inset: auto; }
`;

const sheet = typeof CSSStyleSheet === 'function' ? new CSSStyleSheet() : null;
sheet?.replaceSync(css + fieldCss);

const TEXT: Record<Locale, {
  label: string; open: string; placeholder: string; bad: string; missing: string;
  over: (d: string) => string; under: (d: string) => string;
}> = {
  am: {
    label: 'ቀን', open: 'ቀን ይምረጡ', placeholder: 'ቀን/ወር/ዓመት',
    bad: 'ይህ ትክክለኛ የኢትዮጵያ ቀን አይደለም። ለምሳሌ 4/4/2019 ብለው ይጻፉ።', missing: 'ቀን ይምረጡ።',
    over: (d) => `እስከ ${d} ያለ ቀን ይምረጡ።`, under: (d) => `ከ${d} ጀምሮ ያለ ቀን ይምረጡ።`,
  },
  en: {
    label: 'Date', open: 'Choose a date', placeholder: 'd/m/yyyy',
    bad: 'This is not a valid Ethiopian date. Try 4/4/2019.', missing: 'Choose a date.',
    over: (d) => `Choose ${d} or earlier.`, under: (d) => `Choose ${d} or later.`,
  },
};

const ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">' +
  '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>';

// Attributes passed straight through to the calendar in the popover.
const SHARED = ['min', 'max', 'locale', 'numerals', 'week-start', 'show-gregorian', 'holidays', 'theme'];

/** `<meskerem-date-picker>`: a text field that takes typed Ethiopian dates, with a calendar in a popover. */
export class MeskeremDatePicker extends HTMLElement {
  static formAssociated = true;
  static observedAttributes = ['value', 'required', 'disabled', 'placeholder', 'label', ...SHARED];

  private root: ShadowRoot;
  private internals: ElementInternals;
  private input: HTMLInputElement;
  private button: HTMLButtonElement;
  private panel: HTMLElement;
  private calendar: MeskeremCalendar;
  private field: HTMLElement;
  /** The field holds text that is not a date. */
  private badText = false;
  private formDisabled = false;

  constructor() {
    super();
    this.internals = this.attachInternals();
    this.root = this.attachShadow({ mode: 'open', delegatesFocus: true });
    if (sheet) this.root.adoptedStyleSheets = [sheet];
    this.root.innerHTML =
      (sheet ? '' : `<style>${css}${fieldCss}</style>`) +
      `<div class="field" part="field"><input part="input" type="text" autocomplete="off" spellcheck="false">` +
      `<button type="button" class="open" part="button" aria-haspopup="dialog" aria-expanded="false">${ICON}</button></div>` +
      `<div popover="auto" role="dialog" part="popover"><meskerem-calendar></meskerem-calendar></div>`;
    this.field = this.root.querySelector('.field')!;
    this.input = this.root.querySelector('input')!;
    this.button = this.root.querySelector('button')!;
    this.panel = this.root.querySelector('[popover]')!;
    this.calendar = this.root.querySelector('meskerem-calendar')!;

    // A click on the button first light-dismisses an open popover; remember it was open so the click closes it.
    let openAtPress = false;
    this.button.addEventListener('pointerdown', () => (openAtPress = this.panel.matches(':popover-open')));
    this.button.addEventListener('click', () => {
      const wasOpen = openAtPress || this.panel.matches(':popover-open');
      openAtPress = false;
      if (wasOpen) {
        if (this.panel.matches(':popover-open')) this.panel.hidePopover();
      } else this.toggle(true);
    });
    this.input.addEventListener('change', () => this.commit());
    this.input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this.commit();
      if (e.key === 'ArrowDown' && e.altKey) this.toggle(true);
    });
    this.calendar.addEventListener('change', (e) => {
      e.stopPropagation();
      this.badText = false;
      this.setValue(this.calendar.value);
      this.panel.hidePopover();
    });
    this.panel.addEventListener('toggle', (e) => this.onToggle((e as ToggleEvent).newState === 'open'));
  }

  connectedCallback() {
    this.sync();
  }

  attributeChangedCallback(name: string, old: string | null, value: string | null) {
    if (old === value) return;
    if (SHARED.includes(name)) {
      if (value === null) this.calendar.removeAttribute(name);
      else this.calendar.setAttribute(name, value);
    }
    this.sync();
  }

  // ── Properties ──

  get value(): string {
    const g = fromIso(this.getAttribute('value'));
    return g ? isoOf(g) : '';
  }
  set value(v: string) {
    this.badText = false;
    if (v) this.setAttribute('value', v);
    else this.removeAttribute('value');
  }
  get ethiopian(): EthiopianDate | null {
    const g = fromIso(this.getAttribute('value'));
    return g ? toEthiopian(g) : null;
  }
  get form() { return this.internals.form; }
  get validity() { return this.internals.validity; }
  get validationMessage() { return this.internals.validationMessage; }
  get willValidate() { return this.internals.willValidate; }
  checkValidity() { return this.internals.checkValidity(); }
  reportValidity() { return this.internals.reportValidity(); }

  private get locale(): Locale {
    return this.getAttribute('locale') === 'en' ? 'en' : 'am';
  }
  private get numerals(): Numerals {
    const n = this.getAttribute('numerals');
    if (n === 'geez' || n === 'latin') return n;
    return this.getAttribute('theme') === 'manuscript' ? 'geez' : 'latin';
  }
  private bound(name: 'min' | 'max'): EthiopianDate | null {
    const g = fromIso(this.getAttribute(name));
    return g ? toEthiopian(g) : null;
  }

  // ── Behaviour ──

  /** Reads what was typed. Blank clears the value; text that is not a date marks the field invalid. */
  private commit() {
    const text = this.input.value.trim();
    if (!text) {
      this.badText = false;
      this.setValue('');
      return;
    }
    const e = parse(text);
    if (!e) {
      this.badText = true;
      this.setValue('');
      return;
    }
    this.badText = false;
    this.setValue(isoOf(toGregorian(e)));
  }

  /** Changes the value as the user did, firing `change` when it differs. */
  private setValue(iso: string) {
    const before = this.value;
    if (iso) this.setAttribute('value', iso);
    else this.removeAttribute('value');
    this.sync();
    if (this.value !== before) this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  }

  private toggle(open?: boolean) {
    if (this.hasAttribute('disabled') || this.formDisabled) return;
    // Opening is synchronous, so the calendar can be placed and focused right away.
    if (this.panel.togglePopover(open)) {
      this.button.setAttribute('aria-expanded', 'true');
      this.place();
      this.calendar.focusActive();
    }
  }

  /** The popover closes itself on Escape and outside clicks; this runs for every way it closes. */
  private onToggle(open: boolean) {
    this.button.setAttribute('aria-expanded', String(open));
    if (!open) {
      const active = this.root.activeElement;
      // Back to the button only if focus was in the calendar or got lost, not when the person clicked elsewhere
      const lost = !document.activeElement || document.activeElement === document.body;
      if (active ? this.panel.contains(active) : lost) this.button.focus();
    }
  }

  /** Puts the popover under the field, or above it when there is no room below. */
  private place() {
    const field = this.field.getBoundingClientRect();
    const pop = this.panel.getBoundingClientRect();
    const below = field.bottom + 6;
    const top = below + pop.height > innerHeight && field.top - pop.height - 6 > 0 ? field.top - pop.height - 6 : below;
    const left = Math.max(8, Math.min(field.left, innerWidth - pop.width - 8));
    this.panel.style.top = `${top}px`;
    this.panel.style.left = `${left}px`;
  }

  /** Brings the field text, the calendar, the form value and validity in line with the value. */
  private sync() {
    const text = TEXT[this.locale];
    const e = this.ethiopian;
    if (!this.badText) this.input.value = e ? format(e, { locale: this.locale, numerals: this.numerals }) : '';
    this.input.placeholder = this.getAttribute('placeholder') ?? text.placeholder;
    this.input.setAttribute('aria-label', this.getAttribute('label') ?? text.label);
    this.button.setAttribute('aria-label', text.open);
    this.panel.setAttribute('aria-label', text.open);
    const disabled = this.hasAttribute('disabled') || this.formDisabled;
    this.input.disabled = disabled;
    this.button.disabled = disabled;
    if (this.value) this.calendar.setAttribute('value', this.value);
    else this.calendar.removeAttribute('value');

    this.internals.setFormValue(this.value || null);
    const min = this.bound('min');
    const max = this.bound('max');
    const show = (d: EthiopianDate) => format(d, { locale: this.locale, numerals: this.numerals });
    let flags: ValidityStateFlags = {};
    let message = '';
    if (this.badText) [flags, message] = [{ badInput: true }, text.bad];
    else if (!e && this.hasAttribute('required')) [flags, message] = [{ valueMissing: true }, text.missing];
    else if (e && max && compare(e, max) > 0) [flags, message] = [{ rangeOverflow: true }, text.over(show(max))];
    else if (e && min && compare(e, min) < 0) [flags, message] = [{ rangeUnderflow: true }, text.under(show(min))];
    this.internals.setValidity(flags, message, this.input);
    this.field.classList.toggle('invalid', !!message && (this.badText || !!e));
    this.input.setAttribute('aria-invalid', String(!!message && (this.badText || !!e)));
  }

  formResetCallback() {
    this.badText = false;
    this.removeAttribute('value');
  }

  formDisabledCallback(disabled: boolean) {
    this.formDisabled = disabled;
    this.sync();
  }
}
