/* Private storage for team sign-ups. On Vercel it is the private Blob store; TEAM_SIGN_DIR is for tests on a computer. */
import { get, put, del } from '@vercel/blob'
import { mkdir, readFile, writeFile, rm } from 'node:fs/promises'
import { dirname, join } from 'node:path'

const dir = () => process.env.VERCEL ? '' : process.env.TEAM_SIGN_DIR || ''

export async function read(name) {
  if (dir()) { try { return JSON.parse(await readFile(join(dir(), name), 'utf8')) } catch (e) { if (e.code === 'ENOENT') return null; throw e } }
  const r = await get(name, { access: 'private', useCache: false })
  return r && r.statusCode === 200 ? JSON.parse(await new Response(r.stream).text()) : null
}
/* Returns false when the file is already there and overwrite is off. */
export async function write(name, data, overwrite) {
  const text = JSON.stringify(data)
  if (dir()) { const f = join(dir(), name); await mkdir(dirname(f), { recursive: true }); try { await writeFile(f, text, { flag: overwrite ? 'w' : 'wx' }); return true } catch (e) { if (e.code === 'EEXIST') return false; throw e } }
  try { await put(name, text, { access: 'private', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: overwrite, cacheControlMaxAge: 60 }); return true } catch (e) {
    if (!overwrite && await read(name)) return false
    throw e
  }
}
export async function remove(name) { if (dir()) return rm(join(dir(), name), { force: true }); await del(name) }
