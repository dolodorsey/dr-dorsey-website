import { NextResponse } from 'next/server'
import { sync } from '@/lib/team-sign/sync.js'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60
const HEAD = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' }

export async function POST(request) {
  const text = await request.text()
  if (text.length > 400000) return NextResponse.json({ error: 'Too much.' }, { status: 413, headers: HEAD })
  let body; try { body = JSON.parse(text) } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400, headers: HEAD }) }
  try { const r = await sync(request.headers.get('x-kollective-sync'), body); return NextResponse.json(r.body, { status: r.status, headers: HEAD }) } catch (e) {
    console.error('team page sync failed', e?.name, e?.message)
    return NextResponse.json({ error: 'Try again.' }, { status: 503, headers: HEAD })
  }
}
