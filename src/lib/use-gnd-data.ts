'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from '@/lib/api'

interface State<T> {
  data: T | null
  loading: boolean
  error: string | null
  refresh: () => void
}

/** Generic polling hook for the explorer's own proxy API. */
function useGnd<T>(
  fetcher: (signal: AbortSignal) => Promise<{ success: boolean; data?: T; error?: string }>,
  deps: unknown[],
  opts: { pollMs?: number; enabled?: boolean } = {},
): State<T> {
  const { pollMs = 0, enabled = true } = opts
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [tick, setTick] = useState(0)
  const abortRef = useRef<AbortController | null>(null)
  const fetcherRef = useRef(fetcher)
  useEffect(() => { fetcherRef.current = fetcher })

  const depsKey = enabled ? deps.map((d) => String(d)).join('|') : '__disabled__'
  const [prevKey, setPrevKey] = useState(depsKey)
  if (depsKey !== prevKey) { setPrevKey(depsKey); setLoading(true); setError(null) }

  const refresh = useCallback(() => setTick((t) => t + 1), [])

  useEffect(() => {
    if (!enabled) return
    const ac = new AbortController()
    abortRef.current = ac
    fetcherRef.current(ac.signal)
      .then((res) => {
        if (ac.signal.aborted) return
        if (res.success && res.data !== undefined) { setData(res.data); setError(null) }
        else setError(res.error ?? 'No data')
      })
      .catch((e) => { if (!ac.signal.aborted) setError(e instanceof Error ? e.message : 'Request failed') })
      .finally(() => { if (!ac.signal.aborted) setLoading(false) })

    let timer: ReturnType<typeof setInterval> | null = null
    if (pollMs > 0) timer = setInterval(() => setTick((t) => t + 1), pollMs)
    return () => { ac.abort(); if (timer) clearInterval(timer) }
  }, [tick, pollMs, enabled, ...deps])

  return { data, loading, error, refresh }
}

export type OverviewData = import('@/lib/api').OverviewData
export function useOverview(pollMs = 15000) { return useGnd<OverviewData>(() => api.overview(), [], { pollMs }) }
export function useMetrics(pollMs = 15000) { return useGnd<import('@/lib/gnd-types').GndMetrics>(() => api.metrics(), [], { pollMs }) }
export function useRecentBlocks(limit = 20, offset = 0, pollMs = 20000) {
  return useGnd<{ list: import('@/lib/gnd-types').GndBlock[]; total: number; latestHeight: number }>(() => api.recentBlocks(limit, offset), [limit, offset], { pollMs })
}
export function useBlock(number: number | string | null) {
  return useGnd<import('@/lib/gnd-types').GndBlock>(() => (number === null ? Promise.resolve({ success: false, error: 'no number' }) : api.block(number)), [number], { pollMs: 0, enabled: number !== null })
}
export function useTransactionsList(limit = 20, offset = 0, pollMs = 20000) {
  return useGnd<import('@/lib/gnd-types').GndTransactionsList>(() => api.transactionsList(limit, offset), [limit, offset], { pollMs })
}
export function useTransaction(hash: string | null) {
  return useGnd<import('@/lib/gnd-types').GndTransaction>(() => (hash ? api.transaction(hash) : Promise.resolve({ success: false, error: 'no hash' })), [hash], { pollMs: 0, enabled: Boolean(hash) })
}
export function useMempool(pollMs = 10000) { return useGnd<import('@/lib/gnd-types').GndMempool>(() => api.mempool(), [], { pollMs }) }
export function useWalletBalance(address: string | null) {
  return useGnd<import('@/lib/gnd-types').GndWalletBalance>(() => (address ? api.walletBalance(address) : Promise.resolve({ success: false, error: 'no address' })), [address], { pollMs: 0, enabled: Boolean(address) })
}
export function useContract(address: string | null) {
  return useGnd<import('@/lib/gnd-types').GndContract>(() => (address ? api.contract(address) : Promise.resolve({ success: false, error: 'no address' })), [address], { pollMs: 0, enabled: Boolean(address) })
}
export function useContractView(address: string | null) {
  return useGnd<import('@/lib/gnd-types').GndContractView>(() => (address ? api.contractView(address) : Promise.resolve({ success: false, error: 'no address' })), [address], { pollMs: 0, enabled: Boolean(address) })
}
export function useContractState(address: string | null) {
  return useGnd<unknown>(() => (address ? api.contractState(address) : Promise.resolve({ success: false, error: 'no address' })), [address], { pollMs: 0, enabled: Boolean(address) })
}
export function useCoinSupply(symbol: string) { return useGnd<import('@/lib/gnd-types').GndCoinSupply & { source: string }>(() => api.coinSupply(symbol), [symbol], { pollMs: 0 }) }
export function useSearch(q: string) { return useGnd<import('@/app/api/gnd/search/route').SearchResult>(() => api.search(q), [q], { pollMs: 0, enabled: q.trim().length > 0 }) }
export function useNetwork() {
  return useGnd<{ network: typeof import('@/lib/gnd-types').NETWORK_INFO; nativeCoins: typeof import('@/lib/gnd-types').NATIVE_COINS; nodeBaseUrl: string }>(() => api.network(), [], { pollMs: 0 })
}
