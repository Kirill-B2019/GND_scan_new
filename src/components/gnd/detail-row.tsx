'use client'
import type { ReactNode } from 'react'

export function DetailRow({
  label,
  children,
  copyValue,
  mono = false,
}: {
  label: string
  children: ReactNode
  copyValue?: ReactNode
  mono?: boolean
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 py-3 border-b border-border last:border-0">
      <div className="text-xs uppercase tracking-wide text-muted-foreground pt-0.5">{label}</div>
      <div className={`sm:col-span-2 min-w-0 text-sm ${mono ? 'hash-mono' : ''} text-foreground break-words`}>
        <div className="flex items-center gap-2 min-w-0">
          <span className="min-w-0 break-all">{children}</span>
          {copyValue}
        </div>
      </div>
    </div>
  )
}

export function DetailCard({
  title,
  children,
  actions,
}: {
  title: string
  children: ReactNode
  actions?: ReactNode
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-4 sm:p-5">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        {actions}
      </div>
      {children}
    </div>
  )
}
