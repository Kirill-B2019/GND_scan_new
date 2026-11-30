'use client'
import { useMemo, useState } from 'react'
import { ArrowLeft, Wallet, Coins, Activity, User, Hash } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { DetailRow, DetailCard } from '@/components/gnd/detail-row'
import { CopyButton } from '@/components/gnd/copy-button'
import { EmptyState } from '@/components/gnd/empty-state'
import { StatusBadge } from '@/components/gnd/status-badge'
import { TableSkeleton } from '@/components/gnd/skeletons'
import { useWalletBalance, useTransactionsList } from '@/lib/use-gnd-data'
import { useNav } from '@/lib/nav-store'
import { fmtInt, fmtFloat, weiToCoin, timeAgo, txTypeLabel, shortHash } from '@/lib/format'
import { NATIVE_COINS, type GndTransaction } from '@/lib/gnd-types'

function AddressTypePill({ address }: { address: string }) {
  const lower = address.toLowerCase()
  let type = 'Кошелёк'
  if (lower.startsWith('gndct')) type = 'Контракт'
  else if (lower === 'gnd_genesis') type = 'Генезис / Система'
  else if (lower.startsWith('gn_bsp32') || lower.startsWith('gn_')) type = 'Системный'
  const cls = type === 'Контракт' ? 'text-teal bg-teal/10 border-teal/30' : type === 'Генезис / Система' ? 'text-violet bg-violet/10 border-violet/30' : 'text-lime bg-lime/10 border-lime/30'
  return <span className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${cls}`}>{type}</span>
}

function AddressTxRow({ tx, address }: { tx: GndTransaction; address: string }) {
  const navigate = useNav((s) => s.navigate)
  const incoming = tx.recipient?.toLowerCase() === address.toLowerCase()
  return (
    <button onClick={() => navigate('tx', { hash: tx.hash })} className="grid w-full grid-cols-12 items-center gap-2 py-3 px-2 -mx-2 rounded-lg hover:bg-accent/60 transition-colors text-left text-sm">
      <div className="col-span-5 sm:col-span-4 min-w-0">
        <span className="hash-mono text-xs text-lime block truncate">{shortHash(tx.hash, 12, 8)}</span>
        <span className="text-[11px] text-muted-foreground">{timeAgo(tx.timestamp)}</span>
      </div>
      <div className="col-span-4 sm:col-span-3 text-xs">
        <span className={`font-medium ${incoming ? 'text-success' : 'text-foreground'}`}>{incoming ? '← Получено' : '→ Отправлено'}</span>
      </div>
      <div className="col-span-3 sm:col-span-2 text-xs"><span className="inline-block px-1.5 py-0.5 rounded bg-muted/50 text-muted-foreground">{txTypeLabel(tx.type)}</span></div>
      <div className={`col-span-12 sm:col-span-2 font-mono text-xs ${incoming ? 'text-success' : 'text-foreground'}`}>{incoming ? '+' : '−'}{weiToCoin(tx.value, 18, 4)} GND</div>
      <div className="col-span-12 sm:col-span-1 flex sm:justify-end"><StatusBadge status={tx.status} /></div>
    </button>
  )
}

export function AddressView({ address }: { address: string }) {
  const { data: balanceData, loading: balLoading } = useWalletBalance(address)
  const { data: txsData, loading: txsLoading } = useTransactionsList(200, 0, 30000)
  const [tab, setTab] = useState('balances')

  const myTxs = useMemo(() => {
    const list = txsData?.list ?? []
    const lower = address.toLowerCase()
    return list.filter((t) => (t.sender && t.sender.toLowerCase() === lower) || (t.recipient && t.recipient.toLowerCase() === lower))
  }, [txsData, address])

  const balances = balanceData?.balances ?? []
  const nativeRows = NATIVE_COINS.map((c) => {
    const found = balances.find((b) => b.symbol === c.symbol && !b.token_address)
    return { symbol: c.symbol, name: c.name, decimals: c.decimals, balance: found?.balance ?? '0', verified: found?.is_verified ?? true, isNative: true, contract: c.contractAddress }
  })
  const tokenRows = balances.filter((b) => Boolean(b.token_address)).map((b) => ({ symbol: b.symbol, name: b.name, decimals: b.decimals, balance: b.balance, verified: b.is_verified, isNative: false, contract: b.token_address }))
  const allRows = [...nativeRows, ...tokenRows]
  const totalGnd = nativeRows.find((r) => r.symbol === 'GND')?.balance ?? '0'

  return (
    <div className="space-y-5">
      <BackLink />
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2.5"><Wallet className="h-6 w-6 text-lime" /> Адрес</h1>
          <div className="mt-2 flex items-center gap-2 min-w-0">
            <span className="hash-mono text-sm text-foreground break-all">{address}</span>
            <CopyButton value={address} className="shrink-0" />
          </div>
        </div>
        <AddressTypePill address={address} />
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatMini label="Баланс GND" value={`${weiToCoin(totalGnd, 18, 4)} GND`} accent="text-lime" icon={<Coins className="h-4 w-4" />} />
        <StatMini label="Токенов" value={fmtInt(tokenRows.length)} accent="text-teal" icon={<Hash className="h-4 w-4" />} />
        <StatMini label="Транзакций" value={fmtInt(myTxs.length)} accent="text-violet" icon={<Activity className="h-4 w-4" />} />
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="bg-card border border-border">
          <TabsTrigger value="balances" className="data-[state=active]:text-lime">Балансы</TabsTrigger>
          <TabsTrigger value="transactions" className="data-[state=active]:text-lime">Транзакции</TabsTrigger>
        </TabsList>

        <TabsContent value="balances" className="mt-4">
          <Card className="bg-card border-border">
            <CardHeader className="pb-2"><CardTitle className="text-sm font-semibold">Активы на адресе</CardTitle></CardHeader>
            <CardContent>
              {balLoading && !balanceData ? <TableSkeleton rows={4} /> : allRows.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-[10px] uppercase tracking-wide text-muted-foreground border-b border-border">
                        <th className="py-2 pr-4 font-medium">Токен</th><th className="py-2 pr-4 font-medium">Тип</th><th className="py-2 pr-4 font-medium">Баланс</th><th className="py-2 pr-4 font-medium hidden sm:table-cell">Контракт</th><th className="py-2 font-medium text-right">Вериф.</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {allRows.map((r, i) => (
                        <tr key={i} className="hover:bg-accent/40">
                          <td className="py-3 pr-4"><div className="font-semibold text-foreground">{r.symbol}</div><div className="text-xs text-muted-foreground">{r.name}</div></td>
                          <td className="py-3 pr-4"><span className={`text-[11px] px-1.5 py-0.5 rounded ${r.isNative ? 'bg-lime/10 text-lime' : 'bg-muted/50 text-muted-foreground'}`}>{r.isNative ? 'Нативный' : 'Контракт'}</span></td>
                          <td className="py-3 pr-4 font-mono text-foreground">{fmtFloat(Number(weiToCoin(r.balance, r.decimals, 4).replace(/,/g, '')), 4)}</td>
                          <td className="py-3 pr-4 hidden sm:table-cell"><span className="hash-mono text-xs text-muted-foreground">{shortHash(r.contract, 10, 6)}</span></td>
                          <td className="py-3 text-right">{r.verified ? <span className="text-success text-xs">✓ да</span> : <span className="text-muted-foreground text-xs">—</span>}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : <EmptyState title="Нет данных о балансе" description="Адрес не имеет записей в таблице балансов, или нода их не вернула." icon={<User className="h-6 w-6" />} />}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transactions" className="mt-4">
          <Card className="bg-card border-border">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-semibold">История транзакций</CardTitle>
              <span className="text-xs text-muted-foreground">{fmtInt(myTxs.length)} найдено</span>
            </CardHeader>
            <CardContent>
              {txsLoading && !txsData ? <TableSkeleton rows={6} /> : myTxs.length > 0 ? (
                <div className="divide-y divide-border">{myTxs.map((tx) => <AddressTxRow key={tx.hash} tx={tx} address={address} />)}</div>
              ) : <EmptyState title="Транзакций не найдено" description="Этот адрес не участвовал в транзакциях (в пределах доступной истории)." />}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function StatMini({ label, value, accent, icon }: { label: string; value: string; accent: string; icon: React.ReactNode }) {
  return (
    <Card className="bg-card border-border p-4">
      <div className="flex items-center justify-between">
        <span className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</span>
        <span className={accent}>{icon}</span>
      </div>
      <div className={`mt-2 font-mono font-semibold text-xl ${accent}`}>{value}</div>
    </Card>
  )
}

function BackLink() {
  const navigate = useNav((s) => s.navigate)
  return <button onClick={() => navigate('dashboard')} className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-lime transition-colors"><ArrowLeft className="h-3.5 w-3.5" /> На главную</button>
}
