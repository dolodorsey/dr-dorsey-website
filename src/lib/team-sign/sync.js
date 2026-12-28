/* Two-way sync with Dr. Dorsey's own databases. Each database holds a long random token; this repository only holds the
   fingerprint of it (sync.json). A database sends counts for his live page and gets back what changed on the pages.
   Agreements, signatures, addresses, birthdays and sizes are never sent: only who signed, which one and when. */
import { createHash } from 'node:crypto'
import KEYS from './sync.json'
import * as store from './store.js'

const LIMIT = 1500000
export async function sync(token, body) {
  const print = /^[0-9a-f]{64}$/.test(token || '') ? createHash('sha256').update(token).digest('hex') : ''
  const who = print && Object.keys(KEYS).find(k => KEYS[k] === print)
  if (!who) return { status: 403, body: { error: 'Not allowed.' } }
  if (body?.stats && typeof body.stats === 'object' && !Array.isArray(body.stats)) {
    if (JSON.stringify(body.stats).length > 300000) return { status: 413, body: { error: 'Too much.' } }
    await store.write(`db/${who}.json`, { at: new Date().toISOString(), stats: body.stats }, true)
  }
  if (who !== 'boh') return { status: 200, body: { ok: true } }
  const since = /^\d{4}-\d{2}-\d{2}T/.test(body?.since || '') && !Number.isNaN(Date.parse(body.since)) ? new Date(body.since).toISOString() : '2000-01-01T00:00:00.000Z'
  const all = await store.list(), files = []; let size = 0, next = since, more = false
  for (const f of all.filter(f => f.at > since && f.name !== 'plan/index.json' && /^(state\/[0-9a-f]{32}|plan\/[0-9a-z]+|live)\.json$/.test(f.name)).sort((a, b) => a.at < b.at ? -1 : a.at > b.at ? 1 : 0)) {
    if (size > LIMIT && f.at !== next) { more = true; break }
    const data = await store.read(f.name); next = f.at
    if (data) { files.push({ name: f.name, at: f.at, data }); size += JSON.stringify(data).length }
  }
  const signed = all.map(f => [f, /^signed\/([0-9a-f]{32})\/(nda|full)\.json$/.exec(f.name)]).filter(x => x[1]).map(([f, m]) => ({ id: m[1], kind: m[2], at: f.at }))
  return { status: 200, body: { ok: true, files, signed, next, more } }
}
