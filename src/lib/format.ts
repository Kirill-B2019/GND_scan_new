'use client'
/** Formatting helpers for the explorer. */

export function fmtInt(n: number | string | null | undefined): string {
  if (n === null || n === undefined) return '—'
  const num = typeof n === 'string' ? Number(n) : n
  if (!Number.isFinite(num)) return String(n)
  return num.toLocaleString('ru-RU').replace(/\u00A0/g, '\u2009')
}

export function fmtFloat(n: number | null | undefined, digits = 2): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return '—'
  return n.toLocaleString('ru-RU', { minimumFractionDigits: 0, maximumFractionDigits: digits }).replace(/\u00A0/g, '\u2009')
}

export function shortHash(h: string | null | undefined, head = 10, tail = 6): string {
  if (!h) return '—'
  if (h.length <= head + tail + 1) return h
  return `${h.slice(0, head)}\u2026${h.slice(-tail)}`
}

export function weiToCoin(wei: string | number, decimals = 18, display = 4): string {
  if (wei === null || wei === undefined || wei === '') return '0'
  const s = String(wei)
  let neg = false
  let str = s.trim()
  if (str.startsWith('-')) { neg = true; str = str.slice(1) }
  if (!/^\d+$/.test(str)) {
    const num = Number(s)
    if (Number.isFinite(num)) return fmtFloat(num, display)
    return s
  }
  const padded = str.padStart(decimals + 1, '0')
  const intPart = padded.slice(0, padded.length - decimals)
  const fracPart = padded.slice(padded.length - decimals)
  const trimmedFrac = fracPart.replace(/0+$/, '')
  const out = trimmedFrac ? `${intPart}.${trimmedFrac.slice(0, display)}` : intPart
  return (neg ? '-' : '') + out
}

export function fmtCoin(wei: string | number, symbol = 'GND', decimals = 18): string {
  return `${weiToCoin(wei, decimals)} ${symbol}`
}

export function timeAgo(date: string | number | Date | null | undefined): string {
  if (!date) return '—'
  const d = date instanceof Date ? date : new Date(date)
  if (Number.isNaN(d.getTime())) return '—'
  const diff = Math.max(0, Date.now() - d.getTime())
  const s = Math.floor(diff / 1000)
  if (s < 5) return 'только что'
  if (s < 60) return `${s} сек. назад`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m} мин. назад`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h} ч. назад`
  const days = Math.floor(h / 24)
  if (days === 1) return 'вчера'
  if (days < 30) return `${days} дн. назад`
  const mo = Math.floor(days / 30)
  if (mo < 12) return `${mo} мес. назад`
  return `${Math.floor(mo / 12)} г. назад`
}

export function fmtDate(date: string | number | Date | null | undefined): string {
  if (!date) return '—'
  const d = date instanceof Date ? date : new Date(date)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

export function nsToHuman(ns: number | null | undefined): string {
  if (!ns || !Number.isFinite(ns)) return '—'
  const s = ns / 1e9
  if (s < 1) return `${Math.round(ns / 1e6)} мс`
  if (s < 60) return `${s.toFixed(1)} с`
  const m = s / 60
  if (m < 60) return `${m.toFixed(1)} мин`
  return `${(m / 60).toFixed(1)} ч`
}

export function bytesHuman(n: number | null | undefined): string {
  if (!n || !Number.isFinite(n)) return '0 Б'
  const u = ['Б', 'КБ', 'МБ', 'ГБ', 'ТБ']
  let i = 0
  let v = n
  while (v >= 1024 && i < u.length - 1) { v /= 1024; i++ }
  return `${fmtFloat(v, i === 0 ? 0 : 1)} ${u[i]}`
}

export function statusTone(status: string | null | undefined): 'success' | 'pending' | 'failed' | 'neutral' {
  const s = (status || '').toLowerCase()
  if (['confirmed', 'success', 'finalized', 'ok', 'verified'].includes(s)) return 'success'
  if (['pending', 'unconfirmed', 'queued'].includes(s)) return 'pending'
  if (['failed', 'error', 'reverted'].includes(s)) return 'failed'
  return 'neutral'
}

export const TX_TYPE_LABELS: Record<string, string> = {
  transfer: 'Перевод', contract_call: 'Вызов контракта', contract_deploy: 'Деплой контракта',
  deploy: 'Деплой', genesis: 'Генезис', initial_mint: 'Начальная эмиссия',
  token_mint: 'Эмиссия токена', token_burn: 'Сжигание', token_pause: 'Пауза токена',
  token_unpause: 'Снятие паузы', stake: 'Стейкинг', unstake: 'Анстейкинг',
  validator: 'Валидатор', token: 'Токен',
  wallet_creation: 'Создание кошелька', wallet_create: 'Создание кошелька',
  wallet_enable: 'Активация кошелька', wallet_disable: 'Блокировка кошелька',
  wallet_delete: 'Удаление кошелька', contract_verify: 'Верификация',
  contract_storage_write: 'Запись в хранилище', contract_disable: 'Отключение контракта',
  contract_delete: 'Удаление контракта', token_deploy: 'Деплой токена',
  token_disable: 'Отключение токена', token_delete: 'Удаление токена',
  api_key_created: 'Создание API-ключа',
}
export function txTypeLabel(t: string | null | undefined): string {
  if (!t) return '—'
  return TX_TYPE_LABELS[t] ?? t
}
