import { NextResponse } from 'next/server'
import { gndGet } from '@/lib/gnd'
import type { GndHealth, GndMetrics, GndBlock, GndTransactionsList, GndMempool } from '@/lib/gnd-types'

export const dynamic = 'force-dynamic'
export const revalidate = 0

/** Aggregated dashboard overview — one round-trip from the browser. */
export async function GET() {
  const [health, metrics, latestBlock, recentTxs, mempool] = await Promise.all([
    gndGet<GndHealth>('/health'),
    gndGet<GndMetrics>('/metrics'),
    gndGet<GndBlock>('/block/latest'),
    gndGet<GndTransactionsList>('/transactions/list?limit=8&offset=0'),
    gndGet<GndMempool>('/mempool'),
  ])

  return NextResponse.json({
    success: true,
    data: {
      health: health.data ?? null,
      metrics: metrics.data ?? null,
      latestBlock: latestBlock.data ?? null,
      recentTransactions: recentTxs.data?.list ?? [],
      totalTransactions: recentTxs.data?.total ?? 0,
      mempool: mempool.data ?? null,
      fetchedAt: new Date().toISOString(),
    },
  })
}
