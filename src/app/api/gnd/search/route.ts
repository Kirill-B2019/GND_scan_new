import { NextResponse, type NextRequest } from 'next/server'
import { gndGet } from '@/lib/gnd'
import type { GndBlock, GndTransaction, GndWalletBalance, GndContract } from '@/lib/gnd-types'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export interface SearchResult {
  type: 'block' | 'transaction' | 'address' | 'contract' | 'notfound'
  query: string
  data: unknown
  view: { name: string; params?: Record<string, string> }
}

/** Smart search across the public GND API. */
export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get('q') ?? '').trim()
  if (!q) {
    return NextResponse.json({ success: false, error: 'Empty query' }, { status: 400 })
  }

  const lower = q.toLowerCase()

  if (/^\d+$/.test(q) && q.length <= 8) {
    const blk = await gndGet<GndBlock>(`/block/${q}`)
    if (blk.success && blk.data) {
      return NextResponse.json({ success: true, data: { type: 'block', query: q, data: blk.data, view: { name: 'block', params: { number: String(blk.data.Height) } } } satisfies SearchResult })
    }
  }

  if (/^[a-fA-F0-9]{64}$/.test(q)) {
    const tx = await gndGet<GndTransaction>(`/transaction/${lower}`)
    if (tx.success && tx.data) {
      return NextResponse.json({ success: true, data: { type: 'transaction', query: lower, data: tx.data, view: { name: 'tx', params: { hash: tx.data.hash } } } satisfies SearchResult })
    }
    return NextResponse.json({ success: true, data: { type: 'notfound', query: lower, data: null, view: { name: 'search' } } satisfies SearchResult })
  }

  if (lower.startsWith('gndct') && lower.length >= 10) {
    const [contract, balance] = await Promise.all([
      gndGet<GndContract>(`/contract/${q}`),
      gndGet<GndWalletBalance>(`/wallet/${q}/balance`),
    ])
    if (contract.success && contract.data) {
      return NextResponse.json({ success: true, data: { type: 'contract', query: q, data: { contract: contract.data, balance: balance.data }, view: { name: 'contract', params: { address: contract.data.Address } } } satisfies SearchResult })
    }
  }

  if ((lower.startsWith('gnd') || lower.startsWith('gn_')) && lower.length >= 6) {
    const bal = await gndGet<GndWalletBalance>(`/wallet/${q}/balance`)
    if (bal.success && bal.data) {
      return NextResponse.json({ success: true, data: { type: 'address', query: q, data: bal.data, view: { name: 'address', params: { address: bal.data.address } } } satisfies SearchResult })
    }
  }

  if (lower === 'gnd_genesis') {
    const bal = await gndGet<GndWalletBalance>(`/wallet/GND_GENESIS/balance`)
    return NextResponse.json({ success: true, data: { type: 'address', query: 'GND_GENESIS', data: bal.data ?? { address: 'GND_GENESIS', balances: [] }, view: { name: 'address', params: { address: 'GND_GENESIS' } } } satisfies SearchResult })
  }

  return NextResponse.json({ success: true, data: { type: 'notfound', query: q, data: null, view: { name: 'search' } } satisfies SearchResult })
}
