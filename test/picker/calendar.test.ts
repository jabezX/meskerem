import { day, days, expectNoAxeViolations, freezeToday, mount, name, shadow, text } from './helpers';

beforeEach(freezeToday);
afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
});

test('shows this month in Amharic with the Gregorian dates underneath', () => {
  const el = mount('<meskerem-calendar></meskerem-calendar>');
  expect(text(el, 'header')).toContain('ታኅሣሥ 2019');
  expect(days(el)).toHaveLength(30);
  // Tahsas 1 is a Thursday: with weeks starting on Monday it is the fourth cell of the first row.
  const firstRow = shadow(el).querySelectorAll('[role="row"]')[1]!;
  expect([...firstRow.querySelectorAll('[role="gridcell"]')].findIndex((c) => c.querySelector('button'))).toBe(3);
  expect(day(el, '2019-4-4').textContent).toContain('13');
});

test('marks today and holidays', () => {
  const el = mount('<meskerem-calendar></meskerem-calendar>');
  expect(day(el, '2019-4-4').getAttribute('part')).toContain('today');
  expect(day(el, '2019-4-4').getAttribute('aria-current')).toBe('date');
  expect(day(el, '2019-4-29').getAttribute('part')).toContain('holiday');
  expect(name(day(el, '2019-4-29'))).toContain('ገና');
  expect(name(day(el, '2019-4-29'))).toContain('7 January 2027');
  expect(name(day(el, '2019-4-4'))).toContain('እሁድ፣ ታኅሣሥ 4 ቀን 2019 ዓ.ም.');
});

test('Pagume has 6 days in a leap year and 5 otherwise', () => {
  expect(days(mount('<meskerem-calendar value="2027-09-10"></meskerem-calendar>'))).toHaveLength(6); // Pagume 5, 2019
  expect(days(mount('<meskerem-calendar value="2026-09-10"></meskerem-calendar>'))).toHaveLength(5); // Pagume 5, 2018
});

test('numerals, language and the Gregorian line', () => {
  expect(day(mount('<meskerem-calendar numerals="geez"></meskerem-calendar>'), '2019-4-4').textContent).toContain('፬');
  expect(text(mount('<meskerem-calendar locale="en"></meskerem-calendar>'), 'header')).toContain('Tahsas 2019');
  const plain = day(mount('<meskerem-calendar show-gregorian="false"></meskerem-calendar>'), '2019-4-4');
  expect(plain.querySelector('.small')).toBeNull();
  expect(plain.querySelector('.big')!.textContent).toBe('4');
});

test('the ዓ.ም./G.C. switch puts the Gregorian calendar first', () => {
  const el = mount('<meskerem-calendar></meskerem-calendar>');
  shadow(el).querySelector<HTMLButtonElement>('button[data-primary="gregorian"]')!.click();
  expect(shadow(el).querySelector('[part~="day"] .big')!.textContent).toBe('10'); // Tahsas 1 = 10 December
  expect(day(el, '2019-4-4').querySelector('.big')!.textContent).toBe('13');
  expect(text(el, 'header').startsWith('December 2026')).toBe(true);
  expect(days(el)).toHaveLength(30); // still the Ethiopian month
});

test('footer shows the Ethiopian time and the next holiday', () => {
  expect(text(mount('<meskerem-calendar></meskerem-calendar>'), 'footer')).toContain('ከጠዋቱ 3:00');
  expect(text(mount('<meskerem-calendar></meskerem-calendar>'), 'footer')).toContain('ገና ከ25 ቀን በኋላ');
  expect(text(mount('<meskerem-calendar locale="en"></meskerem-calendar>'), 'footer')).toContain('Genna in 25 days');
});

test('the holidays attribute', () => {
  expect(shadow(mount('<meskerem-calendar holidays="off"></meskerem-calendar>')).querySelector('[part~="holiday"]')).toBeNull();
  // Hosanna 2019 (25 April 2027) is not a public holiday: only shown with holidays="all".
  expect(day(mount('<meskerem-calendar value="2027-04-25"></meskerem-calendar>'), '2019-8-17').getAttribute('part')).not.toContain('holiday');
  expect(day(mount('<meskerem-calendar value="2027-04-25" holidays="all"></meskerem-calendar>'), '2019-8-17').getAttribute('part')).toContain('holiday');
});

test('manuscript theme: Ge\'ez numerals and red Sundays', () => {
  const el = mount('<meskerem-calendar theme="manuscript"></meskerem-calendar>');
  expect(day(el, '2019-4-11').textContent).toContain('፲፩');
  expect(getComputedStyle(day(el, '2019-4-11')).color).toBe('rgb(139, 42, 26)'); // Sunday, Tahsas 11
  expect(getComputedStyle(day(el, '2019-4-12')).color).not.toBe('rgb(139, 42, 26)');
});

test.each(['light', 'dark', 'manuscript'])('no accessibility violations: %s', async (theme) => {
  await expectNoAxeViolations(mount(`<meskerem-calendar theme="${theme}"></meskerem-calendar>`));
});
