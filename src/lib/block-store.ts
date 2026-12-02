'use client'
import { useEffect } from 'react'
import { create } from 'zustand'
import { api } from '@/lib/api'
import { NETWORK_INFO } from '@/lib/gnd-types'

/** Target block interval — the progress bar and ticker are anchored to it. */
export const BLOCK_MS = NETWORK_INFO.blockTimeTargetMs

interface BlockTickerState {
  /** Height of the latest block seen by the ticker. */
  height: number | null
  /** Local timestamp (ms) when the current height was first observed. */
  blockSeenAt: number | null
  /** Last successful poll time — used for freshness indicators. */
  fetchedAt: number
  /** Increments every time a NEW block height is observed. */
  tick: number
  online: boolean
}

export const useBlockStore = create<BlockTickerState>(() => ({
  height: null,
  blockSeenAt: null,
  fetchedAt: 0,
  tick: 0,
  online: false,
}))

/**
 * Single app-wide block ticker. Mount once (in the root client view).
 * Polls the cheap `/block/latest` endpoint and bumps `tick` on every new
 * block height — data hooks subscribe to `tick` for event-driven refresh.
 */
export function useBlockTicker(pollMs = 4000) {
  useEffect(() => {
    let alive = true

    const poll = async () => {
      try {
        const res = await api.blockLatest()
        if (!alive) return
        const b = res.success ? res.data : undefined
        if (!b || typeof b.Height !== 'number') {
          useBlockStore.setState({ online: false })
          return
        }
        useBlockStore.setState((s) => {
          // First observation only establishes the baseline — it must not
          // trigger a refetch storm on mount.
          const isNew = s.height !== null && s.height !== b.Height
          return {
            height: b.Height,
            blockSeenAt: isNew ? Date.now() : s.blockSeenAt ?? Date.now(),
            fetchedAt: Date.now(),
            online: true,
            tick: isNew ? s.tick + 1 : s.tick,
          }
        })
      } catch {
        if (alive) useBlockStore.setState({ online: false })
      }
    }

    void poll()
    const timer = setInterval(() => void poll(), pollMs)
    return () => {
      alive = false
      clearInterval(timer)
    }
  }, [pollMs])
}
