import { DEFAULT_RSVPS, DEFAULT_SAVED, SEED_EVENTS } from './events.ts'
import { MEMBERS } from './members.ts'
import { CITY_COORDS, TODAY_REF_ISO } from './meta.ts'

import type {
  ConflictPair,
  DateParts,
  EventFilters,
  EventsInitialPayload,
  HourFmt,
  MonthCell,
  OverlapItem,
  PlacedItem,
  RsvpRecord,
  TempoEvent
} from './types.ts'

const HTML_ESCAPE_RE = /[&<>"']/g
const HTML_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}

export function escapeHtml(value: unknown): string {
  return String(value ?? '').replace(
    HTML_ESCAPE_RE,
    (ch) => HTML_ESCAPE_MAP[ch] ?? ch
  )
}

export function pad2(n: number): string {
  return String(Math.floor(Math.abs(n))).padStart(2, '0')
}

export function resolveTz(tz: string): string {
  if (!tz || tz === 'local') {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
    } catch {
      return 'UTC'
    }
  }
  return tz
}

export function tzShortLabel(
  tz: string,
  date: Date = new Date(TODAY_REF_ISO)
): string {
  const resolved = resolveTz(tz)
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: resolved,
      timeZoneName: 'short'
    }).formatToParts(date)
    const found = parts.find((p) => p.type === 'timeZoneName')?.value
    return (
      found || resolved.split('/').pop()?.replace(/_/g, ' ') || 'UTC'
    )
  } catch {
    return resolved.split('/').pop()?.replace(/_/g, ' ') || 'UTC'
  }
}

export function getParts(date: Date, tz: string): DateParts {
  const resolved = resolveTz(tz)
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: resolved,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    weekday: 'short',
    hourCycle: 'h23'
  })
  const out: Record<string, string> = {}
  for (const p of fmt.formatToParts(date)) {
    if (p.type !== 'literal') out[p.type] = p.value
  }
  const year = Number(out.year ?? 2026)
  const month = Number(out.month ?? 1)
  const day = Number(out.day ?? 1)
  const rawHour = Number(out.hour ?? 0)
  const hour = rawHour === 24 ? 0 : rawHour
  const minute = Number(out.minute ?? 0)
  return {
    year,
    month,
    day,
    hour,
    minute,
    key: `${year}-${pad2(month)}-${pad2(day)}`,
    weekday: out.weekday ?? 'Sun'
  }
}

export function formatTimeOnly(
  date: Date,
  tz: string,
  hourFmt: HourFmt = '24'
): string {
  const resolved = resolveTz(tz)
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: resolved,
      hour: hourFmt === '12' ? 'numeric' : '2-digit',
      minute: '2-digit',
      hour12: hourFmt === '12'
    }).format(date)
  } catch {
    const p = getParts(date, resolved)
    if (hourFmt === '12') {
      const h = p.hour % 12 || 12
      return `${h}:${pad2(p.minute)} ${p.hour >= 12 ? 'PM' : 'AM'}`
    }
    return `${pad2(p.hour)}:${pad2(p.minute)}`
  }
}

export function formatDayHeading(
  dateKey: string,
  todayKey: string = getParts(new Date(TODAY_REF_ISO), 'UTC').key
): string {
  const [y = 2026, m = 1, d = 1] = dateKey.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0))
  const label = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC'
  }).format(dt)
  if (dateKey === todayKey) return `Today · ${label}`
  if (dateKey === addDaysKey(todayKey, 1))
    return `Tomorrow · ${label}`
  if (dateKey === addDaysKey(todayKey, -1))
    return `Yesterday · ${label}`
  return label
}

export function formatShortDate(date: Date, tz: string): string {
  const resolved = resolveTz(tz)
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: resolved
  }).format(date)
}

export function formatMonthTitle(
  year: number,
  month: number
): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC'
  }).format(new Date(Date.UTC(year, month - 1, 1, 12, 0, 0)))
}

export function formatMonthShort(
  year: number,
  month: number
): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC'
  }).format(new Date(Date.UTC(year, month - 1, 1, 12, 0, 0)))
}

export function addDaysKey(dateKey: string, delta: number): string {
  const [y = 2026, m = 1, d = 1] = dateKey.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d + delta, 12, 0, 0))
  return `${dt.getUTCFullYear()}-${pad2(dt.getUTCMonth() + 1)}-${pad2(dt.getUTCDate())}`
}

export function dayOfWeekFromKey(dateKey: string): number {
  const [y = 2026, m = 1, d = 1] = dateKey.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d, 12, 0, 0)).getUTCDay()
}

export function getWeekStartKey(
  dateKey: string,
  weekStart: number = 1
): string {
  const dow = dayOfWeekFromKey(dateKey)
  const diff = (dow - weekStart + 7) % 7
  return addDaysKey(dateKey, -diff)
}

export function getMonthGridCells(
  year: number,
  month: number,
  weekStart: number = 1,
  todayKey: string = getParts(new Date(TODAY_REF_ISO), 'UTC').key
): MonthCell[] {
  const firstKey = `${year}-${pad2(month)}-01`
  const firstDow = dayOfWeekFromKey(firstKey)
  const lead = (firstDow - weekStart + 7) % 7
  const startKey = addDaysKey(firstKey, -lead)
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate()
  const totalCells = Math.ceil((lead + daysInMonth) / 7) * 7
  const cells: MonthCell[] = []
  for (let i = 0; i < totalCells; i++) {
    const key = addDaysKey(startKey, i)
    const [cy = year, cm = month, cd = 1] = key.split('-').map(Number)
    const dow = dayOfWeekFromKey(key)
    cells.push({
      key,
      day: cd,
      inMonth: cy === year && cm === month,
      isToday: key === todayKey,
      isWeekend: dow === 0 || dow === 6
    })
  }
  return cells
}

export function dateFromLocalInput(
  dateStr: string,
  timeStr: string,
  tz: string
): Date {
  const [y = 2026, m = 12, d = 20] = dateStr.split('-').map(Number)
  const [hh = 12, mm = 0] = timeStr.split(':').map(Number)
  const guessMs = Date.UTC(y, m - 1, d, hh, mm, 0)
  const probe = getParts(new Date(guessMs), tz)
  const probeAsUtc = Date.UTC(
    probe.year,
    probe.month - 1,
    probe.day,
    probe.hour,
    probe.minute,
    0
  )
  return new Date(guessMs - (probeAsUtc - guessMs))
}

export function formatDuration(min: number): string {
  if (min < 60) return `${min}m`
  const h = Math.floor(min / 60)
  const rem = min % 60
  return rem === 0 ? `${h}h` : `${h}h ${rem}m`
}

export function formatCountdown(
  ev: TempoEvent,
  nowMs: number = new Date(TODAY_REF_ISO).getTime()
): { label: string; state: 'live' | 'soon' | 'upcoming' | 'past' } {
  const startMs = new Date(ev.start).getTime()
  const endMs = startMs + ev.durationMin * 60000
  if (nowMs >= startMs && nowMs < endMs) {
    const leftMin = Math.max(1, Math.round((endMs - nowMs) / 60000))
    return {
      label: `Live · ${formatDuration(leftMin)} left`,
      state: 'live'
    }
  }
  if (nowMs >= endMs) {
    return { label: 'Ended', state: 'past' }
  }
  const diffMin = Math.max(1, Math.round((startMs - nowMs) / 60000))
  if (diffMin < 60) {
    return { label: `In ${diffMin}m`, state: 'soon' }
  }
  const diffH = Math.floor(diffMin / 60)
  const remM = diffMin % 60
  if (diffH < 24) {
    return {
      label: remM > 0 ? `In ${diffH}h ${remM}m` : `In ${diffH}h`,
      state: 'soon'
    }
  }
  const days = Math.floor(diffH / 24)
  const remH = diffH % 24
  return {
    label:
      days <= 3 && remH > 0 ? `In ${days}d ${remH}h` : `In ${days}d`,
    state: 'upcoming'
  }
}

export function isEventPast(
  ev: TempoEvent,
  nowMs: number = new Date(TODAY_REF_ISO).getTime()
): boolean {
  return new Date(ev.start).getTime() + ev.durationMin * 60000 < nowMs
}

export function isEventFree(ev: TempoEvent): boolean {
  return ev.price.toLowerCase().includes('free')
}

export function isEventFull(ev: TempoEvent): boolean {
  return ev.capacity > 0 && ev.goingCount >= ev.capacity
}

export function seatsRemaining(ev: TempoEvent): number | null {
  if (ev.capacity <= 0) return null
  return Math.max(0, ev.capacity - ev.goingCount)
}

export function fillRatio(ev: TempoEvent): number {
  if (ev.capacity <= 0) return 0
  return Math.min(1, Math.max(0, ev.goingCount / ev.capacity))
}

export function filterAndSortEvents(
  events: TempoEvent[],
  filters: EventFilters,
  nowMs: number = new Date(TODAY_REF_ISO).getTime()
): TempoEvent[] {
  const q = filters.search.trim().toLowerCase()
  return events
    .filter((ev) => {
      if (filters.format !== 'all' && ev.format !== filters.format)
        return false
      if (filters.topic !== 'all' && ev.topic !== filters.topic)
        return false
      if (filters.city !== 'all' && ev.city !== filters.city)
        return false
      if (filters.freeOnly && !isEventFree(ev)) return false
      if (filters.hidePast && isEventPast(ev, nowMs)) return false
      if (filters.hideFull && isEventFull(ev)) return false
      if (q) {
        const hay = [
          ev.title,
          ev.topic,
          ev.format,
          ev.city ?? '',
          ev.venue ?? '',
          ev.platform ?? '',
          ev.desc
        ]
          .join(' ')
          .toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
    .sort(
      (a, b) =>
        new Date(a.start).getTime() - new Date(b.start).getTime()
    )
}

export function layoutOverlaps(items: OverlapItem[]): PlacedItem[] {
  if (items.length === 0) return []
  const sorted = items
    .slice()
    .sort((a, b) => a.startMin - b.startMin || b.endMin - a.endMin)
  const placed: PlacedItem[] = []
  let cluster: OverlapItem[] = []
  let clusterEnd = -1

  const flushCluster = () => {
    if (cluster.length === 0) return
    const colEnds: number[] = []
    for (const item of cluster) {
      let assigned = -1
      for (let i = 0; i < colEnds.length; i++) {
        if ((colEnds[i] ?? 0) <= item.startMin) {
          assigned = i
          break
        }
      }
      if (assigned === -1) {
        assigned = colEnds.length
        colEnds.push(item.endMin)
      } else {
        colEnds[assigned] = item.endMin
      }
      item.col = assigned
    }
    const cols = Math.max(1, colEnds.length)
    for (const item of cluster) {
      placed.push({ ...item, col: item.col ?? 0, cols })
    }
    cluster = []
    clusterEnd = -1
  }

  for (const item of sorted) {
    if (cluster.length > 0 && item.startMin >= clusterEnd) {
      flushCluster()
    }
    cluster.push({ ...item })
    clusterEnd = Math.max(clusterEnd, item.endMin)
  }
  flushCluster()
  return placed
}

export function detectConflicts(
  events: TempoEvent[],
  rsvps: Record<string, RsvpRecord>,
  nowMs: number = new Date(TODAY_REF_ISO).getTime()
): ConflictPair[] {
  const active = events
    .filter(
      (ev) =>
        rsvps[ev.id]?.status === 'going' && !isEventPast(ev, nowMs)
    )
    .sort(
      (a, b) =>
        new Date(a.start).getTime() - new Date(b.start).getTime()
    )
  const pairs: ConflictPair[] = []
  for (let i = 0; i < active.length; i++) {
    const a = active[i]!
    const aStart = new Date(a.start).getTime()
    const aEnd = aStart + a.durationMin * 60000
    for (let j = i + 1; j < active.length; j++) {
      const b = active[j]!
      const bStart = new Date(b.start).getTime()
      const bEnd = bStart + b.durationMin * 60000
      if (bStart >= aEnd) break
      const overlapMin = Math.round(
        (Math.min(aEnd, bEnd) - bStart) / 60000
      )
      if (overlapMin > 0) {
        pairs.push({ a, b, overlapMin })
      }
    }
  }
  return pairs
}

const BACKSLASH_RE = /\\/g
const NEWLINE_RE = /\n/g
const COMMA_RE = /,/g
const SEMICOLON_RE = /;/g
const ICS_DASH_COLON_RE = /[-:]/g
const ICS_MS_RE = /\.\d{3}Z$/

export function escapeIcs(text: string): string {
  return String(text ?? '')
    .replace(BACKSLASH_RE, '\\\\')
    .replace(SEMICOLON_RE, '\\;')
    .replace(COMMA_RE, '\\,')
    .replace(NEWLINE_RE, '\\n')
}

function toIcsStamp(date: Date): string {
  return date
    .toISOString()
    .replace(ICS_MS_RE, 'Z')
    .replace(ICS_DASH_COLON_RE, '')
}

export function buildIcs(events: TempoEvent[]): string {
  const nowStamp = toIcsStamp(new Date(TODAY_REF_ISO))
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Tempo//Events//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH'
  ]
  for (const ev of events) {
    const start = new Date(ev.start)
    const end = new Date(start.getTime() + ev.durationMin * 60000)
    const loc =
      ev.format === 'virtual'
        ? ev.streamUrl || ev.platform || 'Online'
        : [ev.venue, ev.address, ev.city].filter(Boolean).join(', ')
    lines.push(
      'BEGIN:VEVENT',
      `UID:${ev.id}@tempo.local`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART:${toIcsStamp(start)}`,
      `DTEND:${toIcsStamp(end)}`,
      `SUMMARY:${escapeIcs(ev.title)}`,
      `DESCRIPTION:${escapeIcs(ev.desc)}`,
      `LOCATION:${escapeIcs(loc)}`,
      'END:VEVENT'
    )
  }
  lines.push('END:VCALENDAR')
  return lines.join('\r\n')
}

export function passCodeFor(evId: string): string {
  let h = 2166136261
  for (let i = 0; i < evId.length; i++) {
    h ^= evId.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  const token = (h >>> 0)
    .toString(36)
    .toUpperCase()
    .padStart(6, '0')
    .slice(0, 6)
  return `TMP-${evId
    .replace(/[^a-z0-9]/gi, '')
    .toUpperCase()
    .slice(0, 4)}-${token}`
}

/**
 * Equirectangular-inspired projection fitted cleanly inside 960x480 SVG viewBox
 * covering inhabited latitudes (-55 to 75) with crisp spacing across Europe, NA, Asia.
 */
export function projectGeoPoint(
  lat: number,
  lng: number,
  width: number = 960,
  height: number = 480
): { x: number; y: number } {
  const clampedLng = Math.max(-180, Math.min(180, lng))
  const clampedLat = Math.max(-55, Math.min(75, lat))
  const x = ((clampedLng + 180) / 360) * width
  const y = ((75 - clampedLat) / 130) * height
  return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 }
}

export function extractSummary(
  text: string,
  maxChars: number = 140
): string {
  const clean = text.trim().replace(/\s+/g, ' ')
  if (clean.length <= maxChars) return clean
  const sliced = clean.slice(0, maxChars)
  const lastSpace = sliced.lastIndexOf(' ')
  return `${(lastSpace > 40 ? sliced.slice(0, lastSpace) : sliced).trim()}…`
}

export function getNextFeaturedEvent(
  events: TempoEvent[],
  nowMs: number = new Date(TODAY_REF_ISO).getTime()
): TempoEvent | null {
  const live = events.find(
    (ev) => formatCountdown(ev, nowMs).state === 'live'
  )
  if (live) return live
  const upcoming = events
    .filter((ev) => !isEventPast(ev, nowMs))
    .sort(
      (a, b) =>
        new Date(a.start).getTime() - new Date(b.start).getTime()
    )
  return upcoming[0] ?? events[0] ?? null
}

export function serializeInitialData(): string {
  const payload: EventsInitialPayload = {
    members: MEMBERS,
    events: SEED_EVENTS,
    cities: CITY_COORDS,
    defaultRsvps: DEFAULT_RSVPS,
    defaultSaved: DEFAULT_SAVED,
    todayRefIso: TODAY_REF_ISO
  }
  return JSON.stringify(payload)
}
