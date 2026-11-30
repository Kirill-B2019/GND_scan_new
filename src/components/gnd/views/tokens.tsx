'use client'
import { Coins, Shield, Vote, Flame, Lock, Crosshair } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CopyButton } from '@/components/gnd/copy-button'
import { EmptyState } from '@/components/gnd/empty-state'
import { useCoinSupply } from '@/lib/use-gnd-data'
import { useNav } from '@/lib/nav-store'
import { fmtFloat, shortHash } from '@/lib/format'
import { NATIVE_COINS } from '@/lib/gnd-types'

function weiTo(wei: string, decimals: number): string {
  const s = String(wei)
  if (!/^\d+$/.test(s)) return s
  const padded = s.padStart(decimals + 1, '0')
  const intPart = padded.slice(0, padded.length - decimals)
  const fracPart = padded.slice(padded.length - decimals).replace(/0+$/, '')
  return fracPart ? `${intPart}.${fracPart}` : intPart
}

function TokenDetailCard({ symbol }: { symbol: string }) {
  const coin = NATIVE_COINS.find((c) => c.symbol === symbol)!
  const { data, loading } = useCoinSupply(symbol)
  const navigate = useNav((s) => s.navigate)
  const accent = symbol === 'GND' ? 'text-lime' : 'text-violet'
  const ring = symbol === 'GND' ? 'border-lime/30' : 'border-violet/30'

  const totalNum = data ? fmtFloat(Number(weiTo(data.total_supply, coin.decimals)), 2) : '—'
  const circNum = data ? fmtFloat(Number(weiTo(data.circulating_supply, coin.decimals)), 2) : '—'
  const burned = data ? fmtFloat(Math.max(0, Number(weiTo(data.total_supply, coin.decimals)) - Number(weiTo(data.circulating_supply, coin.decimals))), 2) : '—'

  return (
    <Card className={`bg-card border ${ring} overflow-hidden`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className={`flex h-12 w-12 items-center justify-center rounded-xl bg-muted/40 ${accent}`}>{symbol === 'GND' ? <Coins className="h-6 w-6" /> : <Vote className="h-6 w-6" />}</span>
            <div><CardTitle className="text-lg font-extrabold">{coin.symbol}</CardTitle><p className="text-xs text-muted-foreground">{coin.name}</p></div>
          </div>
          <span className="text-[10px] uppercase tracking-wide text-muted-foreground">{coin.role}</span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <div>
            <div className="text-[10px] uppercase tracking-wide text-muted-foreground">Оборот</div>
            {loading ? <div className="h-6 w-16 rounded bg-muted/60 animate-pulse" /> : <div className={`font-mono font-bold text-lg ${accent}`}>{circNum}</div>}
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wide text-muted-foreground">Эмиссия</div>
            {loading ? <div className="h-6 w-16 rounded bg-muted/60 animate-pulse" /> : <div className="font-mono font-bold text-lg text-foreground">{totalNum}</div>}
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wide text-muted-foreground">В резерве</div>
            {loading ? <div className="h-6 w-16 rounded bg-muted/60 animate-pulse" /> : <div className="font-mono font-bold text-lg text-muted-foreground">{burned}</div>}
          </div>
        </div>
        <div className="flex items-center justify-between text-xs pt-3 border-t border-border">
          <span className="text-muted-foreground">Decimals: <span className="font-mono text-foreground">{coin.decimals}</span></span>
          <button onClick={() => navigate('contract', { address: coin.contractAddress })} className="hash-mono text-lime hover:underline">{shortHash(coin.contractAddress, 10, 6)}<CopyButton value={coin.contractAddress} className="ml-1" /></button>
        </div>
        {data?.source === 'config-doc' && <div className="text-[10px] text-amber-500/80">* Данные из конфигурации (эндпоинт /coin/{symbol}/supply на ноде недоступен)</div>}
      </CardContent>
    </Card>
  )
}

const ECOSYSTEM_TOKENS = [
  { symbol: 'GND', role: 'Utility', icon: Coins, accent: 'text-lime', desc: 'Нативный газ, стейкинг, обеспечение DeFi. 50% комиссий сжигается (дефляция).' },
  { symbol: 'GANI', role: 'Governance', icon: Vote, accent: 'text-violet', desc: 'DAO-голосование с vote-escrow до 4 лет (×2 сила голоса). Кворум ≥10%.' },
  { symbol: 'mGND', role: 'Staking', icon: Lock, accent: 'text-teal', desc: 'Маркёр стейкинга валидатора. Делегирование и награды.' },
  { symbol: 'iGND', role: 'Index', icon: Crosshair, accent: 'text-amber', desc: 'Индексный токен на корзину RWA-активов.' },
  { symbol: 'GND-RWA', role: 'RWA', icon: Shield, accent: 'text-rose', desc: 'Утилитарное цифровое право на реальные активы. Стандарт GND-RWA.' },
]

const STANDARD_FEATURES = [
  { icon: Shield, title: 'KYC / AML out-of-the-box', desc: 'Модуль идентификации через ораклы Sumsub/Blockpass. Только отправитель проверяется.' },
  { icon: Crosshair, title: 'Cross-chain', desc: 'Собственный мост GANIMED-cross + IBC + LayerZero + Wormhole V2.' },
  { icon: Flame, title: 'Дивиденды и снапшоты', desc: 'snapshot() / claimDividends() / getSnapshotBalance(). Снимки балансов держателей.' },
  { icon: Lock, title: 'RBAC роли', desc: 'Owner / Compliance Officer / Minter / Pauser. Контроллер-контракт управляет.' },
  { icon: Coins, title: 'ERC-20 совместимость', desc: 'transfer / approve / transferFrom + mint() всегда revert (MintingDisabled).' },
  { icon: Vote, title: 'Модульная система', desc: 'registerModule() + moduleCall(). Подключаемые расширения для RWA/DeFi.' },
]

export function TokensView() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight">Токены экосистемы</h1>
        <p className="mt-1 text-sm text-muted-foreground">Двухтокеновая модель ГАНИМЕД: GND (utility) и GANI (governance). Стандарт GND-st1.</p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2">
        <TokenDetailCard symbol="GND" />
        <TokenDetailCard symbol="GANI" />
      </section>

      <section>
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Токены экосистемы НЕКСУС</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ECOSYSTEM_TOKENS.map((t) => (
            <Card key={t.symbol} className="bg-card border-border p-4">
              <div className="flex items-center gap-2.5">
                <span className={`flex h-9 w-9 items-center justify-center rounded-lg bg-muted/40 ${t.accent}`}><t.icon className="h-4 w-4" /></span>
                <div><div className="font-bold text-foreground">{t.symbol}</div><div className="text-[10px] uppercase tracking-wide text-muted-foreground">{t.role}</div></div>
              </div>
              <p className="mt-3 text-xs text-muted-foreground leading-relaxed">{t.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Стандарт GND-st1 — расширенный ERC-20</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {STANDARD_FEATURES.map((f, i) => (
            <Card key={i} className="bg-card border-border p-4">
              <div className="flex items-center gap-2.5 mb-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-lime/10 text-lime"><f.icon className="h-4 w-4" /></span>
                <span className="text-sm font-semibold text-foreground">{f.title}</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      <EmptyState title="Полный список развёрнутых токенов" description="Нода не предоставляет публичный list-эндпоинт токенов. Каждый токен доступен по адресу контракта через поиск." icon={<Coins className="h-6 w-6" />} />
    </div>
  )
}
