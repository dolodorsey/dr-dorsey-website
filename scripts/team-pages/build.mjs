/* Builds the private teammate pages at thekollectivehospitality.com/my/<name>-<code>.
   This repository is public, so nothing readable goes in it: each person's data is encrypted with a key made from
   their own link, and the file name is made from the link too. The links live only in Dorsey Command (team-links.json).
   signing.json holds Dr. Dorsey's own sign-ups link and the test pages; it adds src/lib/team-sign/access.json, which
   only has fingerprints (what the sign-up service checks a link against).
   board27.json is each company's calendar, drafts, links, targets and outreach. It is split by level and encrypted, one
   key per company and level (public/my/e/). A page only carries the keys for its own companies and levels.
   Run: node scripts/team-pages/build.mjs plan2027.json custom.json team-links.json signing.json board27.json
   Never commit those five files. */
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, existsSync } from 'node:fs'
import { pbkdf2Sync, createCipheriv, createDecipheriv, createHash, createHmac, randomBytes } from 'node:crypto'

export const SALT = 'kollective-team-pages-v1', ROUNDS = 300000
export const derive = link => { const b = pbkdf2Sync(link, SALT, ROUNDS, 48, 'sha256'); return { id: b.subarray(0, 16).toString('hex'), key: b.subarray(16) } }

const sha = s => createHash('sha256').update(s).digest('hex')
export const fingerprint = key => sha(sha('kollective-sign-v1:' + key.toString('hex')))

const [planFile, customFile, linksFile, signFile, boardFile] = process.argv.slice(2)
if (planFile) {
  const read = f => JSON.parse(readFileSync(f, 'utf8'))
  const P = read(planFile), C = read(customFile), L = read(linksFile), S = signFile ? read(signFile) : { tests: [] }, B = boardFile ? read(boardFile) : null
  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  const pick = (o, ks) => Object.fromEntries(Object.entries(o || {}).filter(([k]) => ks.has(k)))
  const out = new URL('../../public/my/d/', import.meta.url)
  mkdirSync(out, { recursive: true })
  // Company files. What each level may open: 1 creates (everything but outreach names and old targets), 2 executes (no email
  // drafts or loose art), 3 promotes (public links and level 3 instructions), 0 has no level yet (public links only).
  const secret = S.secret || 'test', mac = t => createHmac('sha256', secret).update(t).digest(), eid = k => mac('id:' + k).toString('hex').slice(0, 16)
  const outE = new URL('../../public/my/e/', import.meta.url), madeE = new Set(), box = {}
  mkdirSync(outE, { recursive: true })
  const seal = (name, data) => {
    const f = mac('file:' + name).toString('hex').slice(0, 32), key = mac('key:' + name), u = new URL(f + '.json', outE), text = JSON.stringify(data); madeE.add(f + '.json')
    try { const j = read(u), b = Buffer.from(j.data, 'base64'), d = createDecipheriv('aes-256-gcm', key, Buffer.from(j.iv, 'base64')); d.setAuthTag(b.subarray(-16)); if (Buffer.concat([d.update(b.subarray(0, -16)), d.final()]).toString('utf8') === text) return { f, k: key.toString('base64') } } catch { /* write it */ }
    const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', key, iv), body = Buffer.concat([c.update(text, 'utf8'), c.final(), c.getAuthTag()])
    writeFileSync(u, JSON.stringify({ iv: iv.toString('base64'), data: body.toString('base64') })); return { f, k: key.toString('base64') }
  }
  if (B) for (const e of P.entities) {
    const b = B.e[e.k], base = { k: e.k, week: B.week, formsDown: B.formsDown, aud: b.aud, purpose: b.purpose, links: b.links.filter(l => ['form', 'site', 'social'].includes(l.k)) }
    const plan = l => { const only = o => Object.fromEntries(Object.entries(o).filter(([n]) => Number(n) >= l)); return { duties: only(e.duties), lanes: e.lanes.map(x => ({ ...x, st: only(x.st) })) } }
    const two = { ...base, days: b.days, slots: b.slots, links: b.links }
    box[e.k] = { 0: seal(e.k + ':0', base), 3: seal(e.k + ':3', { ...base, plan: plan(3) }), 2: seal(e.k + ':2', { ...two, plan: plan(2) }), 1: seal(e.k + ':1', { ...two, mail: b.mail, art: b.art, plan: plan(1) }), own: seal(e.k + ':own', { ...base, ...b }), v: mac('v:' + JSON.stringify({ ...base, ...b })).toString('hex').slice(0, 12) }
  }
  const made = new Set(), access = { people: {}, owners: {} }, roster = []
  // Unchanged pages keep their file, so a rebuild only touches what is different.
  const write = (link, data) => {
    const { id, key } = derive(link), f = new URL(id + '.json', out); made.add(id + '.json')
    if (existsSync(f)) try { const j = read(f), b = Buffer.from(j.data, 'base64'), d = createDecipheriv('aes-256-gcm', key, Buffer.from(j.iv, 'base64')); d.setAuthTag(b.subarray(-16)); if (Buffer.concat([d.update(b.subarray(0, -16)), d.final()]).toString('utf8') === data) return { id, print: fingerprint(key) } } catch { /* rewrite it */ }
    const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', key, iv), body = Buffer.concat([c.update(data, 'utf8'), c.final(), c.getAuthTag()])
    writeFileSync(f, JSON.stringify({ iv: iv.toString('base64'), data: body.toString('base64') }))
    return { id, print: fingerprint(key) }
  }
  for (const t of S.tests) { L[slug(t.who)] = t.link; P.people.push(t.who); P.seats.push(...t.seats.map(([e, l]) => ({ p: t.who, e, l, s: 'ok' }))) }
  const tests = Object.fromEntries(S.tests.map(t => [t.who, t.start]))
  for (const who of P.people) {
    const mine = P.seats.filter(s => s.p === who), ks = new Set(mine.map(s => s.e)), lv = Object.fromEntries(mine.map(s => [s.e, s.l]))
    const entities = P.entities.filter(e => ks.has(e.k)).map(e => {
      const has = n => lv[e.k] && Number(n) >= lv[e.k], only = (o, f) => Object.fromEntries(Object.entries(o).filter(([n]) => f(n)))
      return { ...e, duties: only(e.duties, n => has(n) || n === '3'), lanes: e.lanes.map(x => ({ ...x, st: only(x.st, has) })) }
    })
    const seats = mine.map(({ p, e, l, s, dp, ro }) => ({ p, e, l, s, ...(dp && dp.length ? { dp } : {}), ...(ro && ro.length ? { ro } : {}) })).concat(P.seats.filter(s => ks.has(s.e) && s.p !== who && !tests[s.p] && !tests[who]).map(({ p, e }) => ({ p, e })))
    const data = JSON.stringify({ plan: { who, entities, seats }, custom: { meet: pick(C.meet, ks), co: pick(C.co, ks), assigned: { [who]: (C.assigned || {})[who] || {} }, focus: (C.focus || {})[who] || {} }, ...(B ? { box: Object.fromEntries(mine.map(s => [s.e, { id: eid(s.e), ...box[s.e][s.l || 0] }])), rhythm: B.x.rhythm } : {}) })
    const { id, print } = write(L[slug(who)].split('/my/')[1], data), first = P.entities.find(e => ks.has(e.k))
    access.people[id] = { print, ...(tests[who] ? { start: tests[who] } : {}), ...(B ? { e: mine.map(s => eid(s.e)) } : {}) }
    roster.push({ id, who, seats: mine.map(s => [s.e, s.l || 0, s.s, ...(s.dp ? [s.dp, (s.ro || []).concat(s.cand || [])] : [])]), link: L[slug(who)], group: first.n, color: (C.co[first.k] || {}).c || '#94a3b8', at: P.entities.indexOf(first), ...(tests[who] ? { test: true } : {}) })
  }
  if (S.owner) {
    roster.sort((a, b) => a.at - b.at || a.who.localeCompare(b.who)); roster.forEach(r => delete r.at)
    const o = write(S.owner.split('/my/')[1], JSON.stringify({ owner: true, v: mac('v:people:' + JSON.stringify(roster.map(r => [r.id, r.who, r.seats, r.test])) + JSON.stringify((B && B.x.reviews) || [])).toString('hex').slice(0, 12), people: roster, ...(B ? { cos: P.entities.map(e => ({ k: e.k, id: eid(e.k), n: e.n, c: (C.co[e.k] || {}).c || '#94a3b8', stage: e.stage, goal: e.goal, next: e.next, now: e.now, msg: e.msg, never: e.never, box: box[e.k] })), sections: P.sections, x: B.x } : {}) })); access.owners[o.id] = o.print
    writeFileSync(new URL('../../src/lib/team-sign/access.json', import.meta.url), JSON.stringify(access) + '\n')
  }
  if (B) for (const f of readdirSync(outE)) if (!madeE.has(f)) rmSync(new URL(f, outE))
  for (const f of readdirSync(out)) if (!made.has(f)) rmSync(new URL(f, out))
  console.log(P.people.length + ' pages built')
}
