'use client'
import { useEffect } from 'react'
import { Search, Hash, Blocks, User, FileCode } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { EmptyState } from '@/components/gnd/empty-state'
import { TableSkeleton } from '@/components/gnd/skeletons'
import { useSearch } from '@/lib/use-gnd-data'
import { useNav } from '@/lib/nav-store'
import type { SearchResult } from '@/app/api/gnd/search/route'

const TYPE_META: Record<SearchResult['type'], { label: string; icon: React.ReactNode; tone: string }> = {
  block: { label: 'Блок', icon: <Blocks className="h-4 w-4" />, tone: 'text-lime' },
  transaction: { label: 'Транзакция', icon: <Hash className="h-4 w-4" />, tone: 'text-teal' },
  address: { label: 'Адрес', icon: <User className="h-4 w-4" />, tone: 'text-violet' },
  contract: { label: 'Контракт', icon: <FileCode className="h-4 w-4" />, tone: 'text-amber' },
  notfound: { label: 'Не найдено', icon: <Search className="h-4 w-4" />, tone: 'text-muted-foreground' },
}

export function SearchView({ query }: { query: string }) {
  const { data, loading } = useSearch(query)
  const navigate = useNav((s) => s.navigate)

  useEffect(() => {
    if (data && data.type !== 'notfound') {
      // @ts-expect-error dynamic view name
      navigate(data.view.name, data.view.params)
    }
  }, [data])

  if (loading && !data) {
    return (
      <div className="space-y-5">
        <h1 className="text-2xl font-extrabold tracking-tight">Поиск</h1>
        <Card className="bg-card border-border"><CardContent><TableSkeleton rows={4} /></CardContent></Card>
      </div>
    )
  }

  if (!data || data.type === 'notfound') {
    return (
      <div className="space-y-5">
        <header>
          <h1 className="text-2xl font-extrabold tracking-tight">Поиск</h1>
          <p className="mt-1 text-sm text-muted-foreground">Запрос: <span className="hash-mono text-foreground">{query}</span></p>
        </header>
        <EmptyState
          title="Ничего не найдено"
          description={
            <>
              Не удалось найти блок, транзакцию, адрес или контракт по запросу «{query}».
              Попробуйте другой формат: номер блока (например, <span className="hash-mono text-lime">27940</span>),
              хэш транзакции (64 hex-символа), адрес кошелька (начинается с{' '}
              <span className="hash-mono text-lime">GND</span>) или адрес контракта (
              <span className="hash-mono text-lime">GNDct…</span>).
            </>
          }
          icon={<Search className="h-6 w-6" />}
        />
      </div>
    )
  }

  const meta = TYPE_META[data.type]
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight">Поиск</h1>
        <p className="mt-1 text-sm text-muted-foreground">Запрос: <span className="hash-mono text-foreground">{query}</span></p>
      </header>
      <Card className="bg-card border-border">
        <CardContent className="pt-5">
          <div className={`flex items-center gap-2 text-sm font-semibold ${meta.tone}`}>
            {meta.icon} Найдено: {meta.label}
          </div>
          <div className="mt-3 text-xs text-muted-foreground">Перенаправление на страницу результата…</div>
        </CardContent>
      </Card>
    </div>
  )
}
