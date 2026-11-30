'use client'
import { useState } from 'react'
import { ArrowLeft, FileCode, Code2, ShieldCheck, KeyRound } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { DetailRow, DetailCard } from '@/components/gnd/detail-row'
import { CopyButton } from '@/components/gnd/copy-button'
import { EmptyState } from '@/components/gnd/empty-state'
import { TableSkeleton } from '@/components/gnd/skeletons'
import { useContract, useContractView } from '@/lib/use-gnd-data'
import { useNav } from '@/lib/nav-store'
import { fmtInt, fmtDate, shortHash } from '@/lib/format'
import type { GndContractView } from '@/lib/gnd-types'

export function ContractView({ address }: { address: string }) {
  const { data: contract, loading, error } = useContract(address)
  const { data: view, loading: viewLoading } = useContractView(address)
  const [tab, setTab] = useState('overview')

  if (loading && !contract) {
    return (<div className="space-y-5"><BackLink /><Card className="bg-card border-border"><CardContent><TableSkeleton rows={10} /></CardContent></Card></div>)
  }
  if (error || !contract) {
    return (<div className="space-y-5"><BackLink /><EmptyState title="Контракт не найден" description={error ?? `Контракт ${address} не существует.`} /></div>)
  }

  const viewData = view as GndContractView | undefined
  const abi = viewData?.abi ?? []
  const viewFns = viewData?.view_functions ?? []
  const writeFns = viewData?.write_functions ?? []
  const source = viewData?.source_code ?? contract.SourceCode ?? ''

  return (
    <div className="space-y-5">
      <BackLink />
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2.5"><FileCode className="h-6 w-6 text-teal" />{contract.Name || 'Контракт'}</h1>
          <div className="mt-2 flex items-center gap-2 min-w-0 flex-wrap">
            <span className="hash-mono text-sm text-foreground break-all">{contract.Address}</span>
            <CopyButton value={contract.Address} />
            {contract.Symbol && <span className="text-xs px-1.5 py-0.5 rounded bg-muted/50 text-muted-foreground font-mono">{contract.Symbol}</span>}
            {contract.Standard && <span className="text-xs px-1.5 py-0.5 rounded bg-lime/10 text-lime">{contract.Standard}</span>}
          </div>
        </div>
        <span className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs ${contract.IsVerified ? 'text-success bg-success/10 border-success/30' : 'text-muted-foreground bg-muted/40 border-border'}`}>
          <ShieldCheck className="h-3.5 w-3.5" />{contract.IsVerified ? 'Верифицирован' : 'Не верифицирован'}
        </span>
      </header>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="bg-card border border-border">
          <TabsTrigger value="overview" className="data-[state=active]:text-lime">Обзор</TabsTrigger>
          <TabsTrigger value="code" className="data-[state=active]:text-lime">Исходный код</TabsTrigger>
          <TabsTrigger value="abi" className="data-[state=active]:text-lime">ABI</TabsTrigger>
          <TabsTrigger value="functions" className="data-[state=active]:text-lime">Функции</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-4">
          <div className="grid gap-4 lg:grid-cols-3">
            <DetailCard title="Метаданные" className="lg:col-span-2">
              <DetailRow label="Имя" mono>{contract.Name || '—'}</DetailRow>
              <DetailRow label="Символ" mono>{contract.Symbol || '—'}</DetailRow>
              <DetailRow label="Стандарт" mono>{contract.Standard || '—'}</DetailRow>
              <DetailRow label="Владелец" copyValue={contract.Owner ? <CopyButton value={contract.Owner} /> : null}>
                {contract.Owner ? <button onClick={() => useNav.getState().navigate('address', { address: contract.Owner })} className="text-lime hover:underline hash-mono">{contract.Owner}</button> : '—'}
              </DetailRow>
              <DetailRow label="Создатель" copyValue={contract.Creator ? <CopyButton value={contract.Creator} /> : null}>
                {contract.Creator ? <button onClick={() => useNav.getState().navigate('address', { address: contract.Creator })} className="text-lime hover:underline hash-mono">{contract.Creator}</button> : '—'}
              </DetailRow>
              <DetailRow label="Статус">{contract.Status || '—'}</DetailRow>
              <DetailRow label="Версия">{contract.Version || '—'}</DetailRow>
              <DetailRow label="Тип">{contract.Type || '—'}</DetailRow>
              <DetailRow label="Описание">{contract.Description || '—'}</DetailRow>
            </DetailCard>
            <DetailCard title="Развёртывание">
              <DetailRow label="Блок создания" mono>{contract.BlockID ? fmtInt(contract.BlockID) : '—'}</DetailRow>
              <DetailRow label="Транзакция" mono>{contract.TxID ? fmtInt(contract.TxID) : '—'}</DetailRow>
              <DetailRow label="Создан">{fmtDate(contract.CreatedAt)}</DetailRow>
              <DetailRow label="Обновлён">{fmtDate(contract.UpdatedAt)}</DetailRow>
              <DetailRow label="Gas Limit" mono>{fmtInt(contract.GasLimit)}</DetailRow>
              <DetailRow label="Gas Used" mono>{fmtInt(contract.GasUsed)}</DetailRow>
              <DetailRow label="Компилятор">{contract.Compiler || '—'}</DetailRow>
              <DetailRow label="Оптимизация">{contract.Optimized ? 'Да' : 'Нет'}</DetailRow>
              <DetailRow label="Runs" mono>{fmtInt(contract.Runs)}</DetailRow>
              <DetailRow label="License">{contract.License || '—'}</DetailRow>
              {contract.MetadataCID && <DetailRow label="Metadata CID" mono>{shortHash(contract.MetadataCID, 10, 8)}</DetailRow>}
            </DetailCard>
          </div>
        </TabsContent>

        <TabsContent value="code" className="mt-4">
          <Card className="bg-card border-border">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-semibold flex items-center gap-2"><Code2 className="h-4 w-4 text-lime" /> Исходный код Solidity</CardTitle>
              {source && <CopyButton value={source} label="Скопировать код" />}
            </CardHeader>
            <CardContent>
              {viewLoading && !source ? <div className="h-64 w-full rounded-lg bg-muted/30 animate-pulse" /> : source ? (
                <pre className="hash-mono text-xs text-foreground bg-muted/30 rounded-lg p-4 overflow-auto max-h-[480px]">{source}</pre>
              ) : <EmptyState title="Исходный код не опубликован" description="Контракт не верифицирован. Исходный код недоступен для просмотра." icon={<FileCode className="h-6 w-6" />} />}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="abi" className="mt-4">
          <Card className="bg-card border-border">
            <CardHeader className="pb-2"><CardTitle className="text-sm font-semibold flex items-center gap-2"><KeyRound className="h-4 w-4 text-violet" /> ABI контракта</CardTitle></CardHeader>
            <CardContent>
              {abi.length > 0 ? <pre className="hash-mono text-xs text-foreground bg-muted/30 rounded-lg p-4 overflow-auto max-h-[480px]">{JSON.stringify(abi, null, 2)}</pre> : <EmptyState title="ABI недоступен" description="ABI контракта не опубликован." />}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="functions" className="mt-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="bg-card border-border">
              <CardHeader className="pb-2"><CardTitle className="text-sm font-semibold text-success">View функции (чтение)</CardTitle></CardHeader>
              <CardContent>
                {viewFns.length > 0 ? <ul className="space-y-1.5">{viewFns.map((fn, i) => <li key={i} className="hash-mono text-xs text-foreground bg-muted/30 rounded-md px-2.5 py-1.5">{fn}</li>)}</ul> : <EmptyState title="Нет view-функций" />}
              </CardContent>
            </Card>
            <Card className="bg-card border-border">
              <CardHeader className="pb-2"><CardTitle className="text-sm font-semibold text-warning">Write функции (запись)</CardTitle></CardHeader>
              <CardContent>
                {writeFns.length > 0 ? <ul className="space-y-1.5">{writeFns.map((fn, i) => <li key={i} className="hash-mono text-xs text-foreground bg-muted/30 rounded-md px-2.5 py-1.5">{fn}</li>)}</ul> : <EmptyState title="Нет write-функций" />}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function BackLink() {
  const navigate = useNav((s) => s.navigate)
  return <button onClick={() => navigate('dashboard')} className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-lime transition-colors"><ArrowLeft className="h-3.5 w-3.5" /> На главную</button>
}
