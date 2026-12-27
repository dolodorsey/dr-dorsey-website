import { NextResponse } from 'next/server'
import { handle } from '@/lib/team-sign/core.js'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60
const HEAD = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer' }

export async function POST(request) {
  const text = await request.text()
  if (text.length > 600000) return NextResponse.json({ error: 'That is too big to send.' }, { status: 413, headers: HEAD })
  let body; try { body = JSON.parse(text) } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400, headers: HEAD }) }
  try {
    const r = await handle(body, { ip: (request.headers.get('x-forwarded-for') || '').split(',')[0], device: request.headers.get('user-agent') || '' })
    return NextResponse.json(r.body, { status: r.status, headers: HEAD })
  } catch (e) {
    console.error('team sign-up storage failed', e?.name, e?.message) // never the person's details
    return NextResponse.json({ error: "It didn't save. Nothing was signed. Try again in a minute." }, { status: 503, headers: HEAD })
  }
}
