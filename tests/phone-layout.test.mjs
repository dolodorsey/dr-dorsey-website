import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const read = f => readFileSync(new URL('../public/' + f, import.meta.url), 'utf8')
const phone = read('my/phone.js')
test('opening a screen adds a step, so the phone\'s Back returns to the last screen', () => {
  assert.match(phone, /history\.pushState\(/); assert.match(phone, /addEventListener\("popstate"/); assert.match(phone, /scrollRestoration = "manual"/)
})
test('team pages and the live page all move through the shared Back handler', () => {
  for (const f of ['my/index.html', 'my/hq.js', 'team-dashboard/index.html']) {
    const s = read(f); assert.match(s, /KP\.nav\(\{/, f); assert.match(s, /NAV\.go\(/, f); assert.match(s, /NAV\.back\(\)/, f)
    assert.doesNotMatch(s, /history\.replaceState\(null/, f + ' wipes the step it is on')
  }
  for (const f of ['my/index.html', 'team-dashboard/index.html']) assert.ok(read(f).includes('<script src="/my/phone.js?v='), f)
})
test('the phone layer holds no data and no links', () => { assert.doesNotMatch(phone, /https?:\/\/|\/my\/[a-z]+-[a-z0-9]{12}|fetch\(/) })
