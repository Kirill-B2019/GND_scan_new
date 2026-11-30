import { NextResponse, type NextRequest } from 'next/server'
import { gndGet } from '@/lib/gnd'
import type { GndBlock } from '@/lib/gnd-types'

export const dynamic = 'force-dynamic'
export const revalidate = 0

/** Paginated recent blocks aggregator (node has no list-blocks endpoint). */
export async function GET(req: NextRequest) {
  const limit = Math.min(Math.max(parseInt(req.nextUrl.searchParams.get('limit') ?? '20', 10) || 20, 1), 50)
  const offsetParam = Math.max(parseInt(req.nextUrl.searchParams.get('offset') ?? '0', 10) || 0, 0)

  const latest = await gndGet<GndBlock>('/block/latest')
  if (!latest.success || !latest.data) {
    return NextResponse.json(
      { success: false, error: latest.error ?? 'Failed to fetch latest block' },
      { status: 502 },
    )
  }

  const latestHeight = latest.data.Height
  const start = latestHeight - offsetParam
  const end = Math.max(0, start - limit + 1)
  if (start < 0) {
    return NextResponse.json({ success: true, data: { list: [], total: latestHeight + 1, latestHeight } })
  }

  const heights: number[] = []
  for (let h = start; h >= end; h--) heights.push(h)

  const blocks = await Promise.all(heights.map((h) => gndGet<GndBlock>(`/block/${h}`)))
  const list = blocks.map((b) => b.data).filter((b): b is GndBlock => Boolean(b)).sort((a, b) => b.Height - a.Height)

  return NextResponse.json({ success: true, data: { list, total: latestHeight + 1, latestHeight } })
}
