import { getContext } from '#context'
import { CITY_NAMES, TIMEZONES, TOPICS } from './meta.ts'

import type { CalendarView, EventFormat, HourFmt } from './types.ts'

export interface EventsQueryState {
  format: 'all' | EventFormat
  city: string
  topic: string
  saved: boolean
  free: boolean
  showPast: boolean
  openOnly: boolean
  weekStart: 0 | 1
  hourFmt: HourFmt
  year: number
  month: number
  tz: string
  day: string
}

export const DEFAULT_EVENTS_QUERY: EventsQueryState = {
  format: 'all',
  city: 'all',
  topic: 'all',
  saved: false,
  free: false,
  showPast: false,
  openOnly: false,
  weekStart: 1,
  hourFmt: '24',
  year: 2026,
  month: 12,
  tz: 'UTC',
  day: ''
}

const VALID_FORMATS = new Set<'all' | EventFormat>([
  'all',
  'virtual',
  'physical',
  'hybrid'
])
const VALID_CITIES = new Set<string>(CITY_NAMES)
const VALID_TOPICS = new Set<string>(TOPICS)
const VALID_TIMEZONES = new Set<string>(TIMEZONES.map((t) => t.id))
const DAY_KEY_RE = /^\d{4}-\d{2}-\d{2}$/

export function shiftMonth(
  year: number,
  month: number,
  delta: number
): { year: number; month: number } {
  const total = year * 12 + (month - 1) + delta
  const nextYear = Math.floor(total / 12)
  const nextMonth = ((total % 12) + 12) % 12 + 1
  return { year: nextYear, month: nextMonth }
}

export function parseEventsQuery(): EventsQueryState {
  const ctx = getContext()
  const url = new URL(ctx.request.url)
  const sp = url.searchParams

  const rawFmt = sp.get('format') ?? 'all'
  const format = VALID_FORMATS.has(rawFmt as 'all' | EventFormat)
    ? (rawFmt as 'all' | EventFormat)
    : 'all'

  const rawCity = sp.get('city') ?? 'all'
  const city = VALID_CITIES.has(rawCity) ? rawCity : 'all'

  const rawTopic = sp.get('topic') ?? 'all'
  const topic = VALID_TOPICS.has(rawTopic) ? rawTopic : 'all'

  const rawYear = Number(sp.get('year'))
  const year = Number.isInteger(rawYear) && rawYear >= 2020 && rawYear <= 2035
    ? rawYear
    : DEFAULT_EVENTS_QUERY.year

  const rawMonth = Number(sp.get('month'))
  const month = Number.isInteger(rawMonth) && rawMonth >= 1 && rawMonth <= 12
    ? rawMonth
    : DEFAULT_EVENTS_QUERY.month

  const rawTz = sp.get('tz') ?? 'UTC'
  const tz = rawTz !== 'local' && VALID_TIMEZONES.has(rawTz) ? rawTz : 'UTC'

  const rawDay = sp.get('day') ?? ''
  const day = DAY_KEY_RE.test(rawDay) ? rawDay : ''

  return {
    format,
    city,
    topic,
    saved: sp.get('saved') === '1',
    free: sp.get('free') === '1',
    showPast: sp.get('past') === '1',
    openOnly: sp.get('open') === '1',
    weekStart: sp.get('weekStart') === '0' ? 0 : 1,
    hourFmt: sp.get('hourFmt') === '12' ? '12' : '24',
    year,
    month,
    tz,
    day
  }
}

export function eventsViewBasePath(view: CalendarView): string {
  if (view === 'month') {
    return '/events/month'
  }
  if (view === 'week') {
    return '/events/week'
  }
  if (view === 'map') {
    return '/events/map'
  }
  return '/events'
}

export function buildEventsHref(
  query: EventsQueryState,
  overrides: Partial<EventsQueryState> = {},
  basePath = '/events'
): string {
  const next: EventsQueryState = { ...query, ...overrides }
  const sp = new URLSearchParams()

  if (next.format && next.format !== 'all') {
    sp.set('format', next.format)
  }
  if (next.city && next.city !== 'all') {
    sp.set('city', next.city)
  }
  if (next.topic && next.topic !== 'all') {
    sp.set('topic', next.topic)
  }
  if (next.saved) {
    sp.set('saved', '1')
  }
  if (next.free) {
    sp.set('free', '1')
  }
  if (next.showPast) {
    sp.set('past', '1')
  }
  if (next.openOnly) {
    sp.set('open', '1')
  }
  if (next.weekStart === 0) {
    sp.set('weekStart', '0')
  }
  if (next.hourFmt === '12') {
    sp.set('hourFmt', '12')
  }
  if (next.year !== DEFAULT_EVENTS_QUERY.year) {
    sp.set('year', String(next.year))
  }
  if (next.month !== DEFAULT_EVENTS_QUERY.month) {
    sp.set('month', String(next.month))
  }
  if (next.tz && next.tz !== 'UTC') {
    sp.set('tz', next.tz)
  }
  if (next.day && basePath === '/events/month') {
    sp.set('day', next.day)
  }

  const qs = sp.toString()
  return qs ? `${basePath}?${qs}` : basePath
}

export function eventDetailHref(id: string): string {
  return `/events/${encodeURIComponent(id)}`
}
