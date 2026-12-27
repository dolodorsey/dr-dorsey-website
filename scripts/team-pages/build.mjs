/* Builds the private teammate pages at thekollectivehospitality.com/my/<name>-<code>.
   This repository is public, so nothing readable goes in it: each person's data is encrypted with a key made from
   their own link, and the file name is made from the link too. The links live only in Dorsey Command (team-links.json).
   signing.json holds Dr. Dorsey's own sign-ups link and the test pages; it adds src/lib/team-sign/access.json, which
   only has fingerprints (what the sign-up service checks a link against).
   Run: node scripts/team-pages/build.mjs plan2027.json custom.json team-links.json signing.json
   Never commit those four files. */
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, existsSync } from 'node:fs'
import { pbkdf2Sync, createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto'

export const SALT = 'kollective-team-pages-v1', ROUNDS = 300000
export const derive = link => { const b = pbkdf2Sync(link, SALT, ROUNDS, 48, 'sha256'); return { id: b.subarray(0, 16).toString('hex'), key: b.subarray(16) } }

const sha = s => createHash('sha256').update(s).digest('hex')
export const fingerprint = key => sha(sha('kollective-sign-v1:' + key.toString('hex')))

const [planFile, customFile, linksFile, signFile] = process.argv.slice(2)
if (planFile) {
  const read = f => JSON.parse(readFileSync(f, 'utf8'))
  const P = read(planFile), C = read(customFile), L = read(linksFile), S = signFile ? read(signFile) : { tests: [] }
  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  const pick = (o, ks) => Object.fromEntries(Object.entries(o || {}).filter(([k]) => ks.has(k)))
  const out = new URL('../../public/my/d/', import.meta.url)
  mkdirSync(out, { recursive: true })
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
    const seats = mine.map(({ p, e, l, s }) => ({ p, e, l, s })).concat(P.seats.filter(s => ks.has(s.e) && s.p !== who && !tests[s.p] && !tests[who]).map(({ p, e }) => ({ p, e })))
    const data = JSON.stringify({ plan: { who, entities, seats }, custom: { meet: pick(C.meet, ks), co: pick(C.co, ks), assigned: { [who]: (C.assigned || {})[who] || {} }, focus: (C.focus || {})[who] || {} } })
    const { id, print } = write(L[slug(who)].split('/my/')[1], data), first = P.entities.find(e => ks.has(e.k))
    access.people[id] = tests[who] ? { print, start: tests[who] } : { print }
    roster.push({ id, who, group: first.n, color: (C.co[first.k] || {}).c || '#94a3b8', at: P.entities.indexOf(first), ...(tests[who] ? { test: true } : {}) })
  }
  if (S.owner) {
    roster.sort((a, b) => a.at - b.at || a.who.localeCompare(b.who)); roster.forEach(r => delete r.at)
    const o = write(S.owner.split('/my/')[1], JSON.stringify({ owner: true, people: roster })); access.owners[o.id] = o.print
    writeFileSync(new URL('../../src/lib/team-sign/access.json', import.meta.url), JSON.stringify(access) + '\n')
  }
  for (const f of readdirSync(out)) if (!made.has(f)) rmSync(new URL(f, out))
  console.log(P.people.length + ' pages built')
}
