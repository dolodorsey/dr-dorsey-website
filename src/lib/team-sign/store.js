/* Private storage for the team pages. On Vercel it is the private Blob store; TEAM_SIGN_DIR is for tests on a computer. */
import { get, put, del, list as blobs } from '@vercel/blob'
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile, rm, readdir, stat } from 'node:fs/promises'
import { dirname, join } from 'node:path'

const dir = () => process.env.VERCEL ? '' : process.env.TEAM_SIGN_DIR || ''

async function open(name) {
  if (dir()) { try { const t = await readFile(join(dir(), name), 'utf8'); return { data: JSON.parse(t), tag: createHash('md5').update(t).digest('hex') } } catch (e) { if (e.code === 'ENOENT') return { data: null, tag: '' }; throw e } }
  const r = await get(name, { access: 'private', useCache: false })
  return r && r.statusCode === 200 ? { data: JSON.parse(await new Response(r.stream).text()), tag: r.blob.etag } : { data: null, tag: '' }
}
export const read = async name => (await open(name)).data

/* Returns false when the file is already there and overwrite is off. */
export async function write(name, data, overwrite, tag) {
  const text = JSON.stringify(data)
  if (dir()) {
    const f = join(dir(), name); await mkdir(dirname(f), { recursive: true })
    if (tag && (await open(name)).tag !== tag) return false
    try { await writeFile(f, text, { flag: overwrite ? 'w' : 'wx' }); return true } catch (e) { if (e.code === 'EEXIST') return false; throw e }
  }
  try { await put(name, text, { access: 'private', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: overwrite, cacheControlMaxAge: 60, ...(tag ? { ifMatch: tag } : {}) }); return true } catch (e) {
    if (tag && e?.constructor?.name === 'BlobPreconditionFailedError') return false
    if (!overwrite && await read(name)) return false
    throw e
  }
}
/* Read, change and write one file without losing anyone else's change. */
export async function update(name, change) {
  for (let i = 0; i < 6; i++) {
    const { data, tag } = await open(name), next = change(data)
    if (next === undefined) return data
    if (await write(name, next, !!tag, tag)) return next
    await new Promise(r => setTimeout(r, 60 + Math.random() * 200 * (i + 1)))
  }
  throw new Error('busy')
}
/* Every file's name and when it last changed (never what is in it). */
export async function list() {
  if (dir()) { const names = (await readdir(dir(), { recursive: true }).catch(() => [])).filter(n => n.endsWith('.json')); return Promise.all(names.map(async n => ({ name: n, at: (await stat(join(dir(), n))).mtime.toISOString() }))) }
  const out = []; let cursor
  do { const r = await blobs({ cursor, limit: 1000 }); out.push(...r.blobs.map(b => ({ name: b.pathname, at: new Date(b.uploadedAt).toISOString() }))); cursor = r.hasMore ? r.cursor : undefined } while (cursor)
  return out
}
export async function remove(name) { if (dir()) return rm(join(dir(), name), { force: true }); await del(name) }
