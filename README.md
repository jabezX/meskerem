# Meskerem · መስከረም

**The Ethiopian calendar, done properly.** Dates that read right in Amharic and English, Ge'ez numerals, the Ethiopian
clock, holidays worked out with Bahire Hasab, and a date picker that anyone can use, by mouse, keyboard or screen
reader, in any framework.

<p>
  <img src="https://raw.githubusercontent.com/jabezX/meskerem/main/docs/images/picker-dark.png" alt="The Meskerem calendar in its dark theme, showing Tahsas 2019 with today highlighted and Genna marked" width="360">
  <img src="https://raw.githubusercontent.com/jabezX/meskerem/main/docs/images/picker-manuscript.png" alt="The same month in the Manuscript theme, with Ge'ez numerals and red Sundays" width="320">
</p>

- **Correct**: conversion checked against the platform's own Ethiopian calendar for every day from 1900 to 2100.
- **Small**: no dependencies; the core is under 5 kB gzipped, the picker under 15 kB.
- **Accessible**: the picker follows the WAI-ARIA date picker pattern and passes axe in every theme.

Docs, a converter and a live playground: **https://jabezx.github.io/meskerem/**

## Install

```sh
npm install meskerem
```

## Dates

```js
import { toEthiopian, toGregorian, format, toGeez, formatTime, holidays, nextHoliday } from 'meskerem';

const today = toEthiopian(new Date(2026, 11, 13)); // { year: 2019, month: 4, day: 4 }
format(today, { style: 'full' });                    // "እሁድ፣ ታኅሣሥ 4 ቀን 2019 ዓ.ም."
format(today, { locale: 'en', style: 'long' });      // "Tahsas 4, 2019 E.C."
format(today, { numerals: 'geez' });                 // "ታኅሣሥ ፬, ፳፻፲፱"
toGregorian({ year: 2019, month: 13, day: 6 });      // { year: 2027, month: 9, day: 11 }  (Pagume 6, a leap year)

formatTime({ hours: 9, minutes: 0 });                // "ከጠዋቱ 3:00"
formatTime({ hours: 9, minutes: 0 }, { locale: 'en' }); // "3:00 in the morning"

nextHoliday(today, { public: true }).name.en;        // "Genna (Christmas)"
holidays(2019, { fasts: true });                     // feasts, fasts and public holidays of 2019 E.C.
```

Muslim holidays are marked `estimated: true`: they follow the moon sighting and can move by a day.

## The picker

```html
<script type="module">import 'meskerem/picker';</script>

<form>
  <meskerem-date-picker name="appointment" label="Appointment" required></meskerem-date-picker>
  <meskerem-calendar theme="manuscript"></meskerem-calendar>
</form>
```

Both elements submit the Gregorian ISO date (`2026-12-13`) under their `name`, so your server needs no Ethiopian
logic. `el.value` is the ISO date, `el.ethiopian` the Ethiopian one, and `change` fires when it changes. The date
field accepts typed dates such as `4/4/2019`, `፬/፬/፳፻፲፱` or `Tahsas 4, 2019`.

| Attribute | Values |
|---|---|
| `value`, `min`, `max` | ISO Gregorian dates |
| `locale` | `am` (default), `en` |
| `numerals` | `latin` (default), `geez` |
| `theme` | `auto` (default), `light`, `dark`, `manuscript` |
| `week-start` | `monday` (default), `sunday` |
| `holidays` | `public` (default), `all`, `off` |
| `show-gregorian` | on by default; `"false"` hides the Gregorian dates |
| `disabled`, `required`, `name`, `label`, `placeholder` | as on native inputs |

Restyle with CSS custom properties (`--mk-accent`, `--mk-bg`, `--mk-text`, `--mk-radius`, `--mk-font`, …) or
`::part(day)`, `::part(today)`, `::part(holiday)`, `::part(selected)`, `::part(header)`, `::part(footer)`.

### In React 19

```jsx
import 'meskerem/picker';

export function Booking() {
  return <meskerem-date-picker name="date" locale="en" onchange={(e) => console.log(e.target.value)} />;
}
```

Custom elements work directly in React 19, Vue, Svelte and plain HTML; no wrappers needed.

## Development

```sh
npm install
npx playwright install chromium
npm test        # node tests and the picker in a real browser
npm run build && npm run size
npx vite        # then open /demo/
```

## Licence

MIT © Yabets
