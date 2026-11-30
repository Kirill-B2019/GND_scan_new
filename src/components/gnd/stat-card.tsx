'use client'
import type { ReactNode } from 'react'
import { Card } from '@/components/ui/card'

interface StatCardProps {
  label: string
  value: ReactNode
  sub?: ReactNode
  icon?: ReactNode
  accent?: 'lime' | 'teal' | 'violet' | 'amber' | 'rose' | 'muted'
  loading?: boolean
}

const accentMap = {
  lime: 'text-lime',
  teal: 'text-teal',
  violet: 'text-violet',
  amber: 'text-amber-400',
  rose: 'text-rose-400',
  muted: 'text-muted-foreground',
}

export function StatCard({ label, value, sub, icon, accent = 'lime', loading }: StatCardProps) {
  return (
    <Card className="relative overflow-hidden p-4 sm:p-5 bg-card border-border">
      <div className="flex items-start justify-between gap-2">
        <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          {label}
        </span>
        {icon && <span className={accentMap[accent]}>{icon}</span>}
      </div>
      <div className="mt-2.5">
        {loading ? (
          <div className="h-7 w-24 rounded-md bg-muted/60 animate-pulse" />
        ) : (
          <div className={`font-mono font-semibold text-2xl sm:text-[26px] leading-none tracking-tight ${accentMap[accent]} animate-fade-up`}>
            {value}
          </div>
        )}
      </div>
      {sub && <div className="mt-2 text-xs text-muted-foreground">{sub}</div>}
    </Card>
  )
}
