'use client'
import { Check, Copy } from 'lucide-react'
import { useState, useCallback } from 'react'
import { toast } from 'sonner'

export function CopyButton({
  value,
  label = 'Скопировать',
  className = '',
}: {
  value: string
  label?: string
  className?: string
}) {
  const [copied, setCopied] = useState(false)

  const onCopy = useCallback(
    async (e: React.MouseEvent) => {
      e.stopPropagation()
      e.preventDefault()
      try {
        await navigator.clipboard.writeText(value)
        setCopied(true)
        toast.success('Скопировано')
        setTimeout(() => setCopied(false), 1400)
      } catch {
        toast.error('Не удалось скопировать')
      }
    },
    [value],
  )

  return (
    <button
      type="button"
      onClick={onCopy}
      aria-label={label}
      title={label}
      className={`inline-flex items-center justify-center h-7 w-7 rounded-md text-muted-foreground hover:text-lime hover:bg-accent transition-colors ${className}`}
    >
      {copied ? <Check className="h-3.5 w-3.5 text-lime" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  )
}
