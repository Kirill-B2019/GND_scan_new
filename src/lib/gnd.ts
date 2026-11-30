import type { NextRequest } from 'next/server'

/**
 * GND / ГАНИМЕД node REST client — SERVER SIDE ONLY (sandbox fallback).
 *
 * SECURITY CONTRACT: This client NEVER sends `X-Admin-Token` or `X-API-Key`.
 * Only the PUBLIC REST surface of the node is reachable. The public allowlist
 * is enforced in the API route handler (src/app/api/gnd/[...path]/route.ts).
 */
export const GND_BASE = 'https://main-node.gnd-net.com/api/v1'

export interface GndEnvelope<T = unknown> {
  success: boolean
  data?: T
  error?: string
  code?: number
}

interface CacheEntry { ts: number; ttl: number; body: unknown }
const cache = new Map<string, CacheEntry>()
const CACHE_MAX = 256
function evict() {
  if (cache.size <= CACHE_MAX) return
  const entries = [...cache.entries()].sort((a, b) => a[1].ts - b[1].ts)
  const drop = Math.ceil(entries.length * 0.2)
  for (let i = 0; i < drop; i++) cache.delete(entries[i][0])
}

function ttlFor(path: string): number {
  if (path === '/health' || path.startsWith('/metrics') || path === '/fees') return 10_000
  if (path === '/mempool' || path === '/transactions' || path === '/transactions/list') return 8_000
  if (path === '/block/latest') return 8_000
  if (path.startsWith('/block/') || path.startsWith('/transaction/')) return 20_000
  if (path.startsWith('/contract/') || path.startsWith('/token/')) return 30_000
  if (path.startsWith('/wallet/') || path.startsWith('/coin/') || path.startsWith('/state/')) return 20_000
  if (path === '/alerts') return 30_000
  return 15_000
}

export interface FetchOptions { noCache?: boolean; ttl?: number; timeoutMs?: number }

export async function gndGet<T = unknown>(path: string, opts: FetchOptions = {}): Promise<GndEnvelope<T>> {
  const url = `${GND_BASE}${path.startsWith('/') ? path : `/${path}`}`
  const ttl = opts.ttl ?? ttlFor(path)
  const now = Date.now()
  if (!opts.noCache) {
    const hit = cache.get(url)
    if (hit && now - hit.ts < hit.ttl) return hit.body as GndEnvelope<T>
  }
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), opts.timeoutMs ?? 12_000)
  try {
    const res = await fetch(url, { method: 'GET', headers: { Accept: 'application/json' }, signal: controller.signal, cache: 'no-store' })
    let body: unknown = null
    const text = await res.text()
    if (text) {
      try { body = JSON.parse(text) } catch { body = { success: false, error: `Upstream returned non-JSON (HTTP ${res.status})`, code: res.status } }
    } else { body = { success: false, error: `Empty response (HTTP ${res.status})`, code: res.status } }
    const envelope = body as GndEnvelope<T>
    cache.set(url, { ts: now, ttl, body: envelope })
    evict()
    return envelope
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Network error', code: 0 }
  } finally { clearTimeout(timer) }
}

export function passthroughQuery(req: NextRequest): string {
  return req.nextUrl.search.slice(1)
}
