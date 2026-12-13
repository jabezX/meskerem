import { MeskeremCalendar } from './calendar';
import { MeskeremDatePicker } from './date-picker';

export { MeskeremCalendar, MeskeremDatePicker };

if (!customElements.get('meskerem-calendar')) customElements.define('meskerem-calendar', MeskeremCalendar);
if (!customElements.get('meskerem-date-picker')) customElements.define('meskerem-date-picker', MeskeremDatePicker);

declare global {
  interface HTMLElementTagNameMap {
    'meskerem-calendar': MeskeremCalendar;
    'meskerem-date-picker': MeskeremDatePicker;
  }
}
