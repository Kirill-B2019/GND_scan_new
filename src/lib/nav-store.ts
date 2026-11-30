'use client'
import { create } from 'zustand'
import { useEffect } from 'react'

export type ViewName =
  | 'dashboard' | 'blocks' | 'block' | 'transactions' | 'tx'
  | 'address' | 'contract' | 'metrics' | 'tokens' | 'search'

export interface NavState {
  view: ViewName
  params: Record<string, string>
  query: string
  navId: number
  navigate: (view: ViewName, params?: Record<string, string>, query?: string) => void
  setSearchQuery: (q: string) => void
}

function parseHash(): Pick<NavState, 'view' | 'params' | 'query'> {
  const raw = window.location.hash.replace(/^#\/?/, '')
  if (!raw) return { view: 'dashboard', params: {}, query: '' }
  const [path, qs] = raw.split('?')
  const seg = path.split('/').filter(Boolean)
  const view = (seg[0] as ViewName) || 'dashboard'
  const params: Record<string, string> = {}
  if (seg.length > 1) {
    const keyMap: Record<string, string> = {
      block: 'number', tx: 'hash', address: 'address', contract: 'address',
    }
    const key = keyMap[view]
    if (key) params[key] = decodeURIComponent(seg[1])
  }
  if (qs) {
    for (const pair of qs.split('&')) {
      const [k, v] = pair.split('=')
      if (k) params[decodeURIComponent(k)] = decodeURIComponent(v ?? '')
    }
  }
  const query = params.q ?? ''
  return { view, params, query }
}

function buildHash(view: ViewName, params: Record<string, string>, query: string): string {
  let path = `/${view}`
  if (view === 'block' && params.number) path = `/block/${encodeURIComponent(params.number)}`
  else if (view === 'tx' && params.hash) path = `/tx/${encodeURIComponent(params.hash)}`
  else if (view === 'address' && params.address) path = `/address/${encodeURIComponent(params.address)}`
  else if (view === 'contract' && params.address) path = `/contract/${encodeURIComponent(params.address)}`
  const qParams = new URLSearchParams()
  if (query) qParams.set('q', query)
  Object.entries(params).forEach(([k, v]) => { if (['number', 'hash', 'address'].includes(k)) return; qParams.set(k, v) })
  const qs = qParams.toString()
  return `#${path}${qs ? `?${qs}` : ''}`
}

export const useNav = create<NavState>((set) => ({
  view: 'dashboard', params: {}, query: '', navId: 0,
  navigate: (view, params = {}, query) =>
    set((s) => {
      const nextQuery = query !== undefined ? query : s.query
      const hash = buildHash(view, params, nextQuery)
      if (typeof window !== 'undefined') window.location.hash = hash
      return { view, params, query: nextQuery, navId: s.navId + 1 }
    }),
  setSearchQuery: (q) => set({ query: q }),
}))

export function useHashSync() {
  useEffect(() => {
    const apply = () => {
      const { view, params, query } = parseHash()
      useNav.setState({ view, params, query, navId: useNav.getState().navId + 1 })
    }
    apply()
    window.addEventListener('hashchange', apply)
    return () => window.removeEventListener('hashchange', apply)
  }, [])
}

export function useScrollTopOnNav() {
  const navId = useNav((s) => s.navId)
  useEffect(() => {
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [navId])
}
