import { NextResponse, type NextRequest } from 'next/server'
import { gndGet } from '@/lib/gnd'

export const dynamic = 'force-dynamic'
export const revalidate = 0

/**
 * PUBLIC allowlist for the GND node REST API (sandbox fallback).
 *
 * SECURITY CONTRACT:
 *   Only the endpoints listed here are reachable. Every route that requires
 *   `X-Admin-Token` (anything under /admin/*) or `X-API-Key` (wallet creation,
 *   token deploy, token logo upload/set) is structurally unreachable — it is
 *   not in this list, and this proxy never forwards any authentication header.
 *   Mutating POST endpoints that could change chain state are also excluded.
 */
const PUBLIC_ALLOW: RegExp[] = [
  /^\/health$/, /^\/metrics$/, /^\/metrics\/transactions$/, /^\/metrics\/fees$/, /^\/fees$/,
  /^\/alerts$/, /^\/block\/latest$/, /^\/block\/\d+$/, /^\/transaction\/[a-fA-F0-9]+$/,
  /^\/transactions$/, /^\/transactions\/list$/, /^\/mempool$/,
  /^\/wallet\/[^/]+\/balance$/, /^\/coin\/[^/]+\/balance\/[^/]+$/, /^\/coin\/[^/]+\/supply$/,
  /^\/contract\/[^/]+$/, /^\/contract\/[^/]+\/view$/, /^\/contract\/[^/]+\/state$/,
  /^\/state\/account\/[^/]+$/, /^\/state\/account\/[^/]+\/block\/[^/]+$/,
  /^\/state\/contract\/[^/]+\/storage$/, /^\/token\/[^/]+\/balance\/[^/]+$/,
]

const BLOCKED_PREFIXES = ['/admin/', '/admin']

export async function GET(_req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const { path } = await ctx.params
  const upstreamPath = '/' + path.map(encodeURIComponent).join('/')

  if (BLOCKED_PREFIXES.some((p) => upstreamPath === p || upstreamPath.startsWith(p + '/'))) {
    return NextResponse.json(
      { success: false, error: 'Admin endpoints are not exposed by the public explorer.' },
      { status: 404 },
    )
  }

  const query = _req.nextUrl.search.slice(1)
  const allowed = PUBLIC_ALLOW.some((re) => re.test(upstreamPath))
  if (!allowed) {
    return NextResponse.json(
      { success: false, error: `Endpoint not available in the public explorer: ${upstreamPath}` },
      { status: 404 },
    )
  }

  const fullPath = query ? `${upstreamPath}?${query}` : upstreamPath
  const envelope = await gndGet<unknown>(fullPath)
  const status = envelope.success ? 200 : envelope.code && envelope.code >= 400 && envelope.code < 600 ? envelope.code : 200
  return NextResponse.json(envelope, { status })
}
