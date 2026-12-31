import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8')
const chat = read('public/my/chat.js'), page = read('public/my/index.html'), old = read('public/team-dashboard/index.html')

test('chat is on every team page and his live page', () => {
  assert.match(page, /\/my\/chat\.js\?v=\d+/); assert.match(old, /\/my\/chat\.js\?v=\d+/)
  assert.match(page, /\["chat", "Chat", "chat"/); assert.match(old, /\["chat", "Chat", "--c-chat"\]/); assert.match(read('public/my/hq.js'), /window\.KChat\(/)
})
test('the chat code holds no names, links or keys', () => {
  assert.doesNotMatch(chat, /service_role|apikey|\/my\/[a-z-]+-[a-z0-9]{12,}|dm:[0-9a-f]{32}/)
})
test('what people type is always escaped before it is shown', () => {
  assert.match(chat, /const text = s => esc\(s\)/); assert.match(chat, /text\(m\.text\)/); assert.match(chat, /esc\(line\(r\)\)/)
  assert.match(chat, /rel="noreferrer noopener"/)
})
test('nobody can open or send chats from the view-only frame', () => {
  const start = page.slice(page.indexOf('const start = () => {')), look = start.indexOf('if (LOOK) return fromHash();')
  assert.ok(look > 0 && look < start.indexOf('window.KChat({'), 'chat is only made after the view-only check')
})
test('the server only tells chat whose link it is', () => {
  const core = read('src/lib/team-sign/core.js')
  assert.match(core, /action === 'who'\) return \{ status: 200, body: \{ id, owner: own \} \}/)
  assert.ok(core.indexOf("return bad('This link does not work.', 403)") < core.indexOf("action === 'who'"), 'only after the link is checked')
})
