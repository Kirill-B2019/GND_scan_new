'use client'
/**
 * Client-side fetch helpers.
 *
 * Architecture (Laravel + Next.js):
 *   - In production the Next.js frontend talks to the Laravel backend
 *     (`NEXT_PUBLIC_API_BASE`, e.g. `http://localhost:8000/api`).
 *   - In the sandbox/standalone mode it falls back to the Next.js API
 *     routes (`/api/gnd/*`) that ship with this repo, so the preview
 *     keeps working without a running PHP backend.
 *
 * Both layers enforce the same public allowlist: NO `X-Admin-Token`,
 * NO `X-API-Key` is ever sent.
 */

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE ?? '/api/gnd').replace(/\/$/, '')

export async function getJson<T>(
  url: string,
  opts?: { signal?: AbortSignal },
): Promise<T> {
  const full = url.startsWith('http') || url.startsWith('/api/') ? url : `${API_BASE}${url}`
  const res = await fetch(full, { cache: 'no-store', ...opts })
  try {
    return (await res.json()) as T
  } catch {
    return { success: false, error: `HTTP ${res.status}` } as unknown as T
  }
}

export interface OverviewData {
  health: {
    status: string
    version: string
    timestamp: string
    network_id: string
    chain_id: number
  } | null
  metrics: import('@/lib/gnd-types').GndMetrics | null
  latestBlock: import('@/lib/gnd-types').GndBlock | null
  recentTransactions: import('@/lib/gnd-types').GndTransaction[]
  totalTransactions: number
  mempool: import('@/lib/gnd-types').GndMempool | null
  fetchedAt: string
}

export interface Envelope<T> {
  success: boolean
  data?: T
  error?: string
  code?: number
}

/** Route family. The Laravel backend and the Next.js fallback use the
 *  same path scheme — only the prefix differs. */
function endpoint(path: string): string {
  if (API_BASE.endsWith('/api/gnd')) return path
  return mapToLaravel(path)
}

/** Translate the old sandbox paths into the Laravel REST paths. */
function mapToLaravel(path: string): string {
  const p = path.startsWith('/') ? path : `/${path}`
  if (p === '/overview') return '/overview'
  if (p === '/health') return '/health'
  if (p === '/metrics') return '/metrics'
  if (p === '/metrics/transactions') return '/metrics/transactions'
  if (p === '/metrics/fees') return '/metrics/fees'
  if (p === '/fees') return '/fees'
  if (p === '/alerts') return '/alerts'
  if (p === '/block/latest') return '/blocks/latest'
  if (p === '/recent-blocks') return '/blocks/recent'
  const blockMatch = p.match(/^\/block\/(\d+)$/)
  if (blockMatch) return `/blocks/${blockMatch[1]}`
  if (p === '/transactions/list') return '/transactions/list'
  if (p === '/mempool') return '/mempool'
  const txMatch = p.match(/^\/transaction\/([a-fA-F0-9]+)$/)
  if (txMatch) return `/transactions/${txMatch[1]}`
  const walletMatch = p.match(/^\/wallet\/([^/]+)\/balance$/)
  if (walletMatch) return `/wallets/${walletMatch[1]}/balance`
  const contractMatch = p.match(/^\/contract\/([^/]+)$/)
  if (contractMatch) return `/contracts/${contractMatch[1]}`
  const contractViewMatch = p.match(/^\/contract\/([^/]+)\/view$/)
  if (contractViewMatch) return `/contracts/${contractViewMatch[1]}/view`
  const contractStateMatch = p.match(/^\/contract\/([^/]+)\/state$/)
  if (contractStateMatch) return `/contracts/${contractStateMatch[1]}/state`
  const tokenBalanceMatch = p.match(/^\/token\/([^/]+)\/balance\/([^/]+)$/)
  if (tokenBalanceMatch) return `/tokens/${tokenBalanceMatch[1]}/balance/${tokenBalanceMatch[2]}`
  if (p === '/search') return '/search'
  return p
}

export const api = {
  overview: () => getJson<Envelope<OverviewData>>(endpoint('/overview')),
  metrics: () => getJson<Envelope<import('@/lib/gnd-types').GndMetrics>>(endpoint('/metrics')),
  metricsTransactions: () => getJson<Envelope<import('@/lib/gnd-types').GndMetrics['TransactionMetrics']>>(endpoint('/metrics/transactions')),
  metricsFees: () => getJson<Envelope<unknown>>(endpoint('/metrics/fees')),
  alerts: () => getJson<Envelope<unknown>>(endpoint('/alerts')),
  health: () => getJson<Envelope<import('@/lib/gnd-types').GndHealth>>(endpoint('/health')),
  block: (number: number | string) => getJson<Envelope<import('@/lib/gnd-types').GndBlock>>(endpoint(`/block/${number}`)),
  blockLatest: () => getJson<Envelope<import('@/lib/gnd-types').GndBlock>>(endpoint('/block/latest')),
  recentBlocks: (limit = 20, offset = 0) => getJson<Envelope<{ list: import('@/lib/gnd-types').GndBlock[]; total: number; latestHeight: number }>>(`${endpoint('/recent-blocks')}?limit=${limit}&offset=${offset}`),
  transaction: (hash: string) => getJson<Envelope<import('@/lib/gnd-types').GndTransaction>>(endpoint(`/transaction/${hash}`)),
  transactionsList: (limit = 20, offset = 0) => getJson<Envelope<import('@/lib/gnd-types').GndTransactionsList>>(`${endpoint('/transactions/list')}?limit=${limit}&offset=${offset}`),
  mempool: () => getJson<Envelope<import('@/lib/gnd-types').GndMempool>>(endpoint('/mempool')),
  walletBalance: (address: string) => getJson<Envelope<import('@/lib/gnd-types').GndWalletBalance>>(endpoint(`/wallet/${encodeURIComponent(address)}/balance`)),
  coinBalance: (symbol: string, owner: string) => getJson<Envelope<import('@/lib/gnd-types').GndCoinBalance>>(endpoint(`/coin/${symbol}/balance/${encodeURIComponent(owner)}`)),
  coinSupply: (symbol: string) => {
    const isSandbox = API_BASE.endsWith('/api/gnd')
    const path = isSandbox ? `/coin-supply?symbol=${symbol}` : `/coins/${symbol}/supply`
    return getJson<Envelope<import('@/lib/gnd-types').GndCoinSupply & { source: string }>>(endpoint(path))
  },
  contract: (address: string) => getJson<Envelope<import('@/lib/gnd-types').GndContract>>(endpoint(`/contract/${encodeURIComponent(address)}`)),
  contractView: (address: string) => getJson<Envelope<import('@/lib/gnd-types').GndContractView>>(endpoint(`/contract/${encodeURIComponent(address)}/view`)),
  contractState: (address: string) => getJson<Envelope<unknown>>(endpoint(`/contract/${encodeURIComponent(address)}/state`)),
  tokenBalance: (address: string, owner: string) => getJson<Envelope<import('@/lib/gnd-types').GndTokenBalance>>(endpoint(`/token/${encodeURIComponent(address)}/balance/${encodeURIComponent(owner)}`)),
  search: (q: string) => getJson<Envelope<import('@/app/api/gnd/search/route').SearchResult>>(`${endpoint('/search')}?q=${encodeURIComponent(q)}`),
  network: () => getJson<Envelope<{ network: typeof import('@/lib/gnd-types').NETWORK_INFO; nativeCoins: typeof import('@/lib/gnd-types').NATIVE_COINS; nodeBaseUrl: string }>>(endpoint('/network')),
}
