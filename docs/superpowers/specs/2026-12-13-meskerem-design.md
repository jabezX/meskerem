# Meskerem: an Ethiopian calendar toolkit (design)

Status: draft for Yabets' approval · 2026-12-13

## Intent

An open-source Ethiopian calendar toolkit for Yabets' portfolio, where "very well designed" is the point. A recruiter
or developer should land on the docs site, use the picker, and think it's the best-looking and most usable Ethiopian
calendar on the web.

Kenat (ቀናት) already covers conversion, holidays, Bahire Hasab and Ge'ez numerals in four languages, so this project
does not compete on breadth. It wins on three things nothing else gets right:

1. **A date picker that works everywhere**: a framework-free web component, fully keyboard and screen-reader
   accessible, showing Ethiopian and Gregorian dates side by side.
2. **Dates and times that read right**: proper Amharic and English output (the built-in browser formatter prints
   "Meskerem 1, 2019 ERA1"), Ge'ez numerals, and Ethiopian time of day ("ከጠዋቱ 3:00" for 9 a.m.).
3. **A docs site that is itself the showcase**: live picker, "today in Ethiopia", converter, holiday tables.

## Approaches considered

- **A. Full library from scratch, head to head with Kenat.** Most work; mostly duplicates what exists.
- **B. Design first (chosen by Yabets).** A small, dependency-free core for dates, formatting, time of day and
  holidays; most of the effort goes into the picker and the docs site.
- **C. Picker only, on top of Kenat.** Least work, but the engine is someone else's.

One refinement of B, my call: B was described as taking the conversion from the browser's built-in Ethiopian
calendar. The core does the conversion itself instead (about 20 lines of day-count arithmetic) and the **tests** check
it against the built-in calendar for every day from 1900 to 2100. Reason: the built-in calendar can only format, not
convert back from Ethiopian to Gregorian, and some runtimes (small-ICU Node builds, some webviews) ship without it.
Same correctness guarantee, works everywhere.

## Name and home

- Name: **Meskerem** (መስከረም, the first month). npm package `meskerem` (free on npm as of 2026-12-13). My call;
  easy to change before the first publish.
- Public GitHub repo `jabezX/meskerem`, MIT licence. Docs on GitHub Pages.
- Optional, Student Developer Pack: a free `.me` (Namecheap) or `.tech` domain for the docs. Yabets claims it; the
  site works on `jabezx.github.io/meskerem` until then.

## Goals

### 1. Core (`meskerem`)

TypeScript, ESM, zero runtime dependencies, tree-shakable, Node 20+ and modern browsers.

**Dates.** A date is a plain object `{ year, month, day }` (`month` 1–13, Pagume = 13). No time zones in the core:
functions take calendar dates. A JS `Date` input uses its local date fields (documented).

- `toEthiopian(date: Date | GregorianDate): EthiopianDate`
- `toGregorian(date: EthiopianDate): GregorianDate`
- `isLeapYear(year)` (Ethiopian year where `year % 4 === 3`), `daysInMonth(year, month)` (30; Pagume 5 or 6),
  `isValid(date)`
- `weekday(date)` (0 = Sunday … 6, same as JS), `addDays`, `addMonths` (clamps day 30 → Pagume's last day),
  `addYears` (clamps Pagume 6 → 5), `diffDays(a, b)`, `compare(a, b)`
- `today({ timeZone? })` → today's Ethiopian date, in local time unless a time zone is given (read through
  `Intl.DateTimeFormat`'s `timeZone`, no dependency). The docs' "Today in Ethiopia" page passes
  `Africa/Addis_Ababa`; the picker uses local time.
- `parse(text, { locale? })` → `EthiopianDate | null`: accepts `d/m/yyyy` (or `-`/`.` separators) in Latin or Ge'ez
  numerals, and day + month name + year in Amharic or English ("4 ታኅሣሥ 2019", "Tahsas 4, 2019"). Ethiopian dates only.

**Formatting.** `format(date, options)` with `locale: 'am' | 'en'` (default `am`), `numerals: 'latin' | 'geez'`
(default `latin`), and named styles `full | long | medium | short` plus a small token pattern
(`d dd MMM MMMM yyyy EEE EEEE` and era `G`). Era prints `ዓ.ም.` / `E.C.`, never "ERA1".
Month names: Amharic (መስከረም … ጳጉሜ) and English transliteration (Meskerem, Tikimt, Hidar, Tahsas, Tir, Yekatit,
Megabit, Miyazya, Ginbot, Sene, Hamle, Nehase, Pagume). Weekday names in both.

**Ge'ez numerals.** `toGeez(n)` and `fromGeez(s)` for 1 through 99,999,999 (፻ hundreds, ፼ ten-thousands, with the
standard rule that a leading ፩ is dropped before ፻ and ፼). Round-trip for every integer 1–10,000 in tests.

**Ethiopian time of day.** `toEthiopianTime(hours, minutes)` → `{ hour: 1–12, minute, period }`. The Ethiopian clock is
the Western clock shifted 6 hours (7:00 → 1:00). Periods and labels, my call, from common usage:
- 06:00–11:59 morning, ከጠዋቱ
- 12:00–17:59 afternoon, ከሰዓት በኋላ
- 18:00–23:59 evening, ከምሽቱ
- 00:00–05:59 night, ከሌሊቱ

`formatTime(date | {hours, minutes}, { locale })` → "ከጠዋቱ 3:00" / "3:00 in the morning". Plus `fromEthiopianTime`.

**Holidays and fasts.** `holidays(year, filter?)` → sorted list of
`{ key, name: { am, en }, date: EthiopianDate, gregorian: GregorianDate, tradition, public, estimated }` where
`tradition` is `'national' | 'orthodox' | 'muslim'`, `public` is true for official days off (Genna, Timket, Fasika,
Siklet, Meskel, both Eids and Mawlid included), and fasts are separate entries with `type: 'fast'` and an end date
(holidays have `type: 'holiday'`). Filters: `{ public?, traditions?, fasts? }`. My call. Plus `holidaysIn(year, month)` and
`nextHoliday(from)`.

- Fixed public: Enkutatash (Meskerem 1), Meskel (Meskerem 17), Genna (Tahsas 29; Tahsas 28 when `year % 4 === 0`,
  so it stays on 7 January), Timket (Tir 11 every year, so 19 January, or 20 January when `year % 4 === 0`), Adwa Victory (Yekatit 23),
  International Labour Day (Miyazya 23, i.e. 1 May), Patriots' Victory (Miyazya 27), Derg Downfall (Ginbot 20).
- Moving Orthodox feasts and fasts from Bahire Hasab (computed from the epact, not looked up): Fasika (Easter),
  Siklet (Good Friday), Hosanna, Debre Zeit, Erget (Ascension), Paraclete (Pentecost), Abiy Tsom (Great Lent),
  Tsome Nebiyat, Tsome Hawaryat, Nineveh, Filseta (Nehase 1–15, fixed).
- Muslim holidays: Eid al-Fitr, Eid al-Adha, Mawlid, from the tabular Islamic calendar, always `estimated: true`
  with a note that the actual day follows the moon sighting.

### 2. Picker (`meskerem/picker`)

Same package, second entry point, so the core stays small for people who only want dates. Vanilla custom
elements, Shadow DOM, no dependencies.

- `<meskerem-calendar>`: an inline month grid.
- `<meskerem-date-picker>`: a text field plus a button that opens the calendar in a native `popover`. Typing is
  allowed: the field takes what `parse()` accepts and shows the chosen date in the `medium` format. Text that does not
  parse sets the element invalid (`badInput`) with a message; blank is valid unless `required`.
- Both are form-associated (`ElementInternals`): inside a `<form>` they submit the Gregorian ISO date (`2026-12-13`)
  under their `name`, so a backend needs no Ethiopian logic. `.value` is ISO Gregorian; `.ethiopian` is the
  `EthiopianDate`. A `change` event fires on selection.
- Attributes: `value`, `min`, `max`, `locale` (am|en), `numerals` (latin|geez), `week-start` (monday default |
  sunday), `show-gregorian` (default on), `holidays` (off | public | all; default public), `theme`
  (auto | light | dark | manuscript), `disabled`, `required`, `name`.
- Mockups of both looks: `docs/design/picker-directions.html` (open in a browser; A was not chosen).
- **Default look: "Modern Ethiopic"** (direction C from the mockups): Amharic-first header, ዓ.ም./G.C. switch to flip
  which calendar is primary (it swaps which number is large in each cell and which month names lead the header; the
  grid, `min`/`max` and keyboard navigation always follow Ethiopian months; my call), Gregorian day small under each Ethiopian day, today filled in the accent colour,
  holidays underlined in the accent with their name on hover/focus, footer with today's Ethiopian time of day and
  "Genna in 25 days". Light and dark versions; `auto` follows `prefers-color-scheme`.
- **"Manuscript" theme** (direction B) ships as a built-in theme: Ge'ez numerals, red rubrics for Sundays and feasts,
  parchment and double rule. It is the docs site's showpiece.
- Restyling: CSS custom properties (`--mk-accent`, `--mk-bg`, `--mk-radius`, `--mk-font` …) and `::part()` for
  header, grid, day, today, selected, holiday, footer.
- Accessibility follows the WAI-ARIA APG date picker dialog pattern: arrow keys move by day/week, PageUp/PageDown by
  month, Shift+PageUp/PageDown by year, Home/End to week start/end, Enter/Space to select, Escape closes the popover
  and returns focus to the button. Each day's accessible name is the full date in both calendars
  ("እሁድ ታኅሣሥ 4 2019, 13 December 2026, Genna" style). Roving tabindex, visible focus ring, 44px touch targets on
  narrow screens, respects `prefers-reduced-motion`.
- Fonts: nothing bundled. The picker uses `--mk-font`, defaulting to a stack of common Ethiopic system fonts
  (Nyala, Ebrima, Kefa, Noto Sans Ethiopic) with system-ui. The Manuscript theme prefers Noto Serif Ethiopic or
  Abyssinica SIL when the page provides them and falls back to the same stack. The docs site loads Noto Sans and Noto
  Serif Ethiopic itself.
- Works in React 19, Vue, Svelte and plain HTML without wrappers; the docs show each.

### 3. Docs site

Astro, static, deployed to GitHub Pages by GitHub Actions. English text; every example shows Amharic output.

- **Home**: what it is in one line, the live picker in its default look, install command, the three selling points.
- **Today in Ethiopia**: today's date (Amharic, English, Ge'ez numerals), the time of day ticking live, the next
  holiday with a countdown, this month's holidays.
- **Converter**: Ethiopian ↔ Gregorian, both directions, shareable URL.
- **Holidays**: a table for any year, with fasts and the "estimated" note on Muslim holidays.
- **Playground**: toggle every picker attribute and theme, copy the resulting HTML.
- **API reference**: every core function with a runnable example.
- The site uses the picker's own design language (it should look like one product).

### Release

GitHub Actions: tests and type check on every push; publishing to npm from a tagged release with provenance; docs
deploy to Pages. First release `0.1.0`.

## Non-goals (v1)

- Ports to other languages (Python, Dart, PHP): Kenat has them.
- React/Vue wrapper packages: the custom elements work directly.
- Date-range selection and time pickers.
- Afaan Oromo, Tigrinya and other languages. Locale text lives in one table per language so adding one later is a
  data change.

## Anti-goals (a failure even if it works)

- Any date that disagrees with the platform's built-in Ethiopian calendar.
- Output like "ERA1", mixed scripts, or English month names in an Amharic string.
- A picker a keyboard or screen-reader user cannot operate.
- Looking like a generic Bootstrap calendar with Amharic labels pasted on.
- Size creep: core under 5 kB and picker under 15 kB, minified and gzipped (my call; checked in CI).

## Constraints

- Zero runtime dependencies in the package.
- Browser support: anything with custom elements, `ElementInternals` and `popover` (Baseline 2024).
- Commits are real, small, clearly named, and carry real dates. Nothing is committed or pushed without asking
  Yabets first.
- Holiday rules are checked against known published dates: Fasika fell on 5 May 2024, 20 April 2025 and 12 April
  2026, and falls on 2 May 2027 and 16 April 2028; Genna on 7 January every year (Tahsas 28 in 2016 and 2020 E.C.); Timket on 20 January 2024 and 19 January 2025
and 2026 (always Tir 11).

## Testing

- Vitest. Conversion: every day from 1900-01-01 to 2100-12-31 against `Intl.DateTimeFormat` with
  `calendar: 'ethiopic'`, plus round trips. Ge'ez numerals: a table of tricky values and a 1–10,000 round trip.
  Holidays: the published dates above and more for at least five years.
- Picker: Vitest browser mode (Playwright, Chromium) for keyboard navigation, form submission and `min`/`max`, plus
  an axe accessibility check on each theme.

## Left to the builder

Internal module layout, the Bahire Hasab implementation details, Astro theme and component structure, exact
spacing and type scale within the chosen look, the CI workflow files.
