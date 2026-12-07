export function formatNumber(value) {
  const n = Number(value)
  if (Number.isNaN(n)) return '0'
  return n.toLocaleString('pt-BR')
}

export function formatSigned(value) {
  const n = Number(value)
  if (Number.isNaN(n) || n === 0) return '0'
  return n > 0 ? `+${n.toLocaleString('pt-BR')}` : n.toLocaleString('pt-BR')
}

export function formatPercent(value) {
  const n = Number(value)
  if (Number.isNaN(n)) return '0%'
  return `${n.toFixed(1).replace('.', ',')}%`
}

export function formatTimeAgo(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return ''
  const diff = Math.max(0, Date.now() - date.getTime())
  const min = Math.floor(diff / 60000)
  if (min < 1) return 'agora'
  if (min < 60) return `há ${min} min`
  const h = Math.floor(min / 60)
  if (h < 24) return `há ${h} h`
  const d = Math.floor(h / 24)
  return `há ${d} d`
}

export function formatDuration(seconds) {
  const s = Number(seconds)
  if (!s || Number.isNaN(s)) return ''
  const m = Math.floor(s / 60)
  const r = s % 60
  return m > 0 ? `${m}m${String(r).padStart(2, '0')}s` : `${r}s`
}

export function formatCompact(value) {
  const n = Number(value)
  if (Number.isNaN(n)) return '0'
  if (Math.abs(n) >= 1e6) return `${(n / 1e6).toFixed(2).replace('.', ',')}M`
  if (Math.abs(n) >= 1e3) return `${(n / 1e3).toFixed(1).replace('.', ',')}k`
  return String(Math.round(n))
}
