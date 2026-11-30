'use client'
import { useTheme } from 'next-themes'
import { Moon, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  // next-themes mounted guard — required to avoid hydration mismatch.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), [])

  const isDark = mounted && theme === 'dark'
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={isDark ? 'Включить светлую тему' : 'Включить тёмную тему'}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className="h-9 w-9 rounded-lg border border-border bg-card/60 hover:bg-accent"
    >
      {mounted ? (
        isDark ? (
          <Sun className="h-4 w-4 text-lime" />
        ) : (
          <Moon className="h-4 w-4 text-foreground" />
        )
      ) : (
        <Sun className="h-4 w-4" />
      )}
    </Button>
  )
}
