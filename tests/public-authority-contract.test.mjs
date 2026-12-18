import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const author = read('src/app/author/dr-dorsey/page.tsx');
const directory = read('src/app/dolodorsey/page.tsx');
const press = read('src/app/press/page.tsx');
const sitemap = read('src/app/sitemap.ts');

test('DoloDorsey resolves to the same canonical person, not a duplicate identity', () => {
  assert.match(author, /alternateName: \['Dr\. Dorsey', 'DoLo Dorsey', 'DoloDorsey'\]/);
  assert.match(directory, /mainEntity: \{ '@id': 'https:\/\/doctordorsey\.com\/author\/dr-dorsey#person' \}/);
  assert.doesNotMatch(directory, /'@type': 'Person'/);
});

test('canonical routes and links are distinct and discoverable', () => {
  assert.ok(author.includes('canonical: \'/author/dr-dorsey\''));
  assert.ok(directory.includes('canonical: \'/dolodorsey\''));
  assert.ok(author.includes('href="/dolodorsey"'));
  assert.ok(directory.includes('href="/author/dr-dorsey"'));
  assert.ok(sitemap.includes('${site}/dolodorsey'));
  assert.equal(sitemap.split('${site}/dolodorsey').length - 1, 1);
});

test('dated independent evidence is presented as historical, not current ownership', () => {
  const source = 'https://whatnow.com/atlanta/restaurants/goodfellas-grand-re-opening-in-midtown-includes-new-home-park-pizzeria/';
  assert.ok(author.includes(source));
  assert.ok(press.includes(source));
  assert.match(press, /2020-10-22/);
  assert.match(author, /not a statement about present-day ownership/);
});

