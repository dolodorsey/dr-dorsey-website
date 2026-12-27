/* What Dr. Dorsey decides on his live page (live.json) and what each teammate types (state/<page>.json). */
import * as store from './store.js'

const text = (v, n = 200) => String(v ?? '').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, ' ').trim().slice(0, n)
const link = v => { const s = text(v, 600); return /^https:\/\/[^\s"'<>]+$/.test(s) ? s : '' }
const word = v => /^[\w:.@&-]{1,120}$/.test(String(v || '')) ? String(v) : ''
const put = (o, a, b, v) => { o[a] = { ...(o[a] || {}) }; if (v === null) delete o[a][b]; else o[a][b] = v }
export const blank = () => ({ mode: {}, level: {}, grant: {}, dept: {}, pair: {}, work: [], ok: {}, target: {}, lead: {} })
export const readLive = async () => ({ ...blank(), ...(await store.read('live.json')) })

/* Every change Dr. Dorsey can make. `who(id)` and `co(id)` say whether a page or a company is real. */
export function apply(live, ops, who, co, at) {
  const L = { ...blank(), ...live }, bad = m => { throw Object.assign(new Error(m), { told: true }) }
  if (!Array.isArray(ops) || !ops.length || ops.length > 400) bad('Nothing to save.')
  for (const o of ops) {
    if (o.p && !who(o.p)) bad('Pick a teammate.')
    if (o.e && !co(o.e)) bad('Pick a company.')
    switch (o.op) {
      case 'mode': if (!who(o.p) || !['off', 'nda', 'full'].includes(o.v)) bad('Pick who and which agreement.'); L.mode = { ...L.mode, [o.p]: o.v }; break
      case 'level': {
        if (!who(o.p) || !co(o.e) || ![0, 1, 2, 3].includes(o.v)) bad('Pick a level.')
        L.level = { ...L.level }; put(L.level, o.p, o.e, o.v)
        L.grant = { ...L.grant }; put(L.grant, o.p, o.e, o.g && /^[0-9a-f]{32}$/.test(o.g.f) && /^[A-Za-z0-9+/=]{44}$/.test(o.g.k) ? { f: o.g.f, k: o.g.k } : null); break
      }
      case 'dept': if (!who(o.p) || !co(o.e) || !Array.isArray(o.v)) bad('Pick a department.'); L.dept = { ...L.dept }; put(L.dept, o.p, o.e, o.v.slice(0, 12).map(x => text(x, 60)).filter(Boolean)); break
      case 'pair': if (!word(o.id) || !who(o.p) || !co(o.a) || !co(o.b) || !['', 'both', 'a', 'b'].includes(o.v)) bad('Pick one.'); L.pair = { ...L.pair, [o.id]: { p: o.p, a: o.a, b: o.b, v: o.v } }; break
      case 'work': {
        const t = text(o.t, 400); if (!t) bad('Write what needs to get done.'); if (!Array.isArray(o.to) || !o.to.length || !o.to.every(who) || !co(o.e)) bad('Pick who it is for.')
        const due = /^\d{4}-\d{2}-\d{2}$/.test(o.due) ? o.due : ''
        L.work = [...L.work, ...o.to.map((p, i) => ({ id: 'w' + at.replace(/\D/g, '') + '-' + L.work.length + '-' + i, p, e: o.e, t, due, url: link(o.url), at }))]; if (L.work.length > 5000) bad('Too many open tasks. Remove some first.'); break
      }
      case 'unwork': L.work = L.work.filter(w => w.id !== o.id); break
      case 'ok': if (!co(o.e) || !word(o.id)) bad('Pick a draft.'); L.ok = { ...L.ok }; put(L.ok, o.e, o.id, { at, d: text(o.d, 10), t: text(o.t, 8), a: text(o.a, 60), f: text(o.f, 40), n: text(o.n, 160), cap: text(o.cap, 2200), ask: text(o.ask, 300), url: link(o.url), art: link(o.art), kind: o.kind === 'mail' ? 'mail' : 'post' }); break
      case 'unok': if (!co(o.e)) bad('Pick a draft.'); L.ok = { ...L.ok }; put(L.ok, o.e, String(o.id), null); break
      case 'target': if (!co(o.e) || !word(o.id)) bad('Pick a target.'); L.target = { ...L.target }; put(L.target, o.e, o.id, o.off ? null : { at, d: text(o.d, 10), s: text(o.s, 80), n: text(o.n, 200), g: text(o.g, 40) }); break
      case 'lead': if (!word(o.id)) bad('Pick a person.'); L.lead = { ...L.lead, [o.id]: { at, st: ['', 'open', 'hold', 'closed'].includes(o.st) ? o.st : '', note: text(o.note, 400) } }; break
      default: bad('Unknown change.')
    }
  }
  return { ...L, at }
}
export const modeOf = (live, id, start) => live.mode[id] ?? start ?? 'off'

/* The part of live.json one teammate may see: their own rows, and what is approved for companies they are on. */
export function mine(live, id, companies) {
  const on = o => Object.fromEntries(companies.filter(e => o[e] && Object.keys(o[e]).length).map(e => [e, o[e]]))
  return { level: live.level[id] || {}, grant: live.grant[id] || {}, dept: live.dept[id] || {}, work: live.work.filter(w => w.p === id), ok: on(live.ok), target: on(live.target), pair: Object.values(live.pair).filter(x => x.p === id && x.v) }
}

const KEYS = ['check', 'score', 'goal', 'social', 'log', 'open', 'close', 'done']
export async function saveState(id, body) {
  const d = {}
  for (const k of KEYS) if (body.d?.[k] && typeof body.d[k] === 'object' && !Array.isArray(body.d[k])) d[k] = body.d[k]
  if (JSON.stringify(d).length > 400000) return { status: 413, body: { error: 'That is too much to save. Remove some old contacts.' } }
  let clash = null
  const s = await store.update(`state/${id}.json`, now => { clash = null; if (now && (now.rev || 0) !== Number(body.rev || 0)) { clash = now; return undefined } return { ...now, rev: (now?.rev || 0) + 1, at: new Date().toISOString(), d } })
  return clash ? { status: 409, body: { error: 'Changed on another device.', state: { rev: clash.rev || 0, d: clash.d || {}, at: clash.at } } } : { status: 200, body: { rev: s.rev, at: s.at } }
}
