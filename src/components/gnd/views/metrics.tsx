'use client'
import { useMemo } from 'react'
import { Activity, Blocks, Cpu, Gauge, Network, Users, Coins, AlertTriangle, Timer, Database, Server } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DetailRow, DetailCard } from '@/components/gnd/detail-row'
import { StatCard } from '@/components/gnd/stat-card'
import { StatCardSkeleton } from '@/components/gnd/skeletons'
import { EmptyState } from '@/components/gnd/empty-state'
import { TxTypeDonut, FeeBars } from '@/components/gnd/charts'
import { useMetrics, useOverview } from '@/lib/use-gnd-data'
import { fmtInt, fmtFloat, nsToHuman, bytesHuman, fmtDate, txTypeLabel } from '@/lib/format'
import { NETWORK_INFO } from '@/lib/gnd-types'

export function MetricsView() {
  const { data: metrics, loading } = useMetrics(15000)
  const { data: overview } = useOverview(15000)

  const txTypeData = useMemo(() => {
    const tm = metrics?.TransactionMetrics.TypeMetrics ?? {}
    return Object.entries(tm).map(([name, v]) => ({ name: txTypeLabel(name), value: v.Count })).filter((d) => d.value > 0).sort((a, b) => b.value - a.value)
  }, [metrics])

  const feeData = useMemo(() => {
    const fd = metrics?.TransactionMetrics.FeeDistribution ?? {}
    const labels: Record<string, string> = { low: 'Низкая', medium: 'Средняя', high: 'Высокая' }
    return Object.entries(fd).map(([k, v]) => ({ name: labels[k] ?? k, value: v }))
  }, [metrics])

  const m = metrics

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Метрики сети</h1>
          <p className="mt-1 text-sm text-muted-foreground">{NETWORK_INFO.name} · {NETWORK_INFO.networkId} · chain_id {NETWORK_INFO.chainId}</p>
        </div>
        <div className="text-xs text-muted-foreground">
          {overview?.health && <span className="inline-flex items-center gap-1.5 rounded-full border border-success/40 bg-success/10 px-3 py-1 text-success"><Server className="h-3 w-3" /> {overview.health.status} · v{overview.health.version}</span>}
        </div>
      </header>

      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {loading && !m ? Array.from({ length: 6 }).map((_, i) => <StatCardSkeleton key={i} />) : (
          <>
            <StatCard label="Блоков" icon={<Blocks className="h-4 w-4" />} value={fmtInt(m?.BlockMetrics.TotalBlocks ?? 0)} sub={`${fmtFloat(m?.BlockMetrics.BlocksPerMinute ?? 0, 2)} /мин`} />
            <StatCard label="TPS" accent="teal" icon={<Gauge className="h-4 w-4" />} value={fmtFloat(m?.TransactionMetrics.TransactionsPerSecond ?? 0, 3)} sub={`${fmtFloat(m?.TransactionMetrics.TransactionsPerMinute ?? 0, 1)} tx/мин`} />
            <StatCard label="Всего транз." accent="violet" icon={<Activity className="h-4 w-4" />} value={fmtInt(m?.TransactionMetrics.TotalTransactions ?? 0)} sub={`Неудач: ${fmtInt(m?.TransactionMetrics.FailedTransactions ?? 0)}`} />
            <StatCard label="В ожидании" accent="amber" icon={<Timer className="h-4 w-4" />} value={fmtInt(m?.TransactionMetrics.PendingTransactions ?? 0)} sub={`за час: ${fmtInt(m?.TransactionMetrics.LastHourCount ?? 0)}`} />
            <StatCard label="Валидаторы" accent="rose" icon={<Users className="h-4 w-4" />} value={fmtInt(m?.ConsensusMetrics.ValidatorsCount ?? 0)} sub={`Активных: ${fmtInt(m?.ConsensusMetrics.ActiveValidators ?? 0)}`} />
            <StatCard label="Время блока" icon={<Timer className="h-4 w-4" />} value={nsToHuman(m?.BlockMetrics.AverageBlockTime ?? 0)} sub={`Цель: ${NETWORK_INFO.blockTime}`} />
          </>
        )}
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2 bg-card border-border">
          <CardHeader className="pb-2"><CardTitle className="text-sm font-semibold flex items-center gap-2"><Coins className="h-4 w-4 text-amber" /> Распределение комиссий</CardTitle></CardHeader>
          <CardContent>{loading && !m ? <div className="h-[180px] w-full rounded-lg bg-muted/30 animate-pulse" /> : feeData.length > 0 ? <FeeBars data={feeData} /> : <EmptyState title="Нет данных о комиссиях" />}</CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="pb-2"><CardTitle className="text-sm font-semibold">Типы транзакций</CardTitle></CardHeader>
          <CardContent>{loading && !m ? <div className="h-[240px] w-full rounded-lg bg-muted/30 animate-pulse" /> : txTypeData.length > 0 ? <TxTypeDonut data={txTypeData} /> : <EmptyState title="Нет транзакций" />}</CardContent>
        </Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <DetailCard title="Блоки и сеть">
          <DetailRow label="Всего блоков" mono>{fmtInt(m?.BlockMetrics.TotalBlocks ?? 0)}</DetailRow>
          <DetailRow label="Блоков в минуту" mono>{fmtFloat(m?.BlockMetrics.BlocksPerMinute ?? 0, 4)}</DetailRow>
          <DetailRow label="Среднее время блока" mono>{nsToHuman(m?.BlockMetrics.AverageBlockTime ?? 0)}</DetailRow>
          <DetailRow label="Последний блок">{m?.BlockMetrics.LastBlockTime ? fmtDate(m.BlockMetrics.LastBlockTime) : '—'}</DetailRow>
          <DetailRow label="Размер блока" mono>{fmtInt(m?.BlockMetrics.BlockSize ?? 0)} Б</DetailRow>
          <DetailRow label="Gas использовано" mono>{fmtInt(m?.BlockMetrics.GasUsed ?? 0)}</DetailRow>
          <DetailRow label="Gas лимит" mono>{fmtInt(m?.BlockMetrics.GasLimit ?? 0)}</DetailRow>
        </DetailCard>
        <DetailCard title="Транзакции">
          <DetailRow label="Всего транзакций" mono>{fmtInt(m?.TransactionMetrics.TotalTransactions ?? 0)}</DetailRow>
          <DetailRow label="TPS" mono>{fmtFloat(m?.TransactionMetrics.TransactionsPerSecond ?? 0, 4)}</DetailRow>
          <DetailRow label="В минуту" mono>{fmtFloat(m?.TransactionMetrics.TransactionsPerMinute ?? 0, 2)}</DetailRow>
          <DetailRow label="Ожидающих" mono>{fmtInt(m?.TransactionMetrics.PendingTransactions ?? 0)}</DetailRow>
          <DetailRow label="Неудачных" mono>{fmtInt(m?.TransactionMetrics.FailedTransactions ?? 0)}</DetailRow>
          <DetailRow label="Средняя комиссия" mono>{fmtFloat(m?.TransactionMetrics.AverageFee ?? 0, 4)} GND</DetailRow>
          <DetailRow label="Мин. комиссия" mono>{m?.TransactionMetrics.MinFee ?? '—'}</DetailRow>
          <DetailRow label="Макс. комиссия" mono>{m?.TransactionMetrics.MaxFee ?? '—'}</DetailRow>
          <DetailRow label="Сумма комиссий" mono>{fmtInt(m?.TransactionMetrics.TotalFee ?? 0)} GND</DetailRow>
          <DetailRow label="За последний час" mono>{fmtInt(m?.TransactionMetrics.LastHourCount ?? 0)}</DetailRow>
        </DetailCard>
        <DetailCard title="Сеть">
          <DetailRow label="Активных пиров" mono>{fmtInt(m?.NetworkMetrics.ActivePeers ?? 0)}</DetailRow>
          <DetailRow label="Задержка сети" mono>{fmtFloat(m?.NetworkMetrics.NetworkLatency ?? 0, 2)} мс</DetailRow>
          <DetailRow label="Запросов в минуту" mono>{fmtInt(m?.NetworkMetrics.RequestsPerMinute ?? 0)}</DetailRow>
          <DetailRow label="Получено" mono>{bytesHuman(m?.NetworkMetrics.BytesReceived ?? 0)}</DetailRow>
          <DetailRow label="Отправлено" mono>{bytesHuman(m?.NetworkMetrics.BytesSent ?? 0)}</DetailRow>
        </DetailCard>
        <DetailCard title="Производительность">
          <DetailRow label="CPU" mono>{fmtFloat(m?.PerformanceMetrics.CPUUsage ?? 0, 1)} %</DetailRow>
          <DetailRow label="Память" mono>{fmtFloat(m?.PerformanceMetrics.MemoryUsage ?? 0, 1)} %</DetailRow>
          <DetailRow label="Диск" mono>{fmtFloat(m?.PerformanceMetrics.DiskUsage ?? 0, 1)} %</DetailRow>
          <DetailRow label="Задержка БД" mono>{fmtFloat(m?.PerformanceMetrics.DatabaseLatency ?? 0, 2)} мс</DetailRow>
          <DetailRow label="Время отклика API" mono>{fmtFloat(m?.PerformanceMetrics.APIResponseTime ?? 0, 2)} мс</DetailRow>
        </DetailCard>
        <DetailCard title="Консенсус">
          <DetailRow label="Валидаторов" mono>{fmtInt(m?.ConsensusMetrics.ValidatorsCount ?? 0)}</DetailRow>
          <DetailRow label="Активных" mono>{fmtInt(m?.ConsensusMetrics.ActiveValidators ?? 0)}</DetailRow>
          <DetailRow label="Задержка консенсуса" mono>{fmtFloat(m?.ConsensusMetrics.ConsensusLatency ?? 0, 2)} мс</DetailRow>
          <DetailRow label="Пропущено блоков" mono>{fmtInt(m?.ConsensusMetrics.MissedBlocks ?? 0)}</DetailRow>
          <DetailRow label="Форков" mono>{fmtInt(m?.ConsensusMetrics.ForkCount ?? 0)}</DetailRow>
        </DetailCard>
        <DetailCard title="Оповещения">
          <DetailRow label="Порог высокой комиссии" mono>{fmtInt(m?.Alerts.HighFeeThreshold ?? 0)} GND</DetailRow>
          <DetailRow label="Порог низкой комиссии" mono>{m?.Alerts.LowFeeThreshold ?? '—'}</DetailRow>
          <DetailRow label="Порог задержки" mono>{fmtFloat(m?.Alerts.HighLatencyThreshold ?? 0, 1)} мс</DetailRow>
          <DetailRow label="Порог CPU" mono>{fmtFloat(m?.Alerts.HighCPUThreshold ?? 0, 1)} %</DetailRow>
          <DetailRow label="Порог памяти" mono>{fmtFloat(m?.Alerts.HighMemoryThreshold ?? 0, 1)} %</DetailRow>
        </DetailCard>
      </section>

      <section className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center gap-2 text-sm font-semibold mb-3"><AlertTriangle className="h-4 w-4 text-warning" /> История оповещений</div>
        {m?.Alerts.AlertHistory && Array.isArray(m.Alerts.AlertHistory) && m.Alerts.AlertHistory.length > 0 ? (
          <ul className="space-y-2 text-xs">{(m.Alerts.AlertHistory as unknown[]).map((a, i) => <li key={i} className="rounded-md bg-muted/30 px-3 py-2 hash-mono">{JSON.stringify(a)}</li>)}</ul>
        ) : <p className="text-xs text-muted-foreground">Оповещений нет. Сеть работает штатно.</p>}
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <Card className="bg-card border-border p-4">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground mb-2"><Database className="h-4 w-4 text-teal" /> Стандарт</div>
          <div className="font-mono font-semibold text-lime">{NETWORK_INFO.standard}</div>
          <div className="text-xs text-muted-foreground mt-1">ERC-20/721 совместимый + KYC + кросс-чейн</div>
        </Card>
        <Card className="bg-card border-border p-4">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground mb-2"><Cpu className="h-4 w-4 text-violet" /> Виртуальные машины</div>
          <div className="font-mono font-semibold text-foreground">{NETWORK_INFO.vms}</div>
          <div className="text-xs text-muted-foreground mt-1">Три VM в одной цепи</div>
        </Card>
        <Card className="bg-card border-border p-4">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground mb-2"><Network className="h-4 w-4 text-lime" /> Криптография</div>
          <div className="font-mono font-semibold text-foreground text-sm">{NETWORK_INFO.crypto}</div>
          <div className="text-xs text-muted-foreground mt-1">ГОСТ + secp256k1</div>
        </Card>
      </section>
    </div>
  )
}
