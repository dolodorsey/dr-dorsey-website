/* Builds the private teammate pages at thekollectivehospitality.com/my/<name>-<code>.
   This repository is public, so nothing readable goes in it: each person's data is encrypted with a key made from
   their own link, and the file name is made from the link too. The links live only in Dorsey Command (team-links.json).
   Run: node scripts/team-pages/build.mjs plan2027.json custom.json team-links.json
   Never commit those three files. */
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs'
import { pbkdf2Sync, createCipheriv, randomBytes } from 'node:crypto'

export const SALT = 'kollective-team-pages-v1', ROUNDS = 300000
export const derive = link => { const b = pbkdf2Sync(link, SALT, ROUNDS, 48, 'sha256'); return { id: b.subarray(0, 16).toString('hex'), key: b.subarray(16) } }

const [planFile, customFile, linksFile] = process.argv.slice(2)
if (planFile) {
  const read = f => JSON.parse(readFileSync(f, 'utf8'))
  const P = read(planFile), C = read(customFile), L = read(linksFile)
  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  const pick = (o, ks) => Object.fromEntries(Object.entries(o || {}).filter(([k]) => ks.has(k)))
  const out = new URL('../../public/my/d/', import.meta.url)
  rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true })
  for (const who of P.people) {
    const mine = P.seats.filter(s => s.p === who), ks = new Set(mine.map(s => s.e)), lv = Object.fromEntries(mine.map(s => [s.e, s.l]))
    const entities = P.entities.filter(e => ks.has(e.k)).map(e => {
      const has = n => lv[e.k] && Number(n) >= lv[e.k], only = (o, f) => Object.fromEntries(Object.entries(o).filter(([n]) => f(n)))
      return { ...e, duties: only(e.duties, n => has(n) || n === '3'), lanes: e.lanes.map(x => ({ ...x, st: only(x.st, has) })) }
    })
    const seats = mine.map(({ p, e, l, s }) => ({ p, e, l, s })).concat(P.seats.filter(s => ks.has(s.e) && s.p !== who).map(({ p, e }) => ({ p, e })))
    const data = JSON.stringify({ plan: { who, entities, seats }, custom: { meet: pick(C.meet, ks), co: pick(C.co, ks), assigned: { [who]: (C.assigned || {})[who] || {} }, focus: (C.focus || {})[who] || {} } })
    const link = L[slug(who)].split('/my/')[1], { id, key } = derive(link), iv = randomBytes(12), c = createCipheriv('aes-256-gcm', key, iv)
    const body = Buffer.concat([c.update(data, 'utf8'), c.final(), c.getAuthTag()])
    writeFileSync(new URL(id + '.json', out), JSON.stringify({ iv: iv.toString('base64'), data: body.toString('base64') }))
  }
  console.log(P.people.length + ' pages built')
}
