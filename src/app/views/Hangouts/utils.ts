// WHY: Restore shared timestamp formatting/parsing helpers tested by data.test.ts.
export function formatTimestamp(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec))
  const m = Math.floor(s / 60)
  const rem = s % 60
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`
}

export function parseTimestampToSec(token: string): number | null {
  const parts = token
    .trim()
    .split(':')
    .map((p) => Number(p))

  if (
    parts.length !== 2 ||
    parts.some((n) => !Number.isFinite(n) || n < 0) ||
    parts[1] >= 60
  ) {
    return null
  }

  return parts[0] * 60 + parts[1]
}
