'use client'
import { NATIVE_COINS, NETWORK_INFO } from '@/lib/gnd-types'
/**
 * Client-side fetch helpers.
 *
 * Two runtime modes, selected by NEXT_PUBLIC_API_BASE:
 *
 *   1. Laravel proxy (production default):
 *        NEXT_PUBLIC_API_BASE=https://api.example.com/api
 *      Paths are translated to the Laravel REST scheme (see mapToLaravel).
 *
 *   2. Node-direct (static hosting without a PHP backend, e.g. Beget):
 *        NEXT_PUBLIC_API_BASE=/api/v1        (same-origin PHP proxy)
 *        NEXT_PUBLIC_API_BASE=https://main-node.gnd-net.com/api/v1
 *      Paths are the node's own public REST paths. Aggregations that the
 *      Laravel backend normally provides (overview, recent-blocks, search,
 *      network, coin-supply fallback) are assembled client-side.
 *
 * Both layers enforce the same public allowlist upstream: NO admin or
 * API-key endpoints are ever reachable.
 */

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE ?? '/api/gnd').replace(/\/$/, '')

/** True when the base URL points at the GND node's own /api/v1 surface. */
const NODE_DIRECT = API_BASE.endsWith('/api/v1')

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

type GndBlock = import('@/lib/gnd-types').GndBlock
type GndTransaction = import('@/lib/gnd-types').GndTransaction
type GndTransactionsList = import('@/lib/gnd-types').GndTransactionsList
type SearchResult = import('@/app/api/gnd/search/route').SearchResult
type NetworkInfo = typeof NETWORK_INFO
type NativeCoins = typeof NATIVE_COINS

const ok = <T>(data: T): Envelope<T> => ({ success: true, data })
const fail = <T>(error: string, code = 0): Envelope<T> => ({ success: false, error, code })

/* ------------------------------------------------------------------ */
/* Node-direct helpers                                                 */
/* ------------------------------------------------------------------ */

function nodeGet<T>(path: string, opts?: { signal?: AbortSignal }): Promise<Envelope<T>> {
  return getJson<Envelope<T>>(`${API_BASE}${path}`, opts)
}

/** Recent blocks have no list endpoint on the node — aggregate client-side. */
async function nodeRecentBlocks(limit: number, offset: number): Promise<Envelope<{ list: GndBlock[]; total: number; latestHeight: number }>> {
  const latest = await nodeGet<GndBlock>('/block/latest')
  if (!latest.success || !latest.data) return fail(latest.error ?? 'Failed to fetch latest block', latest.code ?? 502)

  const latestHeight = latest.data.Height
  const start = latestHeight - offset
  if (start < 0) return ok({ list: [], total: latestHeight + 1, latestHeight })
  const end = Math.max(0, start - limit + 1)

  const heights: number[] = []
  for (let h = start; h >= end; h--) heights.push(h)

  // Chunk to avoid firing 50 parallel requests at the node.
  const blocks: GndBlock[] = []
  for (let i = 0; i < heights.length; i += 10) {
    const chunk = heights.slice(i, i + 10)
    const res = await Promise.all(chunk.map((h) => nodeGet<GndBlock>(`/block/${h}`)))
    for (const r of res) if (r.success && r.data) blocks.push(r.data)
  }
  blocks.sort((a, b) => b.Height - a.Height)
  return ok({ list: blocks, total: latestHeight + 1, latestHeight })
}

/** Dashboard overview — 5 parallel public node calls. */
async function nodeOverview(): Promise<Envelope<OverviewData>> {
  const [health, metrics, latestBlock, recentTxs, mempool] = await Promise.all([
    nodeGet<OverviewData['health']>('/health'),
    nodeGet<import('@/lib/gnd-types').GndMetrics>('/metrics'),
    nodeGet<GndBlock>('/block/latest'),
    nodeGet<GndTransactionsList>('/transactions/list?limit=8&offset=0'),
    nodeGet<import('@/lib/gnd-types').GndMempool>('/mempool'),
  ])
  return ok({
    health: health.data ?? null,
    metrics: metrics.data ?? null,
    latestBlock: latestBlock.data ?? null,
    recentTransactions: recentTxs.data?.list ?? [],
    totalTransactions: recentTxs.data?.total ?? 0,
    mempool: mempool.data ?? null,
    fetchedAt: new Date().toISOString(),
  })
}

/** Port of the Laravel/Next search controller logic. */
async function nodeSearch(q: string): Promise<Envelope<SearchResult>> {
  const lower = q.toLowerCase()
  const notfound = (): Envelope<SearchResult> => ok({ type: 'notfound', query: q, data: null, view: { name: 'search' } })

  if (/^\d+$/.test(q) && q.length <= 8) {
    const blk = await nodeGet<GndBlock>(`/block/${q}`)
    if (blk.success && blk.data) {
      return ok({ type: 'block', query: q, data: blk.data, view: { name: 'block', params: { number: String(blk.data.Height) } } })
    }
  }

  if (/^[a-fA-F0-9]{64}$/.test(q)) {
    const tx = await nodeGet<GndTransaction>(`/transaction/${lower}`)
    if (tx.success && tx.data) {
      return ok({ type: 'transaction', query: lower, data: tx.data, view: { name: 'tx', params: { hash: tx.data.hash } } })
    }
    return notfound()
  }

  if (lower.startsWith('gndct') && lower.length >= 10) {
    const [contract, balance] = await Promise.all([
      nodeGet<import('@/lib/gnd-types').GndContract>(`/contract/${encodeURIComponent(q)}`),
      nodeGet<import('@/lib/gnd-types').GndWalletBalance>(`/wallet/${encodeURIComponent(q)}/balance`),
    ])
    if (contract.success && contract.data) {
      return ok({ type: 'contract', query: q, data: { contract: contract.data, balance: balance.data ?? null }, view: { name: 'contract', params: { address: contract.data.Address } } })
    }
  }

  if ((lower.startsWith('gnd') || lower.startsWith('gn_')) && lower.length >= 6) {
    const bal = await nodeGet<import('@/lib/gnd-types').GndWalletBalance>(`/wallet/${encodeURIComponent(q)}/balance`)
    if (bal.success && bal.data) {
      return ok({ type: 'address', query: q, data: bal.data, view: { name: 'address', params: { address: bal.data.address } } })
    }
  }

  if (lower === 'gnd_genesis') {
    const bal = await nodeGet<import('@/lib/gnd-types').GndWalletBalance>('/wallet/GND_GENESIS/balance')
    return ok({ type: 'address', query: 'GND_GENESIS', data: bal.data ?? { address: 'GND_GENESIS', balances: [] }, view: { name: 'address', params: { address: 'GND_GENESIS' } } })
  }

  return notfound()
}

/* ------------------------------------------------------------------ */
/* Proxy-mode helpers (Laravel REST scheme)                            */
/* ------------------------------------------------------------------ */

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

/* ------------------------------------------------------------------ */
/* Public API surface                                                  */
/* ------------------------------------------------------------------ */

const proxyApi = {
  overview: () => getJson<Envelope<OverviewData>>(endpoint('/overview')),
  metrics: () => getJson<Envelope<import('@/lib/gnd-types').GndMetrics>>(endpoint('/metrics')),
  metricsTransactions: () => getJson<Envelope<import('@/lib/gnd-types').GndMetrics['TransactionMetrics']>>(endpoint('/metrics/transactions')),
  metricsFees: () => getJson<Envelope<unknown>>(endpoint('/metrics/fees')),
  alerts: () => getJson<Envelope<unknown>>(endpoint('/alerts')),
  health: () => getJson<Envelope<import('@/lib/gnd-types').GndHealth>>(endpoint('/health')),
  block: (number: number | string) => getJson<Envelope<GndBlock>>(endpoint(`/block/${number}`)),
  blockLatest: () => getJson<Envelope<GndBlock>>(endpoint('/block/latest')),
  recentBlocks: (limit = 20, offset = 0) => getJson<Envelope<{ list: GndBlock[]; total: number; latestHeight: number }>>(`${endpoint('/recent-blocks')}?limit=${limit}&offset=${offset}`),
  transaction: (hash: string) => getJson<Envelope<GndTransaction>>(endpoint(`/transaction/${hash}`)),
  transactionsList: (limit = 20, offset = 0) => getJson<Envelope<GndTransactionsList>>(`${endpoint('/transactions/list')}?limit=${limit}&offset=${offset}`),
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
  search: (q: string) => getJson<Envelope<SearchResult>>(`${endpoint('/search')}?q=${encodeURIComponent(q)}`),
  network: () => getJson<Envelope<{ network: typeof import('@/lib/gnd-types').NETWORK_INFO; nativeCoins: typeof import('@/lib/gnd-types').NATIVE_COINS; nodeBaseUrl: string }>>(endpoint('/network')),
}

const nodeApi = {
  overview: nodeOverview,
  metrics: () => nodeGet<import('@/lib/gnd-types').GndMetrics>('/metrics'),
  metricsTransactions: () => nodeGet<import('@/lib/gnd-types').GndMetrics['TransactionMetrics']>('/metrics/transactions'),
  metricsFees: () => nodeGet<unknown>('/metrics/fees'),
  alerts: () => nodeGet<unknown>('/alerts'),
  health: () => nodeGet<import('@/lib/gnd-types').GndHealth>('/health'),
  block: (number: number | string) => nodeGet<GndBlock>(`/block/${number}`),
  blockLatest: () => nodeGet<GndBlock>('/block/latest'),
  recentBlocks: nodeRecentBlocks,
  transaction: (hash: string) => nodeGet<GndTransaction>(`/transaction/${hash}`),
  transactionsList: (limit = 20, offset = 0) => nodeGet<GndTransactionsList>(`/transactions/list?limit=${limit}&offset=${offset}`),
  mempool: () => nodeGet<import('@/lib/gnd-types').GndMempool>('/mempool'),
  walletBalance: (address: string) => nodeGet<import('@/lib/gnd-types').GndWalletBalance>(`/wallet/${encodeURIComponent(address)}/balance`),
  coinBalance: (symbol: string, owner: string) => nodeGet<import('@/lib/gnd-types').GndCoinBalance>(`/coin/${encodeURIComponent(symbol)}/balance/${encodeURIComponent(owner)}`),
  coinSupply: async (symbol: string): Promise<Envelope<import('@/lib/gnd-types').GndCoinSupply & { source: string }>> => {
    const sym = encodeURIComponent(symbol)
    const env = await nodeGet<import('@/lib/gnd-types').GndCoinSupply>(`/coin/${sym}/supply`)
    if (env.success && env.data) return ok({ ...env.data, source: 'node' })
    // Fallback to documented configuration (same as Laravel TokenController).
    const known = NATIVE_COINS.find((c) => c.symbol === symbol.toUpperCase())
    if (!known) return fail(`Unknown symbol: ${symbol}`, 400)
    return ok({
      symbol: known.symbol,
      name: known.name,
      decimals: known.decimals,
      total_supply: known.totalSupplyWei,
      circulating_supply: known.circulatingSupplyWei,
      source: 'config-doc',
    } as import('@/lib/gnd-types').GndCoinSupply & { source: string })
  },
  contract: (address: string) => nodeGet<import('@/lib/gnd-types').GndContract>(`/contract/${encodeURIComponent(address)}`),
  contractView: (address: string) => nodeGet<import('@/lib/gnd-types').GndContractView>(`/contract/${encodeURIComponent(address)}/view`),
  contractState: (address: string) => nodeGet<unknown>(`/contract/${encodeURIComponent(address)}/state`),
  tokenBalance: (address: string, owner: string) => nodeGet<import('@/lib/gnd-types').GndTokenBalance>(`/token/${encodeURIComponent(address)}/balance/${encodeURIComponent(owner)}`),
  search: (q: string) => nodeSearch(q),
  network: () => Promise.resolve(ok({
    network: NETWORK_INFO as NetworkInfo,
    nativeCoins: NATIVE_COINS as NativeCoins,
    nodeBaseUrl: API_BASE,
  })),
}

export const api = NODE_DIRECT ? nodeApi : proxyApi
