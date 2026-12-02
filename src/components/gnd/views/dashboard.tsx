'use client'
import { useMemo } from 'react'
import { Activity, Blocks, Coins, Gauge, Layers, Radio, Timer, Users, Wallet } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { StatCard } from '@/components/gnd/stat-card'
import { StatCardSkeleton, TableSkeleton } from '@/components/gnd/skeletons'
import { EmptyState } from '@/components/gnd/empty-state'
import { StatusBadge, ConsensusBadge } from '@/components/gnd/status-badge'
import { HashText } from '@/components/gnd/hash-text'
import { BlockTimeArea, FeeBars, TxTypeDonut } from '@/components/gnd/charts'
import { useOverview, useRecentBlocks, useCoinSupply, useMempool } from '@/lib/use-gnd-data'
import { useNav } from '@/lib/nav-store'
import { fmtInt, fmtFloat, fmtCoin, fmtDate, timeAgo, nsToHuman, weiToCoin, txTypeLabel, shortHash } from '@/lib/format'
import { NATIVE_COINS, NETWORK_INFO, type GndBlock, type GndTransaction } from '@/lib/gnd-types'

function RefreshBar({ loading, onRefresh }: { loading: boolean; onRefresh: () => void }) {
  return (
    <div className="flex items-center gap-2 text-xs text-muted-foreground">
      <span className="relative flex h-2 w-2">
        {!loading && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime opacity-60" />}
        <span className={`relative inline-flex h-2 w-2 rounded-full ${loading ? 'bg-muted-foreground' : 'bg-lime'}`} />
      </span>
      <span>{loading ? 'Обновление…' : 'В реальном времени'}</span>
      <button onClick={onRefresh} className="ml-1 rounded-md border border-border px-2 py-0.5 text-[11px] hover:bg-accent hover:text-lime transition-colors">Обновить</button>
    </div>
  )
}

function LatestBlockRow({ block }: { block: GndBlock }) {
  const navigate = useNav((s) => s.navigate)
  return (
    <button onClick={() => navigate('block', { number: String(block.Height) })} className="flex w-full items-center justify-between gap-3 py-3 px-2 -mx-2 rounded-lg hover:bg-accent/60 transition-colors text-left">
      <div className="flex items-center gap-2 min-w-0">
        <Blocks className="h-4 w-4 text-lime shrink-0" />
        <span className="font-mono font-semibold text-lime">#{block.Height}</span>
        <ConsensusBadge consensus={block.Consensus} />
      </div>
      <div className="flex items-center gap-3 text-xs text-muted-foreground shrink-0">
        <span className="hidden sm:inline">{fmtInt(block.TxCount)} tx</span>
        <span>{timeAgo(block.Timestamp)}</span>
      </div>
    </button>
  )
}

function LatestTxRow({ tx }: { tx: GndTransaction }) {
  const navigate = useNav((s) => s.navigate)
  return (
    <button onClick={() => navigate('tx', { hash: tx.hash })} className="flex w-full items-center justify-between gap-3 py-3 px-2 -mx-2 rounded-lg hover:bg-accent/60 transition-colors text-left">
      <div className="flex items-center gap-2 min-w-0">
        <span className="font-mono text-xs text-muted-foreground">{shortHash(tx.hash, 8, 6)}</span>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <span className="hidden sm:inline text-xs px-1.5 py-0.5 rounded bg-muted/50 text-muted-foreground">{txTypeLabel(tx.type)}</span>
        <span className="font-mono text-xs text-foreground">{weiToCoin(tx.value, 18, 2)} GND</span>
        <StatusBadge status={tx.status} />
      </div>
    </button>
  )
}

function TokenCard({ symbol }: { symbol: string }) {
  const coin = NATIVE_COINS.find((c) => c.symbol === symbol)!
  const { data, loading } = useCoinSupply(symbol)
  const circulating = data ? weiToCoin(data.circulating_supply, coin.decimals, 2) : '—'
  const total = data ? weiToCoin(data.total_supply, coin.decimals, 2) : '—'
  const accent = symbol === 'GND' ? 'text-lime' : 'text-violet'
  return (
    <Card className="bg-card border-border overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className={`flex h-9 w-9 items-center justify-center rounded-lg bg-muted/40 ${accent}`}><Coins className="h-4 w-4" /></span>
            <div>
              <CardTitle className="text-base font-bold">{coin.symbol}</CardTitle>
              <p className="text-xs text-muted-foreground">{coin.name}</p>
            </div>
          </div>
          <span className="text-[10px] uppercase tracking-wide text-muted-foreground">{coin.role}</span>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <div className="text-[10px] uppercase tracking-wide text-muted-foreground">Оборот</div>
            {loading ? <div className="h-5 w-20 rounded bg-muted/60 animate-pulse" /> : <div className={`font-mono font-semibold ${accent}`}>{fmtFloat(Number(circulating.replace(/\s/g, '').replace(',', '.') || 0, 2))}</div>}
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wide text-muted-foreground">Эмиссия</div>
            {loading ? <div className="h-5 w-20 rounded bg-muted/60 animate-pulse" /> : <div className="font-mono font-semibold text-foreground">{fmtFloat(Number(total.replace(/\s/g, '').replace(',', '.') || 0, 2))}</div>}
          </div>
        </div>
        <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-2 border-t border-border">
          <span>Decimals: {coin.decimals}</span>
          <span className="font-mono text-lime/80">{shortHash(coin.contractAddress, 8, 6)}</span>
        </div>
      </CardContent>
    </Card>
  )
}

export function DashboardView() {
  const { data, loading, refreshing, refresh } = useOverview()
  const blocksData = useRecentBlocks(24, 0)
  const mempoolData = useMempool(8000)
  const blockTimeSeries = useMemo(() => {
    const list = blocksData.data?.list ?? []
    const sorted = [...list].sort((a, b) => a.Height - b.Height)
    const out: { name: string; seconds: number }[] = []
    for (let i = 1; i < sorted.length; i++) {
      const dt = (new Date(sorted[i].Timestamp).getTime() - new Date(sorted[i - 1].Timestamp).getTime()) / 1000
      out.push({ name: `#${sorted[i].Height}`, seconds: Math.max(0, Number(dt.toFixed(2))) })
    }
    return out
  }, [blocksData.data])

  const txTypeData = useMemo(() => {
    const tm = data?.metrics?.TransactionMetrics.TypeMetrics ?? {}
    return Object.entries(tm).map(([name, v]) => ({ name: txTypeLabel(name), value: v.Count })).filter((d) => d.value > 0).sort((a, b) => b.value - a.value)
  }, [data])

  const feeData = useMemo(() => {
    const fd = data?.metrics?.TransactionMetrics.FeeDistribution ?? {}
    const labels: Record<string, string> = { low: 'Низкая', medium: 'Средняя', high: 'Высокая' }
    return Object.entries(fd).map(([k, v]) => ({ name: labels[k] ?? k, value: v }))
  }, [data])

  const m = data?.metrics
  const latest = data?.latestBlock
  const health = data?.health

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-2xl border border-border bg-card">
        <div className="absolute inset-0 grid-bg pointer-events-none opacity-70" aria-hidden="true" />
        <div className="relative px-5 sm:px-8 py-10 sm:py-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-lime">Гибридный блокчейн · {NETWORK_INFO.consensus}</div>
              <h1 className="mt-3 text-4xl sm:text-5xl font-extrabold tracking-tight text-foreground">ГАНИМЕД<span className="ml-3 text-xl sm:text-2xl font-light text-muted-foreground"> в экосистеме <span className="text-lime font-semibold">НЕКСУС</span></span></h1>
              <p className="mt-3 max-w-2xl text-sm sm:text-base text-muted-foreground leading-relaxed">Новый обозреватель сети: блоки, транзакции, адреса, контракты и токены GND/GANI в реальном времени. Только публичные REST-эндпоинты — без административных API и ключей.</p>
            </div>
            <RefreshBar loading={loading || refreshing} onRefresh={refresh} />
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-2 text-xs">
            {health && <span className="inline-flex items-center gap-1.5 rounded-full border border-success/40 bg-success/10 px-3 py-1 text-success"><Radio className="h-3 w-3" /> Статус: {health.status}</span>}
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-muted-foreground"><Layers className="h-3 w-3 text-lime" /> {NETWORK_INFO.networkId}</span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-muted-foreground">chain_id <span className="font-mono text-lime">{NETWORK_INFO.chainId}</span></span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-muted-foreground">v{health?.version ?? '1.0.0'}</span>
            {latest && <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-muted-foreground"><Timer className="h-3 w-3 text-teal" /> Финализирован {timeAgo(latest.UpdatedAt)}</span>}
          </div>
        </div>
      </section>

      <section>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {loading && !m ? Array.from({ length: 6 }).map((_, i) => <StatCardSkeleton key={i} />) : (
            <>
              <StatCard label="Блоков" icon={<Blocks className="h-4 w-4" />} value={fmtInt(m?.BlockMetrics.TotalBlocks ?? 0)} sub={`${fmtFloat(m?.BlockMetrics.BlocksPerMinute ?? 0, 2)} блок/мин`} />
              <StatCard label="Транзакций" icon={<Activity className="h-4 w-4" />} accent="teal" value={fmtInt(data?.totalTransactions ?? m?.TransactionMetrics.TotalTransactions ?? 0)} sub={`${fmtInt(m?.TransactionMetrics.PendingTransactions ?? 0)} в ожидании`} />
              <StatCard label="TPS" icon={<Gauge className="h-4 w-4" />} accent="violet" value={fmtFloat(m?.TransactionMetrics.TransactionsPerSecond ?? 0, 3)} sub={`${fmtFloat(m?.TransactionMetrics.TransactionsPerMinute ?? 0, 1)} tx/мин`} />
              <StatCard label="Средняя комиссия" icon={<Coins className="h-4 w-4" />} accent="amber" value={`${fmtFloat(m?.TransactionMetrics.AverageFee ?? 0, 4)} GND`} sub={`Сумма: ${fmtInt(m?.TransactionMetrics.TotalFee ?? 0)} GND`} />
              <StatCard label="Валидаторы" icon={<Users className="h-4 w-4" />} accent="rose" value={fmtInt(m?.ConsensusMetrics.ValidatorsCount ?? 0)} sub={`Активных: ${fmtInt(m?.ConsensusMetrics.ActiveValidators ?? 0)}`} />
              <StatCard label="Время блока" icon={<Timer className="h-4 w-4" />} value={nsToHuman(m?.BlockMetrics.AverageBlockTime ?? NETWORK_INFO.blockTimeTargetMs * 1e6)} sub={`Цель: ${NETWORK_INFO.blockTime}`} />
            </>
          )}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2 bg-card border-border">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold">Время между блоками</CardTitle>
            <span className="text-[11px] text-muted-foreground">последние {blockTimeSeries.length} интервалов</span>
          </CardHeader>
          <CardContent>
            {blocksData.loading && !blocksData.data ? <div className="h-[200px] w-full rounded-lg bg-muted/30 animate-pulse" /> : blockTimeSeries.length > 0 ? <BlockTimeArea data={blockTimeSeries} /> : <EmptyState title="Недостаточно данных" description="Требуется минимум 2 блока для построения графика." />}
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="pb-2"><CardTitle className="text-sm font-semibold">Типы транзакций</CardTitle></CardHeader>
          <CardContent>
            {loading && !m ? <div className="h-[240px] w-full rounded-lg bg-muted/30 animate-pulse" /> : txTypeData.length > 0 ? <TxTypeDonut data={txTypeData} /> : <EmptyState title="Нет транзакций" />}
          </CardContent>
        </Card>
      </section>

      <section>
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Токены экосистемы</h2>
        <div className="grid gap-4 sm:grid-cols-2"><TokenCard symbol="GND" /><TokenCard symbol="GANI" /></div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card className="bg-card border-border">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold flex items-center gap-2"><Blocks className="h-4 w-4 text-lime" /> Последние блоки</CardTitle>
            <button onClick={() => useNav.getState().navigate('blocks')} className="text-xs text-lime hover:underline">Все →</button>
          </CardHeader>
          <CardContent>
            {blocksData.loading && !blocksData.data ? <TableSkeleton rows={8} /> : blocksData.data && blocksData.data.list.length > 0 ? (
              <div className="divide-y divide-border">{blocksData.data.list.slice(0, 10).map((b) => <LatestBlockRow key={b.Height} block={b} />)}</div>
            ) : <EmptyState title="Блоки не найдены" />}
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold flex items-center gap-2"><Activity className="h-4 w-4 text-teal" /> Последние транзакции</CardTitle>
            <button onClick={() => useNav.getState().navigate('transactions')} className="text-xs text-lime hover:underline">Все →</button>
          </CardHeader>
          <CardContent>
            {loading && !data ? <TableSkeleton rows={6} /> : data && data.recentTransactions.length > 0 ? (
              <div className="divide-y divide-border">{data.recentTransactions.slice(0, 8).map((tx) => <LatestTxRow key={tx.hash} tx={tx} />)}</div>
            ) : <EmptyState title="Транзакций пока нет" description="Транзакции появятся, как только будут отправлены в сеть." />}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="bg-card border-border">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold flex items-center gap-2"><Wallet className="h-4 w-4 text-violet" /> Mempool</CardTitle>
            <span className="text-[11px] text-muted-foreground">ожидают подтверждения</span>
          </CardHeader>
          <CardContent>
            <div className="font-mono text-3xl font-bold text-foreground">{mempoolData.data ? fmtInt(mempoolData.data.size) : '—'}</div>
            <p className="mt-1 text-xs text-muted-foreground">транзакций в очереди</p>
            {(mempoolData.data?.pending_hashes?.length ?? 0) > 0 && (
              <div className="mt-3 space-y-1 max-h-32 overflow-y-auto">{mempoolData.data!.pending_hashes.slice(0, 5).map((h) => <div key={h} className="text-xs"><HashText value={h} head={14} tail={8} /></div>)}</div>
            )}
          </CardContent>
        </Card>
        <Card className="lg:col-span-2 bg-card border-border">
          <CardHeader className="pb-2"><CardTitle className="text-sm font-semibold flex items-center gap-2"><Gauge className="h-4 w-4 text-lime" /> Распределение комиссий</CardTitle></CardHeader>
          <CardContent>
            {loading && !m ? <div className="h-[180px] w-full rounded-lg bg-muted/30 animate-pulse" /> : feeData.length > 0 ? <FeeBars data={feeData} /> : <EmptyState title="Нет данных о комиссиях" />}
          </CardContent>
        </Card>
      </section>

      {latest && (
        <section className="text-center text-xs text-muted-foreground pt-2 pb-4">
          Последний блок #{latest.Height} · {fmtDate(latest.Timestamp)} · майнер <span className="font-mono text-lime">{shortHash(latest.Miner, 8, 6)}</span>
        </section>
      )}
    </div>
  )
}
