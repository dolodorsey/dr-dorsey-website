// A font that is named but never loaded falls back to Times, Arial or Courier
// with no error. Pages must name a role from src/app/type.css instead.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  const path = join(dir, entry.name);
  return entry.isDirectory() ? walk(path) : [path];
});
// Internal tools and server-rendered images load their own faces. PublicSite is set in
// Inter and Manrope, which the root layout loads.
const EXEMPT = /ops-os|api\/|forms\/hiring|app\/type\.css|brand-tokens|components\/PublicSite/;
const RAW = /(font-family|fontFamily|font)\s*[:=]\s*[^;}\n]*(Cormorant|DM Sans|DM Mono|Georgia|Manrope|Inter\b|Arial|Times|Courier)/;

test('public pages use type roles, not raw font names', () => {
  const offenders = walk('src').filter((f) => /\.(css|tsx|jsx)$/.test(f) && !EXEMPT.test(f)).filter((f) => RAW.test(readFileSync(f, 'utf8')));
  assert.deepEqual(offenders, []);
});

test('every font file the type system names exists', () => {
  const css = readFileSync('src/app/type.css', 'utf8');
  const files = [...css.matchAll(/url\(\.\.\/fonts\/([^)]+)\)/g)].map((m) => m[1]);
  assert.ok(files.length >= 6);
  for (const file of files) assert.ok(existsSync(join('src/fonts', file)), file);
});
