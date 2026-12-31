/* Team sign-ups: info, clothing sizes and the signed agreement for each private teammate page.
   Everything typed or signed goes to private storage only (Vercel Blob "kollective-team-signups"); nothing is public.
   Who may read what: each page proves it holds its own link by sending a token made from the link. This repository
   only holds fingerprints of those tokens (access.json), so nobody can get in from the code. */
import { createHash } from 'node:crypto'
import A from './agreements.json'
import ACCESS from './access.json'
import * as store from './store.js'
import { apply, mine, modeOf as mode_, readLive, saveState } from './live.js'

export const sha = s => createHash('sha256').update(s).digest('hex')
const clean = (v, n = 120) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n)

export function agreement(kind) {
  let n = 0
  const sections = A.sections.map(s => {
    n = 0
    return { h: typeof s.h === 'string' ? s.h : s.h[kind], p: s.p.filter(x => typeof x === 'string' || x.only === kind).map(x => typeof x === 'string' ? x : x.t).map(t => t.startsWith('# ') ? `${++n}. ${t.slice(2)}` : t) }
  })
  const d = { kind, title: A.titles[kind], version: A.version, from: A.from, fromTitle: A.fromTitle, intro: A.intro, sections }
  return { ...d, hash: sha(JSON.stringify(d)) }
}

export const SIZES = {
  cut: ["Men's", "Women's"],
  shirt: ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL'],
  hoodie: ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL'],
  pants: ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL'],
  shoeCut: ["Men's", "Women's"],
  shoe: Array.from({ length: 29 }, (_, i) => String(4 + i / 2)),
  hat: ['One size, adjustable', 'Small / Medium', 'Large / Extra large', '6 7/8', '7', '7 1/8', '7 1/4', '7 3/8', '7 1/2', '7 5/8', '7 3/4', '7 7/8', '8'],
}

const day = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' })
export const ageOn = (b, t = day()) => { const [y, m, d] = b.split('-').map(Number), [Y, M, D] = t.split('-').map(Number); return Y - y - (M < m || (M === m && D < d) ? 1 : 0) }

export function checkProfile(raw) {
  const i = raw?.info || {}, z = raw?.sizes || {}
  const info = { name: clean(i.name), phone: clean(i.phone, 30), email: clean(i.email, 200).toLowerCase(), instagram: clean(i.instagram, 60).replace(/^@/, ''), street: clean(i.street, 160), city: clean(i.city, 80), state: clean(i.state, 40), zip: clean(i.zip, 12), birthday: clean(i.birthday, 10), emName: clean(i.emName), emPhone: clean(i.emPhone, 30) }
  const digits = s => s.replace(/\D/g, '').length
  if (!/\S+\s+\S+/.test(info.name)) return { error: 'Write your full legal name, first and last.' }
  if (digits(info.phone) < 10) return { error: 'Write your phone number with the area code.' }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(info.email)) return { error: 'Check your email address.' }
  if (!info.street || !info.city || !info.state || !/^\d{5}(-\d{4})?$/.test(info.zip)) return { error: 'Fill in your whole address, with a 5-number ZIP code.' }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(info.birthday) || Number.isNaN(Date.parse(info.birthday)) || info.birthday >= day() || ageOn(info.birthday) > 110) return { error: 'Check your birthday.' }
  if (!info.emName || digits(info.emPhone) < 10) return { error: 'Add an emergency contact with their name and phone number.' }
  const sizes = {}
  for (const k of Object.keys(SIZES)) { if (!SIZES[k].includes(z[k])) return { error: 'Pick every size.' }; sizes[k] = z[k] }
  sizes.note = clean(z.note, 300)
  return { info, sizes }
}

const okPicture = s => typeof s === 'string' && s.length > 400 && s.length < 400000 && /^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/]+=*$/.test(s)
const same = (a, b) => a.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim() === b.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
const bad = (error, status = 400) => ({ status, body: { error } })
const modeOf = (live, id) => mode_(live, id, ACCESS.people[id]?.start)
const companies = new Set(Object.values(ACCESS.people).flatMap(p => p.e || []))
const latest = r => r.full || r.nda || null

const nobody = { signed: null, counter: null, profile: null, nda: false, full: false }
async function person(id) {
  const [nda, full, counter, profile] = await Promise.all([store.read(`signed/${id}/nda.json`), store.read(`signed/${id}/full.json`), store.read(`counter/${id}.json`), store.read(`profile/${id}.json`)])
  const s = latest({ nda, full })
  return { signed: s, counter: s && counter && counter.at_signed === s.at ? counter : null, profile, nda: !!nda, full: !!full }
}
// Agreements are only looked up for people who have one or are being asked for one.
const paper = (id, mode, state) => mode !== 'off' || state?.signed ? person(id) : nobody
const needs = (mode, p) => mode !== 'off' && !p.full && !(mode === 'nda' && p.nda)

export async function handle(body, from) {
  const id = String(body?.id || ''), token = String(body?.token || ''), print = /^[0-9a-f]{64}$/.test(token) ? sha(token) : ''
  const own = Object.hasOwn(ACCESS.owners, id) && ACCESS.owners[id] === print, me = Object.hasOwn(ACCESS.people, id) && ACCESS.people[id].print === print
  if (!print || (!own && !me)) return bad('This link does not work.', 403)
  // Team chat asks who a link belongs to. It only ever learns the page id it already sent, and whether it is Dr. Dorsey's.
  if (body.action === 'who') return { status: 200, body: { id, owner: own } }
  return own ? owner(body) : teammate(id, body, from)
}

async function teammate(id, body, from) {
  if (body.action === 'save') return saveState(id, body)
  const [live, state] = await Promise.all([readLive(), store.read(`state/${id}.json`)]), mode = modeOf(live, id), p = await paper(id, mode, state), need = needs(mode, p)
  if (body.action === 'status') return { status: 200, body: { need, doc: need ? agreement(mode) : null, sizes: SIZES, signed: p.signed, counter: p.counter, profile: p.profile, state: { rev: state?.rev || 0, at: state?.at || '', d: state?.d || {} }, mine: need ? null : mine(live, id, ACCESS.people[id].e || []) } }
  if (body.action === 'profile') {
    if (!p.signed) return bad('Sign your agreement first.')
    const c = checkProfile(body); if (c.error) return bad(c.error)
    const rec = { ...c, at: new Date().toISOString() }
    await store.write(`profile/${id}.json`, rec, true)
    return { status: 200, body: { profile: rec } }
  }
  if (body.action === 'sign') {
    if (!need) return bad(p.signed ? 'You already signed. Reload the page.' : 'Signing is not open on your page yet.', 409)
    const doc = agreement(mode)
    if (body.hash !== doc.hash) return bad('The agreement was updated. Reload the page and read it again.', 409)
    const c = checkProfile(body); if (c.error) return bad(c.error)
    if (ageOn(c.info.birthday) < 18) return bad('You have to be 18 or older to sign this on your own. Tell Dr. Dorsey so a parent or guardian can sign with you.')
    if (body.read !== true || body.electronic !== true) return bad('Check both boxes before you sign.')
    const typed = clean(body.typed); if (!same(typed, c.info.name)) return bad('Type your name the same way you wrote it at the top.')
    if (!okPicture(body.signature)) return bad('Sign in the box first.')
    const at = new Date().toISOString()
    const rec = { at, kind: mode, name: c.info.name, title: clean(body.title), email: c.info.email, phone: c.info.phone, typed, signature: body.signature, how: body.how === 'typed' ? 'typed' : 'drawn', agreed: { read: true, electronic: true }, doc, from: { ip: clean(from.ip, 60), device: clean(from.device, 300) } }
    const profile = { ...c, at }
    await store.write(`profile/${id}.json`, profile, true)
    await store.update(`state/${id}.json`, now => now?.signed ? undefined : { rev: 0, ...now, signed: true })
    // Last, so an error always means nothing was signed. The signed record is written once and never overwritten.
    if (!await store.write(`signed/${id}/${mode}.json`, rec, false)) return bad('You already signed. Reload the page.', 409)
    return { status: 201, body: { signed: rec, profile } }
  }
  return bad('Unknown request.')
}

async function owner(body) {
  const ids = Object.keys(ACCESS.people), known = id => typeof id === 'string' && Object.hasOwn(ACCESS.people, id)
  if (body.action === 'list') {
    const live = await readLive()
    const rows = await Promise.all(ids.map(async id => { const state = await store.read(`state/${id}.json`), mode = modeOf(live, id), p = await paper(id, mode, state); return [id, { mode, need: needs(mode, p), signed: p.signed, counter: p.counter, profile: p.profile, state: state ? { at: state.at || '', d: state.d || {} } : null }] }))
    const [plan, boh, gateway] = await Promise.all(['plan/index.json', 'db/boh.json', 'db/gateway.json'].map(store.read))
    return { status: 200, body: { plan: plan || {}, db: { boh, gateway }, sizes: SIZES, docs: { nda: agreement('nda'), full: agreement('full') }, live, people: Object.fromEntries(rows) } }
  }
  if (body.action === 'live') {
    try { const at = new Date().toISOString(); return { status: 200, body: { live: await store.update('live.json', now => apply(now, body.ops, known, e => companies.has(e), at)) } } } catch (e) { if (e.told) return bad(e.message); throw e }
  }
  // His page hands over the company plan it already opened, so the database can hold it too. Only his link can do this.
  if (body.action === 'plan') {
    const e = String(body.e || ''), v = String(body.v || '')
    if (!(companies.has(e) || e === 'people' || e === 'own') || !/^[0-9a-f]{12}$/.test(v) || !body.data || typeof body.data !== 'object') return bad('That plan is not complete.')
    await store.write(`plan/${e}.json`, { v, k: clean(body.k, 60), at: new Date().toISOString(), data: body.data }, true)
    return { status: 200, body: { plan: await store.update('plan/index.json', now => ({ ...now, [e]: v })) } }
  }
  if (body.action === 'countersign') {
    if (!Array.isArray(body.ids) || !body.ids.length || !body.ids.every(known)) return bad('Nobody is waiting for your signature.')
    if (!okPicture(body.signature)) return bad('Sign in the box first.')
    if (body.agree !== true) return bad('Check the box before you sign.')
    const at = new Date().toISOString(); let n = 0
    for (const id of body.ids) {
      const p = await person(id); if (!p.signed || p.counter) continue
      await store.write(`counter/${id}.json`, { at, at_signed: p.signed.at, name: A.from, title: A.fromTitle, signature: body.signature }, true); n++
    }
    return { status: 200, body: { done: n } }
  }
  if (body.action === 'again') {
    // Lets one person sign again. The old signed copy is kept, moved to old/.
    if (!known(body.id2)) return bad('Pick a person.')
    const at = new Date().toISOString().replace(/[:.]/g, '-')
    for (const f of [`signed/${body.id2}/nda.json`, `signed/${body.id2}/full.json`, `counter/${body.id2}.json`]) { const r = await store.read(f); if (r) { await store.write(`old/${at}/${f}`, r, true); await store.remove(f) } }
    return { status: 200, body: { ok: true } }
  }
  return bad('Unknown request.')
}
