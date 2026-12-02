'use client'
import { useState } from 'react'
import { Activity, ArrowRight } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Pagination } from '@/components/gnd/pagination'
import { TableSkeleton } from '@/components/gnd/skeletons'
import { EmptyState } from '@/components/gnd/empty-state'
import { StatusBadge } from '@/components/gnd/status-badge'
import { useTransactionsList } from '@/lib/use-gnd-data'
import { useNav } from '@/lib/nav-store'
import { fmtInt, timeAgo, weiToCoin, txTypeLabel, shortHash } from '@/lib/format'
import { NETWORK_INFO, type GndTransaction } from '@/lib/gnd-types'

const PAGE_SIZE = 20

function TxRow({ tx }: { tx: GndTransaction }) {
  const navigate = useNav((s) => s.navigate)
  return (
    <button onClick={() => navigate('tx', { hash: tx.hash })} className="grid w-full grid-cols-12 items-center gap-2 py-3 px-3 -mx-3 rounded-lg hover:bg-accent/60 transition-colors text-left text-sm">
      <div className="col-span-12 sm:col-span-4 min-w-0">
        <span className="hash-mono text-xs text-lime block truncate">{shortHash(tx.hash, 14, 10)}</span>
        <span className="text-[11px] text-muted-foreground">{timeAgo(tx.timestamp)}</span>
      </div>
      <div className="col-span-5 sm:col-span-3 min-w-0 flex items-center gap-1.5">
        <button onClick={(e) => { e.stopPropagation(); if (tx.sender) navigate('address', { address: tx.sender }) }} className="hash-mono text-xs text-muted-foreground hover:text-lime truncate">{tx.sender ? shortHash(tx.sender, 6, 4) : '—'}</button>
        <ArrowRight className="h-3 w-3 text-muted-foreground/60 shrink-0" />
        <button onClick={(e) => { e.stopPropagation(); if (tx.recipient) navigate('address', { address: tx.recipient }) }} className="hash-mono text-xs text-muted-foreground hover:text-lime truncate">{tx.recipient ? shortHash(tx.recipient, 6, 4) : '—'}</button>
      </div>
      <div className="col-span-3 sm:col-span-2 text-xs"><span className="inline-block px-1.5 py-0.5 rounded bg-muted/50 text-muted-foreground">{txTypeLabel(tx.type)}</span></div>
      <div className="col-span-2 sm:col-span-2 font-mono text-xs text-foreground">{weiToCoin(tx.value, 18, 2)} GND</div>
      <div className="col-span-2 sm:col-span-1 flex justify-start sm:justify-end"><StatusBadge status={tx.status} /></div>
    </button>
  )
}

export function TransactionsView() {
  const [page, setPage] = useState(1)
  const offset = (page - 1) * PAGE_SIZE
  const { data, loading } = useTransactionsList(PAGE_SIZE, offset, 120_000, page === 1)
  const total = data?.total ?? 0
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  return (
    <div className="space-y-5">
      <header><h1 className="text-2xl font-extrabold tracking-tight">Транзакции</h1><p className="mt-1 text-sm text-muted-foreground">Всего {fmtInt(total)} транзакций в сети {NETWORK_INFO.networkId}.</p></header>
      <Card className="bg-card border-border">
        <CardHeader className="pb-2"><CardTitle className="text-sm font-semibold flex items-center gap-2"><Activity className="h-4 w-4 text-teal" /> История транзакций</CardTitle></CardHeader>
        <CardContent>
          {loading && !data ? <TableSkeleton rows={10} /> : data && data.list.length > 0 ? (
            <>
              <div className="hidden sm:grid grid-cols-12 gap-2 px-3 pb-2 border-b border-border text-[10px] uppercase tracking-wide text-muted-foreground"><div className="col-span-4">Хэш</div><div className="col-span-3">От → Кому</div><div className="col-span-2">Тип</div><div className="col-span-2">Сумма</div><div className="col-span-1 text-right">Статус</div></div>
              <div className="divide-y divide-border">{data.list.map((tx) => <TxRow key={tx.hash} tx={tx} />)}</div>
              <Pagination page={page} totalPages={totalPages} onPage={setPage} total={total} pageSize={PAGE_SIZE} />
            </>
          ) : <EmptyState title="Транзакций нет" description="В сети ещё не было транзакций, или нода временно недоступна." />}
        </CardContent>
      </Card>
    </div>
  )
}
