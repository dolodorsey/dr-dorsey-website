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


test('Homepage and author metadata use a single stable Person identity', () => {
  const layout = read('src/app/layout.tsx');
  const id = 'https://doctordorsey.com/author/dr-dorsey#person';
  for (const page of [layout, author, directory]) assert.ok(page.includes(id));
  for (const page of [layout, author]) {
    assert.ok(page.includes("mainEntityOfPage: 'https://doctordorsey.com/author/dr-dorsey'"));
    assert.ok(page.includes('https://www.linkedin.com/in/dolodorsey'));
    assert.ok(page.includes('https://www.instagram.com/dolodorsey'));
  }
});
test('Homepage promotes only the four founder-selected priorities, retains portfolio access', () => {
  const home = read('src/app/page.tsx');
  const list = home.split('const currentMoves = [')[1].split('] as const;')[0];
  for (const label of ['Consultations','Sole Exchange','American Track & Field','S.O.S.']) assert.ok(list.includes("'" + label + "'"),label);
  assert.equal(list.split('\n').filter(line=>line.trimStart().startsWith("['")).length,4);
  assert.ok(list.includes('https://superherosonstandby.com'));
  assert.ok(list.includes('https://americantnf.com'));
  assert.ok(home.includes('href="/companies"'));
  assert.ok(home.includes('href="/directory"'));
  assert.ok(home.includes('href="/consult"'));
});
