'use client'
import { Github, Globe, Radio } from 'lucide-react'
import { NETWORK_INFO } from '@/lib/gnd-types'

const ECOSYSTEM_LINKS = [
  { label: 'Сайт ГАНИМЕД', href: 'https://nexus-invest.fund/ganimed' },
  { label: 'Нода main-node', href: 'https://main-node.gnd-net.com' },
  { label: 'Старый сканер', href: 'https://scan.gnd-net.com' },
  { label: 'AML-сервис', href: 'https://aml.gnd-net.com' },
  { label: 'НЕКСУС-ИНВЕСТ', href: 'https://nexus-invest.fund' },
]

const TECH_LINKS = [
  { label: 'Документация GitHub', href: 'https://github.com/Kirill-B2019/GND_v1/tree/main/docs' },
  { label: 'API: /api/v1', href: 'https://main-node.gnd-net.com/api/v1/docs' },
]

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-card/40 backdrop-blur-sm">
      <div className="mx-auto max-w-[1503px] px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-card border border-border">
                <svg viewBox="0 0 160 160" className="h-6 w-6 text-lime" aria-hidden="true">
                  <path fill="currentColor" fillRule="evenodd" clipRule="evenodd" d="M67.44,76.62c-0.62,4.03-5.52,12.64-8.44,15.58c-3.96,4.03-9.78,7.08-17.29,4.9c0.83-3.59,6.55-11.66,6.35-22.89c-0.1-3.38-0.94-5.45-1.77-8.18c-1.36,0.33-3.65,1.64-4.9,2.18c0.42,2.73,1.25,3.49,1.25,6.98c0,8.18-3.54,12.97-5.62,18.96c-1.36-0.65-3.54-3.91-4.48-5.89c-4.06-9.16-0.42-17.11,1.87-26.15c2.29-8.83,3.44-18.2-1.77-26.15c-1.15-1.64-3.44-4.58-5.32-5.01c-0.52,0.55-2.39,4.14-2.49,4.9c1.87,0.88,3.65,3.49,4.68,5.78c3.64,7.96-0.42,19.17-2.39,26.82c-2.49,9.27-2.91,17.66,2.49,25.83c1.25,1.74,3.44,4.35,5.2,5.34c-0.42,3.49-1.67,4.79-1.77,10.24c-2.61-0.87-8.33-7.84-9.9-10.35c-10.2-16.23-1.15-29.09-6.45-43.7c-0.83-2.4-2.29-5.23-3.86-6.32c-0.52,0.44-3.23,3.49-3.54,4.03c0.73,1.2,1.15,1.41,1.87,2.94c0.52,1.09,0.94,2.5,1.25,3.7c0.62,2.84,0.83,6.1,0.62,9.04c-0.42,6.22-0.94,12.53,0.1,18.64c0.83,5.45,2.81,10.24,5.2,14.27c2.51,3.93,5.73,7.74,8.96,10.35c1.67,1.53,3.44,2.84,5.52,4.03c2.49,1.52,0.73,1.64,3.86,5.99c6.04,8.72,16.55,12.21,26.13,7.08c2.29-1.2,3.75-2.5,5.52-3.93c1.15-0.87,3.96-3.93,4.58-5.23c-0.2-0.44-3.33-3.05-3.96-3.28c-1.87,1.74-3.23,3.59-5.42,5.34c-4.68,3.7-10.2,5.23-15.83,2.5c-2.19-1.2-4.8-3.28-5.94-4.9c2.19,0,3.44,0.65,6.87,0.21c3.96-0.55,7.6-2.08,10.62-4.35c1.25-0.99,3.33-2.73,3.96-3.7c-0.2-0.44-3.23-3.26-3.65-3.49c-2.71,1.85-4.06,3.93-8.86,5.34c-3.44,0.99-9.06,0.87-11.97-0.88c-1.04-1.85,0.1-8.93,0.94-10.78c3.13,0.23,4.16,1.64,9.26,0.99c2.91-0.44,5.62-1.41,7.91-2.61c6.97-4.03,11.55-10.78,14.16-18.52c0.62-1.74,2.49-6.98,1.46-8.83c-1.36-2.29-4.17-2.08-6.35-4.37c-2.09-2.08-2.71-4.79-2.09-8.61c0.73,0.33,1.25,1.09,2.09,1.53c0.83-0.55,2.71-3.81,3.02-4.46c-0.93-1.53-3.23-2.18-4.48-6.64c-2.71-9.37,5.83-17.32,15.31-17.32c11.67,0,20.1,11.77,13.64,20.92c-0.94,1.2-2.39,2.29-2.81,3.05c0.73,1.52,2.19,3.16,2.71,4.46c0.83-0.21,1.77-1.09,2.19-1.53c1.36,1.96-0.1,6.76-1.67,8.51c-4.58,4.79-9.48,0.32-5.2,13.08c1.04,2.84,2.19,5.23,3.54,7.63c4.06,7.08,10.31,12.53,18.54,13.73c5.31,0.65,6.25-0.76,9.38-0.99c0.42,0.99,0.94,3.7,1.04,4.9c0.1,0.99,0.2,1.96,0.2,2.94c0,0.65,0.2,2.4-0.32,2.94c-1.04,0.76-3.96,1.3-5.52,1.53c-4.06,0.33-7.91-0.87-11.25-2.84c-1.46-0.88-2.81-2.18-4.06-3.16c-0.42,0.21-3.44,3.05-3.65,3.49c1.67,2.5,5.73,5.13,8.65,6.43c2.81,1.3,6.25,1.85,9.48,1.74c1.04,0,2.39-0.33,3.33-0.33c-1.15,1.64-3.64,3.7-5.83,4.79c-7.07,3.59-13.54,0.21-18.64-4.9c-0.94-0.87-1.87-1.96-2.71-2.84c-0.62,0.21-1.56,1.09-2.09,1.53c-0.62,0.55-1.46,1.09-1.87,1.74c0.62,1.3,3.44,4.25,4.48,5.13c6.04,5.01,12.71,8.49,21.03,5.34c5.62-2.18,10.31-6.43,12.6-11.56c0.73-1.64,0.42-1.85,1.97-2.84c9.26-5.45,17.49-15.47,19.68-28.67c1.87-11.44-2.39-24.74,2.71-32.81c0.42-0.65,0.84-0.87,1.15-1.52c-0.2-0.44-3.02-3.59-3.54-4.03c-3.44,2.18-5.31,10.47-5.62,14.71c-0.83,11.77,3.64,21.9-4.68,35.19c-1.25,2.08-2.91,4.03-4.38,5.67c-0.73,0.87-4.27,4.35-5.52,4.79c-0.1-5.45-1.35-6.75-1.77-10.24c3.86-2.29,7.19-8.07,8.54-12.53c3.54-11.98-3.54-23.65-4.58-36.18c-0.31-3.28,0.1-6.64,1.25-9.16c1.04-2.29,2.91-5.01,4.8-5.89c-0.1-0.76-1.97-4.25-2.49-4.9c-3.54,0.87-7.39,8.07-8.44,12.21c-3.02,12.64,4.9,24.85,5.1,36.18c0.1,3.49-0.73,6.22-1.87,8.83c-0.84,1.96-3.02,5.34-4.48,5.99c-2.09-5.99-5.52-10.89-5.62-18.75c0-3.93,0.73-4.14,1.25-7.19l-4.78-2.29c-2.09,6.54-2.61,10.03-0.84,16.9c1.15,5.01,5,12.97,5.31,14.27c-10.41,3.16-18.02-3.59-22.18-11.88c-0.83-1.74-3.33-6.76-3.54-8.61c2.29-1.74,3.02-1.09,5.73-4.25c3.65-4.37,3.86-11.01,1.98-16.23c-1.15-3.05,0.83-2.61,0.94-8.39c0-11.44-10.1-19.84-21.25-19.84c-13.64,0-24.99,12.86-19.99,26.15c0.62,1.64-2.19,4.79-1.46,10.9c0.52,4.46,2.39,7.52,5.62,9.8C65.27,75.53,66.62,75.97,67.44,76.62"/>
                </svg>
              </span>
              <div className="leading-tight">
                <div className="font-extrabold text-foreground">ГАНИМЕД Explorer</div>
                <div className="text-[11px] text-muted-foreground">Блокчейн-сканер в экосистеме НЕКСУС</div>
              </div>
            </div>
            <p className="mt-4 text-xs text-muted-foreground max-w-md leading-relaxed">
              Новый вариант обозревателя сети {NETWORK_INFO.name} ({NETWORK_INFO.nameEn}). Гибридный консенсус {NETWORK_INFO.consensus}, стандарт {NETWORK_INFO.standard}, виртуальные машины {NETWORK_INFO.vms}. Только публичные данные — без административных API.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-lime" />
              </span>
              <span className="text-muted-foreground">{NETWORK_INFO.networkId} · chain_id {NETWORK_INFO.chainId}</span>
              <Radio className="h-3 w-3 text-lime" />
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Экосистема</h3>
            <ul className="mt-3 space-y-2">
              {ECOSYSTEM_LINKS.map((l) => (
                <li key={l.href}><a href={l.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-lime transition-colors"><Globe className="h-3 w-3 shrink-0" />{l.label}</a></li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Разработчикам</h3>
            <ul className="mt-3 space-y-2">
              {TECH_LINKS.map((l) => (
                <li key={l.href}><a href={l.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-lime transition-colors"><Github className="h-3 w-3 shrink-0" />{l.label}</a></li>
              ))}
            </ul>
            <div className="mt-4 rounded-lg border border-border bg-card/50 p-3 text-[11px] text-muted-foreground leading-relaxed">
              Публичный REST: <span className="hash-mono text-lime">{NETWORK_INFO.apiBase}</span>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} НЕКСУС-ИНВЕСТ ФОНД · {NETWORK_INFO.name} Explorer</p>
          <p className="flex items-center gap-1.5"><span className="hash-mono">KB @CerberRus</span><span className="opacity-50">— Nexus Invest Team</span></p>
        </div>
      </div>
    </footer>
  )
}
