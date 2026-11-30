import { NextResponse, type NextRequest } from 'next/server'
import { gndGet } from '@/lib/gnd'
import { NATIVE_COINS, type GndCoinSupply } from '@/lib/gnd-types'

export const dynamic = 'force-dynamic'
export const revalidate = 60

/** Coin supply with graceful fallback to documented config values. */
export async function GET(req: NextRequest) {
  const symbol = (req.nextUrl.searchParams.get('symbol') ?? 'GND').toUpperCase()
  const known = NATIVE_COINS.find((c) => c.symbol === symbol)
  if (!known) {
    return NextResponse.json({ success: false, error: `Unknown symbol: ${symbol}` }, { status: 400 })
  }

  const upstream = await gndGet<GndCoinSupply>(`/coin/${symbol}/supply`)
  if (upstream.success && upstream.data) {
    return NextResponse.json({ success: true, data: { ...upstream.data, source: 'node' } })
  }

  return NextResponse.json({
    success: true,
    data: {
      symbol: known.symbol,
      name: known.name,
      decimals: known.decimals,
      total_supply: known.totalSupplyWei,
      circulating_supply: known.circulatingSupplyWei,
      source: 'config-doc',
    } satisfies GndCoinSupply & { source: string },
  })
}
