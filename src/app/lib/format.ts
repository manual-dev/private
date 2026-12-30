export function toMs(
  value: string | number | Date | null | undefined
): number {
  if (!value) return 0
  if (value instanceof Date) return value.getTime()
  if (typeof value === 'number') return value > 1e12 ? value : value * 1000
  const parsed = Date.parse(value)
  return Number.isFinite(parsed) ? parsed : 0
}

export function toSec(
  value: string | number | Date | null | undefined
): number {
  const ms = toMs(value)
  return ms > 0 ? Math.floor(ms / 1000) : 0
}

export function formatRelativeTime(
  value: string | number | Date | null | undefined
): string {
  const ms = toMs(value)
  if (ms <= 0) return 'Recently'
  const diff = Math.floor((Date.now() - ms) / 1000)
  if (diff < 0) {
    const ahead = Math.abs(diff)
    if (ahead < 60) return 'Soon'
    if (ahead < 3600) return `in ${Math.max(1, Math.round(ahead / 60))}m`
    if (ahead < 86400) return `in ${Math.round(ahead / 3600)}h`
    return `in ${Math.round(ahead / 86400)}d`
  }
  if (diff < 60) return 'Just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  if (diff < 86400 * 30) return `${Math.floor(diff / 86400)}d ago`
  return new Date(ms).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  })
}

export function formatTimeAgoCompact(
  value: string | number | Date | null | undefined
): string {
  const ms = toMs(value)
  if (ms <= 0) return 'now'
  const diff = Math.floor((Date.now() - ms) / 1000)
  if (diff < 60) return 'now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`
  if (diff < 86400 * 30) return `${Math.floor(diff / 86400)}d`
  return new Date(ms).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  })
}

export function formatClock(
  value: string | number | Date | null | undefined
): string {
  const ms = toMs(value)
  if (ms <= 0) return ''
  return new Date(ms).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit'
  })
}

export function formatShortDate(
  value: string | number | Date | null | undefined
): string {
  const ms = toMs(value)
  if (ms <= 0) return ''
  return new Date(ms).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}

export function aggregateReactions(
  rows: Array<{ in?: unknown; emoji: string }> | undefined,
  currentUserId: string | null | undefined,
  idFn: (v: unknown) => string
): { emoji: string; count: number; active: boolean }[] {
  const map = new Map<string, { count: number; active: boolean }>()
  for (const row of rows ?? []) {
    if (!row.emoji) continue
    const cur = map.get(row.emoji) ?? { count: 0, active: false }
    cur.count += 1
    if (currentUserId && row.in && idFn(row.in) === currentUserId) {
      cur.active = true
    }
    map.set(row.emoji, cur)
  }
  return Array.from(map.entries()).map(([emoji, info]) => ({
    emoji,
    count: info.count,
    active: info.active
  }))
}
