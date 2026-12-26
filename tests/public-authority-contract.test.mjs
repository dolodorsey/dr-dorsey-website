import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const author = read('src/app/author/dr-dorsey/page.tsx');
const directory = read('src/app/dolodorsey/page.tsx');
const press = read('src/app/press/page.tsx');
const sitemap = read('src/app/sitemap.ts');

test('DoloDorsey resolves to the same canonical person, not a duplicate identity', () => {
  assert.match(author, /alternateName: \['Dr\. Dorsey', 'DoLo Dorsey', 'DoloDorsey', 'Bryan Dorsey', 'Bryan “Dolo” Dorsey'\]/);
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

test('Atlanta hospitality authority route is canonical, connected and source-backed', () => {
  const page = read('src/app/atlanta-hospitality/page.tsx');
  assert.ok(page.includes("canonical: '/atlanta-hospitality'"));
  assert.ok(page.includes('https://doctordorsey.com/author/dr-dorsey#person'));
  assert.ok(page.includes('https://whatnow.com/atlanta/restaurants/goodfellas-grand-re-opening-in-midtown-includes-new-home-park-pizzeria/'));
  assert.ok(page.includes('https://www.eventbrite.com/e/thirsty-thursdays-at-seven-midtown-for-bdays-sections-text-4042450365-tickets-2002588229302?aff=ebdssbdestsearch'));
  assert.ok(page.includes('https://www.biographies.net/biography/dr.-dolo-dorsey/b/5e95b350'));
  assert.match(page, /does not establish current ownership/);
  assert.match(page, /organizer-supplied attribution/);
  assert.match(page, /submitted by an affiliate/);
  for (const p of [author, press, directory]) assert.ok(p.includes('/atlanta-hospitality'));
  assert.equal(sitemap.split('${site}/atlanta-hospitality').length - 1, 1);
  assert.doesNotMatch(page, /'@type': 'Person'/);
  for (const href of ['/consult','/events','/forms/media','/forms/sponsor']) assert.ok(page.includes('href="'+href+'"'));
});
test('public biography is an identity reference, not described as independent coverage', () => {
  const layout = read('src/app/layout.tsx');
  for (const page of [author, directory, press, layout]) assert.ok(page.includes('https://www.biographies.net/biography/dr.-dolo-dorsey/b/5e95b350'));
  assert.match(press, /Affiliated contributor entry, not independent press/);
});
