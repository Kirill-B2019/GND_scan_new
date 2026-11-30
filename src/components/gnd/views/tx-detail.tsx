'use client'
import { useState } from 'react'
import { ArrowLeft, ArrowRight, Activity, FileCode } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { DetailRow, DetailCard } from '@/components/gnd/detail-row'
import { CopyButton } from '@/components/gnd/copy-button'
import { EmptyState } from '@/components/gnd/empty-state'
import { StatusBadge } from '@/components/gnd/status-badge'
import { TableSkeleton } from '@/components/gnd/skeletons'
import { useTransaction } from '@/lib/use-gnd-data'
import { useNav } from '@/lib/nav-store'
import { fmtInt, fmtDate, timeAgo, fmtCoin, weiToCoin, txTypeLabel } from '@/lib/format'

function AddressLink({ value }: { value: string }) {
  const navigate = useNav((s) => s.navigate)
  if (!value) return <span className="text-muted-foreground">—</span>
  return (
    <span className="flex items-center gap-1.5 min-w-0">
      <button onClick={() => navigate('address', { address: value })} className="hash-mono text-lime hover:underline break-all text-left">{value}</button>
      <CopyButton value={value} className="shrink-0" />
    </span>
  )
}

export function TransactionDetailView({ hash }: { hash: string }) {
  const { data: tx, loading, error } = useTransaction(hash)
  const [tab, setTab] = useState('overview')

  if (loading && !tx) {
    return (
      <div className="space-y-5">
        <BackLink />
        <Card className="bg-card border-border"><CardContent><TableSkeleton rows={10} /></CardContent></Card>
      </div>
    )
  }
  if (error || !tx) {
    return (
      <div className="space-y-5">
        <BackLink />
        <EmptyState title="Транзакция не найдена" description={error ?? `Транзакция ${hash} не существует или недоступна.`} />
      </div>
    )
  }

  const isContract = tx.type === 'contract_call' || tx.type === 'contract_deploy'
  const payloadText = tx.payload ? (tryParseHex(tx.payload) || tx.payload) : ''

  return (
    <div className="space-y-5">
      <BackLink />
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2.5">
            <Activity className="h-6 w-6 text-teal" /> Транзакция
          </h1>
          <p className="mt-1.5 text-xs text-muted-foreground hash-mono break-all max-w-2xl">{tx.hash}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs px-1.5 py-0.5 rounded bg-muted/50 text-muted-foreground">{txTypeLabel(tx.type)}</span>
          <StatusBadge status={tx.status} />
        </div>
      </header>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="bg-card border border-border">
          <TabsTrigger value="overview" className="data-[state=active]:text-lime">Обзор</TabsTrigger>
          <TabsTrigger value="details" className="data-[state=active]:text-lime">Детали</TabsTrigger>
          <TabsTrigger value="raw" className="data-[state=active]:text-lime">Данные (payload)</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-4">
          <div className="grid gap-4 lg:grid-cols-3">
            <DetailCard title="Перевод" className="lg:col-span-2">
              <DetailRow label="От" copyValue={<CopyButton value={tx.sender} />}><AddressLink value={tx.sender} /></DetailRow>
              <div className="py-3 pl-1 text-muted-foreground flex items-center gap-1.5"><ArrowRight className="h-4 w-4 text-lime" /></div>
              <DetailRow label="Кому" copyValue={<CopyButton value={tx.recipient} />}><AddressLink value={tx.recipient} /></DetailRow>
              <DetailRow label="Сумма" mono>{fmtCoin(tx.value, tx.symbol || 'GND', 18)}</DetailRow>
              <DetailRow label="Комиссия" mono>{fmtCoin(tx.fee, 'GND', 18)}</DetailRow>
              <DetailRow label="Токен">{tx.symbol || 'GND'}</DetailRow>
            </DetailCard>

            <DetailCard title="Статус">
              <DetailRow label="Статус"><StatusBadge status={tx.status} /></DetailRow>
              <DetailRow label="Блок">
                {tx.block_number !== undefined ? (
                  <button onClick={() => useNav.getState().navigate('block', { number: String(tx.block_number) })} className="text-lime hover:underline font-mono">#{tx.block_number}</button>
                ) : '—'}
              </DetailRow>
              <DetailRow label="Nonce" mono>{fmtInt(tx.nonce)}</DetailRow>
              <DetailRow label="Верифицирована">{tx.is_verified ? 'Да' : 'Нет'}</DetailRow>
              <DetailRow label="Время">{fmtDate(tx.timestamp)}</DetailRow>
              <DetailRow label="Возраст">{timeAgo(tx.timestamp)}</DetailRow>
            </DetailCard>
          </div>
        </TabsContent>

        <TabsContent value="details" className="mt-4">
          <div className="grid gap-4 lg:grid-cols-3">
            <DetailCard title="Газ и подпись" className="lg:col-span-2">
              <DetailRow label="Gas Limit" mono>{fmtInt(tx.gas_limit)}</DetailRow>
              <DetailRow label="Gas Price" mono>{String(tx.gas_price)}</DetailRow>
              <DetailRow label="Тип" mono>{txTypeLabel(tx.type)}</DetailRow>
              {isContract && <DetailRow label="ID контракта" mono>{tx.contract_id ?? '—'}</DetailRow>}
              <DetailRow label="Подпись" copyValue={<CopyButton value={tx.signature} />}>{tx.signature || '—'}</DetailRow>
              {tx.sender_public_key && <DetailRow label="Публ. ключ" copyValue={<CopyButton value={tx.sender_public_key} />}>{tx.sender_public_key}</DetailRow>}
            </DetailCard>
            <DetailCard title="Прочее">
              <DetailRow label="ID (внутр.)" mono>{String(tx.id ?? '—')}</DetailRow>
              <DetailRow label="Block ID" mono>{fmtInt(tx.block_id)}</DetailRow>
              <DetailRow label="Data" mono>{tx.data || '—'}</DetailRow>
            </DetailCard>
          </div>
        </TabsContent>

        <TabsContent value="raw" className="mt-4">
          <Card className="bg-card border-border">
            <CardContent className="pt-5">
              {payloadText ? (
                <pre className="hash-mono text-xs text-foreground bg-muted/30 rounded-lg p-4 overflow-x-auto max-h-96 overflow-y-auto">{payloadText}</pre>
              ) : (
                <EmptyState title="Payload пуст" description="У этой транзакции нет полезной нагрузки (data/payload)." icon={<FileCode className="h-6 w-6" />} />
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function BackLink() {
  const navigate = useNav((s) => s.navigate)
  return (
    <button onClick={() => navigate('transactions')} className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-lime transition-colors">
      <ArrowLeft className="h-3.5 w-3.5" /> К списку транзакций
    </button>
  )
}

function tryParseHex(hex: string): string | null {
  try {
    if (!hex || hex === '0x') return ''
    let h = hex
    if (h.startsWith('0x')) h = h.slice(2)
    if (!/^[0-9a-fA-F]+$/.test(h) || h.length % 2 !== 0) return null
    const bytes = h.match(/.{2}/g)!.map((b) => parseInt(b, 16))
    const text = new TextDecoder('utf-8', { fatal: false }).decode(new Uint8Array(bytes))
    const printable = text.replace(/[^\x20-\x7E\u0400-\u04FF\u2000-\u206F]/g, '')
    return printable.length > 0 ? text : null
  } catch {
    return null
  }
}
