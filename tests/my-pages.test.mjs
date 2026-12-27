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
