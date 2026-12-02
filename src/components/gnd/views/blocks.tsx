'use client'
import { useState } from 'react'
import { Blocks, Search } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Pagination } from '@/components/gnd/pagination'
import { TableSkeleton } from '@/components/gnd/skeletons'
import { EmptyState } from '@/components/gnd/empty-state'
import { ConsensusBadge } from '@/components/gnd/status-badge'
import { useRecentBlocks } from '@/lib/use-gnd-data'
import { useNav } from '@/lib/nav-store'
import { fmtInt, timeAgo, fmtDate } from '@/lib/format'
import { NETWORK_INFO, type GndBlock } from '@/lib/gnd-types'

const PAGE_SIZE = 20

function BlockRow({ block }: { block: GndBlock }) {
  const navigate = useNav((s) => s.navigate)
  return (
    <button onClick={() => navigate('block', { number: String(block.Height) })} className="grid w-full grid-cols-12 items-center gap-2 py-3 px-3 -mx-3 rounded-lg hover:bg-accent/60 transition-colors text-left text-sm">
      <div className="col-span-3 sm:col-span-2 flex items-center gap-2 min-w-0">
        <Blocks className="h-4 w-4 text-lime shrink-0" />
        <span className="font-mono font-semibold text-lime truncate">#{block.Height}</span>
      </div>
      <div className="col-span-9 sm:col-span-3 min-w-0">
        <span className="hash-mono text-xs text-muted-foreground block truncate">{block.Hash}</span>
        <span className="hash-mono text-[10px] text-muted-foreground/70 hidden sm:block truncate">prev {block.PrevHash.slice(0, 14)}…</span>
      </div>
      <div className="col-span-4 sm:col-span-2 flex items-center gap-1.5"><ConsensusBadge consensus={block.Consensus} /></div>
      <div className="col-span-4 sm:col-span-2 text-muted-foreground"><div>{fmtInt(block.TxCount)} tx</div><div className="text-[11px]">{fmtInt(block.GasUsed)} gas</div></div>
      <div className="col-span-4 sm:col-span-2 text-right text-xs text-muted-foreground"><div>{timeAgo(block.Timestamp)}</div><div className="text-[11px] hidden sm:block">{fmtDate(block.Timestamp)}</div></div>
      <div className="col-span-1 hidden sm:flex justify-end"><span className="font-mono text-[11px] text-lime">{block.IsFinalized ? '✓' : '…'}</span></div>
    </button>
  )
}

export function BlocksView() {
  const [page, setPage] = useState(1)
  const offset = (page - 1) * PAGE_SIZE
  const { data, loading } = useRecentBlocks(PAGE_SIZE, offset, 120_000, page === 1)
  const total = data?.total ?? 0
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-2xl font-extrabold tracking-tight">Блоки</h1><p className="mt-1 text-sm text-muted-foreground">Всего {fmtInt(total)} блоков в сети {NETWORK_INFO.networkId}. Время блока ~{NETWORK_INFO.blockTime}.</p></div>
      </header>
      <Card className="bg-card border-border">
        <CardHeader className="pb-2"><CardTitle className="text-sm font-semibold flex items-center gap-2"><Blocks className="h-4 w-4 text-lime" /> Список блоков</CardTitle></CardHeader>
        <CardContent>
          {loading && !data ? <TableSkeleton rows={10} /> : data && data.list.length > 0 ? (
            <>
              <div className="hidden sm:grid grid-cols-12 gap-2 px-3 pb-2 border-b border-border text-[10px] uppercase tracking-wide text-muted-foreground">
                <div className="col-span-2">Блок</div><div className="col-span-3">Хэш</div><div className="col-span-2">Консенсус</div><div className="col-span-2">Транзакции</div><div className="col-span-2 text-right">Время</div><div className="col-span-1 text-right">Фин.</div>
              </div>
              <div className="divide-y divide-border">{data.list.map((b) => <BlockRow key={b.Height} block={b} />)}</div>
              <Pagination page={page} totalPages={totalPages} onPage={setPage} total={total} pageSize={PAGE_SIZE} />
            </>
          ) : <EmptyState title="Блоки не найдены" description="Нода временно недоступна или в сети нет блоков." icon={<Search className="h-6 w-6" />} />}
        </CardContent>
      </Card>
    </div>
  )
}
