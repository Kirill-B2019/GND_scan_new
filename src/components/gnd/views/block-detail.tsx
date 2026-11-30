'use client'
import { ArrowLeft, Blocks, Hash, Activity } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DetailRow, DetailCard } from '@/components/gnd/detail-row'
import { CopyButton } from '@/components/gnd/copy-button'
import { EmptyState } from '@/components/gnd/empty-state'
import { ConsensusBadge, StatusBadge } from '@/components/gnd/status-badge'
import { TableSkeleton } from '@/components/gnd/skeletons'
import { useBlock } from '@/lib/use-gnd-data'
import { useNav } from '@/lib/nav-store'
import { fmtInt, fmtDate, timeAgo, fmtCoin, weiToCoin, txTypeLabel, shortHash } from '@/lib/format'
import { type GndTransaction } from '@/lib/gnd-types'

function TxRow({ tx }: { tx: GndTransaction }) {
  const navigate = useNav((s) => s.navigate)
  return (
    <button onClick={() => navigate('tx', { hash: tx.hash })} className="flex w-full items-center justify-between gap-3 py-3 px-2 -mx-2 rounded-lg hover:bg-accent/60 transition-colors text-left text-sm">
      <div className="flex items-center gap-2 min-w-0">
        <span className="font-mono text-xs text-muted-foreground">{shortHash(tx.hash, 10, 8)}</span>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <span className="hidden sm:inline text-xs px-1.5 py-0.5 rounded bg-muted/50 text-muted-foreground">{txTypeLabel(tx.type)}</span>
        <span className="font-mono text-xs text-foreground">{weiToCoin(tx.value, 18, 2)} GND</span>
        <StatusBadge status={tx.status} />
      </div>
    </button>
  )
}

export function BlockDetailView({ number }: { number: string }) {
  const { data: block, loading, error } = useBlock(number)

  if (loading && !block) {
    return (
      <div className="space-y-5">
        <BackLink />
        <Card className="bg-card border-border"><CardContent><TableSkeleton rows={10} /></CardContent></Card>
      </div>
    )
  }
  if (error || !block) {
    return (
      <div className="space-y-5">
        <BackLink />
        <EmptyState title="Блок не найден" description={error ?? `Блок #${number} не существует или недоступен.`} />
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <BackLink />
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2.5">
            <Blocks className="h-6 w-6 text-lime" /> Блок #{block.Height}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{fmtDate(block.Timestamp)} · {timeAgo(block.Timestamp)}</p>
        </div>
        <div className="flex items-center gap-2">
          <ConsensusBadge consensus={block.Consensus} />
          <StatusBadge status={block.IsFinalized ? 'finalized' : 'pending'} />
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-3">
        <DetailCard title="Обзор" className="lg:col-span-2">
          <DetailRow label="Высота" mono>{fmtInt(block.Height)}</DetailRow>
          <DetailRow label="Хэш блока" mono copyValue={<CopyButton value={block.Hash} />}>{block.Hash}</DetailRow>
          <DetailRow label="Родительский хэш" mono copyValue={<CopyButton value={block.PrevHash} />}>{block.PrevHash}</DetailRow>
          <DetailRow label="Merkle Root" mono>{block.MerkleRoot}</DetailRow>
          <DetailRow label="State Root" mono>{block.StateRoot || '—'}</DetailRow>
          <DetailRow label="Время">{fmtDate(block.Timestamp)}</DetailRow>
          <DetailRow label="Создан">{fmtDate(block.CreatedAt)}</DetailRow>
          <DetailRow label="Финализирован">{fmtDate(block.UpdatedAt)}</DetailRow>
          <DetailRow label="Майнер / Валидатор" mono copyValue={<CopyButton value={block.Miner} />}>
            <button onClick={() => useNav.getState().navigate('address', { address: block.Miner })} className="text-lime hover:underline">{block.Miner}</button>
          </DetailRow>
        </DetailCard>

        <DetailCard title="Тех. параметры">
          <DetailRow label="Консенсус">{block.Consensus.toUpperCase()}</DetailRow>
          <DetailRow label="Версия">{fmtInt(block.Version)}</DetailRow>
          <DetailRow label="Размер">{fmtInt(block.Size)} Б</DetailRow>
          <DetailRow label="Транзакций">{fmtInt(block.TxCount)}</DetailRow>
          <DetailRow label="Gas использовано">{fmtInt(block.GasUsed)}</DetailRow>
          <DetailRow label="Gas лимит">{fmtInt(block.GasLimit)}</DetailRow>
          <DetailRow label="Difficulty">{fmtInt(block.Difficulty)}</DetailRow>
          <DetailRow label="Nonce">{fmtInt(block.Nonce)}</DetailRow>
          <DetailRow label="Награда">{fmtCoin(String(block.Reward || 0), 'GND', 18)}</DetailRow>
        </DetailCard>
      </div>

      <Card className="bg-card border-border">
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-semibold flex items-center gap-2"><Activity className="h-4 w-4 text-teal" /> Транзакции в блоке</CardTitle>
          <span className="text-xs text-muted-foreground">{fmtInt(block.TxCount)} всего</span>
        </CardHeader>
        <CardContent>
          {block.Transactions && block.Transactions.length > 0 ? (
            <div className="divide-y divide-border">{block.Transactions.map((tx) => <TxRow key={tx.hash} tx={tx} />)}</div>
          ) : (
            <EmptyState title="В блоке нет транзакций" description="Этот блок не содержит транзакций — пустой блок консенсуса." icon={<Hash className="h-6 w-6" />} />
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function BackLink() {
  const navigate = useNav((s) => s.navigate)
  return (
    <button onClick={() => navigate('blocks')} className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-lime transition-colors">
      <ArrowLeft className="h-3.5 w-3.5" /> К списку блоков
    </button>
  )
}
