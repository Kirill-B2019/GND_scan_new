'use client'
import type { ReactNode } from 'react'
import { SearchX } from 'lucide-react'

export function EmptyState({
  title = 'Нет данных',
  description,
  action,
  icon,
}: {
  title?: string
  description?: ReactNode
  action?: ReactNode
  icon?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-14 px-4 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted/50 text-muted-foreground">
        {icon ?? <SearchX className="h-6 w-6" />}
      </div>
      <div>
        <p className="text-sm font-semibold text-foreground">{title}</p>
        {description && <p className="mt-1 text-xs text-muted-foreground max-w-md">{description}</p>}
      </div>
      {action}
    </div>
  )
}
