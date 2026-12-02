'use client'

import { useHashSync, useScrollTopOnNav, useNav } from '@/lib/nav-store'
import { useBlockTicker } from '@/lib/block-store'
import { BlockProgress } from '@/components/gnd/block-progress'
import { Header } from '@/components/gnd/header'
import { Footer } from '@/components/gnd/footer'
import { DashboardView } from '@/components/gnd/views/dashboard'
import { BlocksView } from '@/components/gnd/views/blocks'
import { BlockDetailView } from '@/components/gnd/views/block-detail'
import { TransactionsView } from '@/components/gnd/views/transactions'
import { TransactionDetailView } from '@/components/gnd/views/tx-detail'
import { AddressView } from '@/components/gnd/views/address'
import { ContractView } from '@/components/gnd/views/contract'
import { MetricsView } from '@/components/gnd/views/metrics'
import { TokensView } from '@/components/gnd/views/tokens'
import { SearchView } from '@/components/gnd/views/search'

function CurrentView() {
  const view = useNav((s) => s.view)
  const params = useNav((s) => s.params)
  const query = useNav((s) => s.query)

  switch (view) {
    case 'dashboard': return <DashboardView />
    case 'blocks': return <BlocksView />
    case 'block': return <BlockDetailView number={params.number} />
    case 'transactions': return <TransactionsView />
    case 'tx': return <TransactionDetailView hash={params.hash} />
    case 'address': return <AddressView address={params.address} />
    case 'contract': return <ContractView address={params.address} />
    case 'metrics': return <MetricsView />
    case 'tokens': return <TokensView />
    case 'search': return <SearchView query={query} />
    default: return <DashboardView />
  }
}

export default function Home() {
  useHashSync()
  useScrollTopOnNav()
  useBlockTicker()

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <BlockProgress />
      <main className="flex-1 mx-auto w-full max-w-[1503px] px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <CurrentView />
      </main>
      <Footer />
    </div>
  )
}
