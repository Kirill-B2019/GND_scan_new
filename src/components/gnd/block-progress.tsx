'use client'
import { useEffect, useState } from 'react'
import { BLOCK_MS, useBlockStore } from '@/lib/block-store'

/**
 * Thin progress bar under the header showing time until the next block.
 * Anchored to the local observation time of the latest block height, so it
 * is immune to clock skew between the node and the browser.
 */
export function BlockProgress() {
  const blockSeenAt = useBlockStore((s) => s.blockSeenAt)
  const height = useBlockStore((s) => s.height)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 200)
    return () => clearInterval(timer)
  }, [])

  if (!blockSeenAt) {
    return <div className="h-1 w-full bg-border/40" aria-hidden="true" />
  }

  const elapsed = now - blockSeenAt
  const pct = Math.min(100, Math.max(0, (elapsed / BLOCK_MS) * 100))
  const secsLeft = Math.max(0, Math.ceil((BLOCK_MS - elapsed) / 1000))

  return (
    <div
      className="relative h-1 w-full bg-border/40"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct)}
      aria-label={`Прогресс до следующего блока #${(height ?? 0) + 1}`}
      title={secsLeft > 0 ? `Блок #${(height ?? 0) + 1} через ~${secsLeft} сек` : 'Ожидание нового блока…'}
    >
      <div
        className="h-full bg-lime shadow-[0_0_8px_rgba(163,230,53,0.55)]"
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}
