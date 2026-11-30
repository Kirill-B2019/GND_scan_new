'use client'
import { Skeleton } from '@/components/ui/skeleton'

export function RowSkeleton() {
  return (
    <div className="flex items-center justify-between gap-3 py-3.5">
      <Skeleton className="h-4 w-24 rounded" />
      <Skeleton className="h-4 w-32 rounded" />
    </div>
  )
}

export function TableSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div className="divide-y divide-border">
      {Array.from({ length: rows }).map((_, i) => (
        <RowSkeleton key={i} />
      ))}
    </div>
  )
}

export function StatCardSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-card p-4 sm:p-5">
      <Skeleton className="h-3 w-20 rounded mb-3" />
      <Skeleton className="h-7 w-24 rounded" />
    </div>
  )
}

export function ChartSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <Skeleton className="h-4 w-32 rounded mb-4" />
      <Skeleton className="h-48 w-full rounded" />
    </div>
  )
}
