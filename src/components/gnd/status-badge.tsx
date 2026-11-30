'use client'
import { CheckCircle2, Clock, XCircle, MinusCircle } from 'lucide-react'
import { statusTone } from '@/lib/format'

export function StatusBadge({ status }: { status?: string | null }) {
  const tone = statusTone(status)
  const map = {
    success: { icon: CheckCircle2, cls: 'text-success bg-success/10 border-success/30', label: status || 'Подтверждено' },
    pending: { icon: Clock, cls: 'text-warning bg-warning/10 border-warning/30', label: status || 'В ожидании' },
    failed: { icon: XCircle, cls: 'text-destructive bg-destructive/10 border-destructive/30', label: status || 'Ошибка' },
    neutral: { icon: MinusCircle, cls: 'text-muted-foreground bg-muted/40 border-border', label: status || '—' },
  } as const
  const { icon: Icon, cls, label } = map[tone]
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${cls}`}>
      <Icon className="h-3 w-3" />
      <span className="capitalize">{label}</span>
    </span>
  )
}

export function ConsensusBadge({ consensus }: { consensus?: string | null }) {
  const c = (consensus || '').toLowerCase()
  const isPoa = c === 'poa'
  const isPos = c === 'pos'
  const cls = isPoa
    ? 'text-teal bg-teal/10 border-teal/30'
    : isPos
      ? 'text-violet bg-violet/10 border-violet/30'
      : 'text-muted-foreground bg-muted/40 border-border'
  return (
    <span className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${cls}`}>
      {c || '—'}
    </span>
  )
}
