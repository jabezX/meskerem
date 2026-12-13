import { MeskeremCalendar } from './calendar';

export { MeskeremCalendar };

if (!customElements.get('meskerem-calendar')) customElements.define('meskerem-calendar', MeskeremCalendar);

declare global {
  interface HTMLElementTagNameMap {
    'meskerem-calendar': MeskeremCalendar;
  }
}
