'use client'
import {
  Area, AreaChart, Bar, BarChart, Cell, Line, LineChart,
  Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid,
} from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'

const CHART_COLORS = ['#C5FF41', '#52B8AA', '#967DFF', '#FBBF24', '#F87171', '#3B472D', '#D280E5']

export function TxTypeDonut({ data, height = 240 }: { data: { name: string; value: number }[]; height?: number }) {
  const cfg: ChartConfig = { value: { label: 'Кол-во' } }
  const total = data.reduce((s, d) => s + d.value, 0)
  if (total === 0) {
    return <div style={{ height }} className="flex items-center justify-center text-sm text-muted-foreground">Нет транзакций</div>
  }
  return (
    <ChartContainer config={cfg} style={{ height }} className="w-full">
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius="58%" outerRadius="88%" paddingAngle={2} stroke="var(--background)" strokeWidth={2}>
          {data.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
        </Pie>
        <ChartTooltip content={<ChartTooltipContent formatter={(v) => `${v}`} nameKey="name" />} />
      </PieChart>
    </ChartContainer>
  )
}

export function BlockTimeArea({ data, height = 200 }: { data: { name: string; seconds: number }[]; height?: number }) {
  const cfg: ChartConfig = { seconds: { label: 'Сек.', color: '#C5FF41' } }
  return (
    <ChartContainer config={cfg} style={{ height }} className="w-full">
      <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
        <defs>
          <linearGradient id="bt-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C5FF41" stopOpacity={0.5} />
            <stop offset="100%" stopColor="#C5FF41" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
        <YAxis tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }} tickLine={false} axisLine={false} width={36} />
        <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
        <Area type="monotone" dataKey="seconds" stroke="#C5FF41" strokeWidth={2} fill="url(#bt-grad)" />
      </AreaChart>
    </ChartContainer>
  )
}

export function TpsLine({ data, height = 180 }: { data: { name: string; tps: number }[]; height?: number }) {
  const cfg: ChartConfig = { tps: { label: 'TPS', color: '#52B8AA' } }
  return (
    <ChartContainer config={cfg} style={{ height }} className="w-full">
      <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
        <YAxis tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }} tickLine={false} axisLine={false} width={36} />
        <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
        <Line type="monotone" dataKey="tps" stroke="#52B8AA" strokeWidth={2} dot={false} />
      </LineChart>
    </ChartContainer>
  )
}

export function FeeBars({ data, height = 180 }: { data: { name: string; value: number }[]; height?: number }) {
  const cfg: ChartConfig = { value: { label: 'Транз.', color: '#C5FF41' } }
  return (
    <ChartContainer config={cfg} style={{ height }} className="w-full">
      <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }} tickLine={false} axisLine={false} />
        <YAxis tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }} tickLine={false} axisLine={false} width={36} />
        <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
        <Bar dataKey="value" radius={[4, 4, 0, 0]}>
          {data.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
        </Bar>
      </BarChart>
    </ChartContainer>
  )
}

export function BlocksPerMinSparkline({ data, height = 80 }: { data: { name: string; value: number }[]; height?: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id="bpm-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#967DFF" stopOpacity={0.45} />
            <stop offset="100%" stopColor="#967DFF" stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area type="monotone" dataKey="value" stroke="#967DFF" strokeWidth={2} fill="url(#bpm-grad)" isAnimationActive={false} />
      </AreaChart>
    </ResponsiveContainer>
  )
}
