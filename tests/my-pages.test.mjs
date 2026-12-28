import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'

const page = readFileSync(new URL('../public/my/index.html', import.meta.url), 'utf8')
const dir = new URL('../public/my/d/', import.meta.url)

test('the shared page holds nobody\'s data and no way to another page', () => {
  assert.doesNotMatch(page, /Dorsey Command|claude\.ai|"entities":|"seats":|data-who=/)
  assert.match(page, /noindex, nofollow/)
})
test('every person\'s file is encrypted', () => {
  const files = readdirSync(dir)
  assert.ok(files.length > 0)
  for (const f of files) {
    assert.match(f, /^[0-9a-f]{32}\.json$/)
    const j = JSON.parse(readFileSync(new URL(f, dir), 'utf8'))
    assert.deepEqual(Object.keys(j), ['iv', 'data'])
    assert.doesNotMatch(Buffer.from(j.data, 'base64').toString('latin1'), /entities|S\.O\.S\.|Level/)
  }
})
test('the sign-up files hold no names, details or links', () => {
  const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8')
  const access = JSON.parse(read('src/lib/team-sign/access.json'))
  for (const [id, p] of Object.entries(access.people)) { assert.match(id, /^[0-9a-f]{32}$/); assert.match(p.print, /^[0-9a-f]{64}$/); assert.ok(Object.keys(p).every(k => ['print', 'start', 'e'].includes(k))); for (const e of p.e || []) assert.match(e, /^[0-9a-f]{16}$/) }
  assert.equal(Object.keys(access.owners).length, 1)
  for (const f of ['public/my/sign.js', 'public/my/signups.js', 'scripts/team-pages/build.mjs']) assert.doesNotMatch(read(f), /\/my\/[a-z-]+-[a-z0-9]{12,}|Dorsey Command[^ (]/)
})
test('the Non-Disclosure version leaves out only the compete line', () => {
  const a = JSON.parse(readFileSync(new URL('../src/lib/team-sign/agreements.json', import.meta.url), 'utf8'))
  const only = a.sections.flatMap(s => s.p).filter(x => typeof x !== 'string')
  assert.equal(only.length, 1); assert.equal(only[0].only, 'full'); assert.match(only[0].t, /^# Compete/)
})

test('the database sync only holds fingerprints and never asks for signed papers', () => {
  const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8')
  for (const v of Object.values(JSON.parse(read('src/lib/team-sign/sync.json')))) assert.match(v, /^([0-9a-f]{64})?$/)
  const pick = /\^\(state\\\/\[0-9a-f\]\{32\}\|plan\\\/\[0-9a-z\]\+\|live\)/
  assert.match(read('src/lib/team-sign/sync.js'), pick); assert.doesNotMatch(read('src/lib/team-sign/sync.js'), /read\((['`"])(signed|profile|counter)/)
})
