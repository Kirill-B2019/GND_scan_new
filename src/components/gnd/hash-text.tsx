'use client'
import { useState } from 'react'
import { CopyButton } from './copy-button'
import { shortHash } from '@/lib/format'

interface HashTextProps {
  value: string | null | undefined
  head?: number
  tail?: number
  copyable?: boolean
  block?: boolean
  onClick?: () => void
  mono?: boolean
  className?: string
}

/** Compact hash/address display with hover-to-expand and optional copy. */
export function HashText({
  value,
  head = 10,
  tail = 6,
  copyable = true,
  block = false,
  onClick,
  mono = true,
  className = '',
}: HashTextProps) {
  const [hover, setHover] = useState(false)
  if (!value) return <span className="text-muted-foreground">—</span>

  const display = hover ? value : shortHash(value, head, tail)
  const Tag = onClick ? 'button' : 'span'
  return (
    <span className={`inline-flex items-center gap-1 min-w-0 ${className}`}>
      <Tag
        {...(onClick ? { onClick, type: 'button' as const } : {})}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        className={`min-w-0 truncate ${mono ? 'hash-mono' : ''} ${
          onClick
            ? 'text-lime hover:underline cursor-pointer text-left'
            : 'text-muted-foreground'
        } ${block ? 'block' : 'inline-block'}`}
        title={value}
      >
        {display}
      </Tag>
      {copyable && <CopyButton value={value} className="shrink-0" />}
    </span>
  )
}
