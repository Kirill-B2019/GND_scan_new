'use client'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface PaginationProps {
  page: number
  totalPages: number
  onPage: (page: number) => void
  total?: number
  pageSize?: number
}

export function Pagination({ page, totalPages, onPage, total, pageSize }: PaginationProps) {
  totalPages = Math.max(1, totalPages)
  const from = total !== undefined && pageSize ? (page - 1) * pageSize + 1 : 0
  const to = total !== undefined && pageSize ? Math.min(page * pageSize, total) : 0
  return (
    <div className="flex items-center justify-between gap-3 pt-4">
      {total !== undefined ? (
        <span className="text-xs text-muted-foreground">
          {from}–{to} из {total.toLocaleString('ru-RU')}
        </span>
      ) : (
        <span className="text-xs text-muted-foreground">Стр. {page}</span>
      )}
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)} className="h-8 gap-1">
          <ChevronLeft className="h-4 w-4" /> Назад
        </Button>
        <span className="text-xs font-medium px-2">
          {page} / {totalPages}
        </span>
        <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => onPage(page + 1)} className="h-8 gap-1">
          Вперёд <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
