import { NextResponse } from 'next/server'
import { NATIVE_COINS, NETWORK_INFO } from '@/lib/gnd-types'

export const dynamic = 'force-dynamic'
export const revalidate = 3600

/** Static network configuration (sandbox fallback for Laravel `/api/network`). */
export async function GET() {
  return NextResponse.json({
    success: true,
    data: {
      network: NETWORK_INFO,
      nativeCoins: NATIVE_COINS,
      nodeBaseUrl: NETWORK_INFO.apiBase,
    },
  })
}
