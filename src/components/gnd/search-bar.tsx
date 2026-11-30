'use client'
import { useState, useCallback, useRef, useEffect } from 'react'
import { Search } from 'lucide-react'
import { useNav } from '@/lib/nav-store'
import { api } from '@/lib/api'

interface Suggestion {
  type: 'block' | 'transaction' | 'address' | 'contract'
  label: string
  sub: string
  view: string
  params: Record<string, string>
}

export function SearchBar({ compact = false }: { compact?: boolean }) {
  const [q, setQ] = useState('')
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const navigate = useNav((s) => s.navigate)
  const containerRef = useRef<HTMLDivElement>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const runSearch = useCallback(
    async (query: string) => {
      const term = query.trim()
      if (term.length < 2) {
        setSuggestions([])
        setLoading(false)
        return
      }
      setLoading(true)
      const res = await api.search(term)
      setLoading(false)
      if (res.success && res.data) {
        const r = res.data
        if (r.type === 'block' && r.data) {
          const b = r.data as { Height: number; Hash: string; TxCount: number }
          setSuggestions([{ type: 'block', label: `Блок #${b.Height}`, sub: `${b.TxCount} транз.`, view: 'block', params: { number: String(b.Height) } }])
        } else if (r.type === 'transaction' && r.data) {
          const t = r.data as { hash: string; type: string }
          setSuggestions([{ type: 'transaction', label: `Транзакция ${t.hash.slice(0, 14)}…`, sub: t.type, view: 'tx', params: { hash: t.hash } }])
        } else if (r.type === 'address' && r.data) {
          const a = r.data as { address: string }
          setSuggestions([{ type: 'address', label: a.address, sub: 'Адрес кошелька', view: 'address', params: { address: a.address } }])
        } else if (r.type === 'contract' && r.data) {
          const c = (r.data as { contract: { Address: string; Name?: string } }).contract
          setSuggestions([{ type: 'contract', label: c.Name || c.Address, sub: 'Контракт', view: 'contract', params: { address: c.Address } }])
        } else {
          setSuggestions([])
        }
      } else {
        setSuggestions([])
      }
    },
    [],
  )

  const onChange = useCallback(
    (val: string) => {
      setQ(val)
      if (debounceRef.current) clearTimeout(debounceRef.current)
      debounceRef.current = setTimeout(() => runSearch(val), 220)
    },
    [runSearch],
  )

  const submit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault()
      const term = q.trim()
      if (!term) return
      setOpen(false)
      navigate('search', { q: term }, term)
    },
    [q, navigate],
  )

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  return (
    <div ref={containerRef} className="relative w-full">
      <form onSubmit={submit} className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          value={q}
          onChange={(e) => { onChange(e.target.value); setOpen(true) }}
          onFocus={() => setOpen(true)}
          placeholder="Адрес, хэш, номер блока…"
          aria-label="Поиск по сети ГАНИМЕД"
          className={`w-full rounded-lg border border-border bg-card/70 pl-10 pr-3 ${compact ? 'py-2 text-sm' : 'py-2.5 text-sm'} text-foreground placeholder:text-muted-foreground outline-none focus:border-lime/60 focus:ring-2 focus:ring-lime/25 transition-all`}
          autoComplete="off"
          spellCheck={false}
        />
      </form>
      {open && (suggestions.length > 0 || loading) && (
        <div className="absolute z-50 mt-2 w-full rounded-xl border border-border bg-popover shadow-2xl shadow-black/40 overflow-hidden">
          {loading && <div className="px-4 py-3 text-xs text-muted-foreground">Поиск…</div>}
          {!loading && suggestions.map((s, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                setOpen(false)
                setQ('')
                setSuggestions([])
                // @ts-expect-error dynamic view name
                navigate(s.view, s.params)
              }}
              className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-accent transition-colors"
            >
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-foreground">{s.label}</span>
                <span className="block truncate text-xs text-muted-foreground capitalize">{s.sub}</span>
              </span>
              <span className="shrink-0 text-[10px] uppercase tracking-wide text-lime">
                {s.type === 'block' ? 'блок' : s.type === 'transaction' ? 'транз.' : s.type === 'contract' ? 'контракт' : 'адрес'}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
