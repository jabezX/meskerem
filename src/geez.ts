const ONES = ['', '፩', '፪', '፫', '፬', '፭', '፮', '፯', '፰', '፱'];
const TENS = ['', '፲', '፳', '፴', '፵', '፶', '፷', '፸', '፹', '፺'];
const HUNDRED = '፻';
const TEN_THOUSAND = '፼';
const VALUES = new Map<string, number>([...ONES.map((c, i) => [c, i] as const), ...TENS.map((c, i) => [c, i * 10] as const)].filter(([c]) => c));

/** Writes 1–99,999,999 in Ge'ez numerals: 2019 → ፳፻፲፱. */
export function toGeez(n: number): string {
  if (!Number.isInteger(n) || n < 1 || n > 99_999_999) throw new RangeError(`Ge'ez numerals cover 1–99,999,999, not ${n}`);
  const groups: number[] = []; // base-100 groups, lowest first
  for (let rest = n; rest > 0; rest = Math.floor(rest / 100)) groups.push(rest % 100);
  let out = '';
  for (let i = groups.length - 1; i >= 0; i--) {
    const g = groups[i]!;
    const mark = i === 0 ? '' : i % 2 === 1 ? HUNDRED : TEN_THOUSAND;
    if (g === 0) {
      if (mark === TEN_THOUSAND) out += mark; // ፼ still marks its place: 1,000,000 → ፻፼
      continue;
    }
    // A coefficient of exactly 1 is left out before ፻ and ፼: 100 → ፻, 10000 → ፼.
    out += (g === 1 && mark ? '' : TENS[Math.floor(g / 10)]! + ONES[g % 10]!) + mark;
  }
  return out;
}

/** Reads Ge'ez numerals written the way `toGeez` writes them; anything else is null. */
export function fromGeez(s: string): number | null {
  if (!s) return null;
  let total = 0;
  let block = 0;
  let current = 0;
  for (const ch of s) {
    if (ch === HUNDRED) {
      block += (current || 1) * 100;
      current = 0;
    } else if (ch === TEN_THOUSAND) {
      total += (block + current || 1) * 10_000;
      block = current = 0;
    } else {
      const v = VALUES.get(ch);
      if (v === undefined) return null;
      current += v;
    }
  }
  const n = total + block + current;
  return n >= 1 && n <= 99_999_999 && toGeez(n) === s ? n : null;
}
