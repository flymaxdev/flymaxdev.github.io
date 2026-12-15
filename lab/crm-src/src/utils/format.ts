export function formatWan(value: number): string {
  if (Math.abs(value) >= 10000) {
    const wan = value / 10000
    return `${Number.isInteger(wan) ? wan.toFixed(0) : wan.toFixed(1)}万`
  }
  return value.toLocaleString('zh-CN')
}

export function formatMoney(value: number): string {
  return `¥${formatWan(value)}`
}

export function formatShortDate(date: string): string {
  return date.slice(5, 10).replace('-', '/')
}

export function formatDateTime(date: string): string {
  return date.replace('T', ' ').slice(0, 16)
}

export function initials(name: string): string {
  return name.slice(0, 1)
}

const avatarPalette = [
  'linear-gradient(135deg,#6366f1,#8b5cf6)',
  'linear-gradient(135deg,#0ea5e9,#2563eb)',
  'linear-gradient(135deg,#10b981,#059669)',
  'linear-gradient(135deg,#f59e0b,#f97316)',
  'linear-gradient(135deg,#ec4899,#db2777)',
  'linear-gradient(135deg,#14b8a6,#0f766e)'
]

export function avatarColor(seed: string): string {
  let hash = 0
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0
  }
  return avatarPalette[hash % avatarPalette.length]
}
