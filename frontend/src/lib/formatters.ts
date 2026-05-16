export const formatBDT = (n: number | null | undefined): string => {
  if (n == null || isNaN(Number(n))) return '৳ —'
  const num = Number(n)
  // Bangladeshi lakh/crore grouping
  const s = Math.round(num).toString()
  if (s.length <= 3) return `৳ ${s}`
  const last3 = s.slice(-3)
  const rest = s.slice(0, -3)
  const grouped = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',')
  return `৳ ${grouped},${last3}`
}

export const formatPct = (n: number | null | undefined): string => {
  if (n == null || isNaN(Number(n))) return '—%'
  const num = Number(n)
  return `${(num > 1 ? num : num * 100).toFixed(1)}%`
}

export const formatScore = (n: number | null | undefined): string => {
  if (n == null || isNaN(Number(n))) return '—'
  return Number(n).toFixed(1)
}

export const formatDate = (s: string | null | undefined): string => {
  if (!s) return '—'
  try {
    return new Date(s).toLocaleDateString('en-GB', {
      day: '2-digit', month: 'short', year: 'numeric'
    })
  } catch {
    return '—'
  }
}

import { formatDistanceToNow } from 'date-fns';

export const formatRelativeTime = (s: string | Date | null | undefined): string => {
  if (!s) return '—'
  try {
    return formatDistanceToNow(new Date(s), { addSuffix: true })
  } catch {
    return '—'
  }
}