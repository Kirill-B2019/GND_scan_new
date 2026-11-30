'use client'
import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { Logo } from './logo'
import { SearchBar } from './search-bar'
import { ThemeToggle } from './theme-toggle'
import { useNav, type ViewName } from '@/lib/nav-store'
import { NETWORK_INFO } from '@/lib/gnd-types'
import { Button } from '@/components/ui/button'

const NAV_ITEMS: { label: string; view: ViewName }[] = [
  { label: 'Главная', view: 'dashboard' },
  { label: 'Блоки', view: 'blocks' },
  { label: 'Транзакции', view: 'transactions' },
  { label: 'Токены', view: 'tokens' },
  { label: 'Метрики', view: 'metrics' },
]

function NavLink({ label, view }: { label: string; view: ViewName }) {
  const current = useNav((s) => s.view)
  const navigate = useNav((s) => s.navigate)
  const active = current === view || (view === 'blocks' && current === 'block') || (view === 'transactions' && current === 'tx')
  return (
    <button
      onClick={() => navigate(view)}
      aria-current={active ? 'page' : undefined}
      className={`relative px-3 py-2 text-sm font-medium rounded-md transition-colors ${
        active ? 'text-lime' : 'text-muted-foreground hover:text-foreground hover:bg-accent'
      }`}
    >
      {label}
      {active && <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-lime" />}
    </button>
  )
}

export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const navigate = useNav((s) => s.navigate)
  const view = useNav((s) => s.view)

  const [prevView, setPrevView] = useState(view)
  if (view !== prevView) {
    setPrevView(view)
    if (mobileOpen) setMobileOpen(false)
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`sticky top-0 z-40 w-full border-b border-border transition-colors ${
        scrolled ? 'bg-background/85 backdrop-blur-xl' : 'bg-background/40 backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1503px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Logo />
        <nav className="ml-2 hidden md:flex items-center gap-0.5" aria-label="Основная навигация">
          {NAV_ITEMS.map((it) => <NavLink key={it.view} {...it} />)}
        </nav>
        <div className="ml-auto hidden lg:block w-[380px]">
          <SearchBar />
        </div>
        <div className="ml-auto lg:ml-2 flex items-center gap-2">
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden h-9 w-9 rounded-lg border border-border"
            aria-label={mobileOpen ? 'Закрыть меню' : 'Открыть меню'}
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-background/95 backdrop-blur-xl">
          <div className="mx-auto max-w-[1503px] px-4 py-3 space-y-3">
            <SearchBar />
            <nav className="grid grid-cols-2 gap-1.5" aria-label="Мобильная навигация">
              {NAV_ITEMS.map((it) => (
                <button
                  key={it.view}
                  onClick={() => navigate(it.view)}
                  className="px-3 py-2.5 text-sm font-medium rounded-md text-foreground hover:bg-accent text-left"
                >
                  {it.label}
                </button>
              ))}
            </nav>
            <div className="pt-2 text-[11px] text-muted-foreground border-t border-border">
              {NETWORK_INFO.name} · {NETWORK_INFO.networkId} · chain_id {NETWORK_INFO.chainId}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
