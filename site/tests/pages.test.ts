// Checks the built site: every page exists, has a title, loads the Ethiopic fonts, and the API page covers every export.
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const PAGES = ['', 'today/', 'convert/', 'holidays/', 'playground/', 'api/'];

test.each(PAGES)('page /%s', (page) => {
  const html = read(`dist/${page}index.html`);
  expect(html).toMatch(/<title>[^<]+<\/title>/);
  expect(html).toContain('Noto+Sans+Ethiopic');
  expect(html).toContain('Noto+Serif+Ethiopic');
});

test('the API page names every export', () => {
  const dts = read('../dist/index.d.ts');
  const names = [...dts.matchAll(/^export (?:type )?\{([^}]+)\}/gm)]
    .flatMap(([, list]) => list!.split(','))
    .map((part) => part.trim().split(/\s+as\s+/).pop()!);
  expect(names.length).toBeGreaterThan(30);
  const api = read('dist/api/index.html');
  expect(names.filter((n) => !api.includes(n))).toEqual([]);
});
