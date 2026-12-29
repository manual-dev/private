import { getContext } from '#context'
import { CITY_NAMES, TOPICS } from './meta.ts'

import type { CalendarView, EventFormat } from './types.ts'

export interface EventsQueryState {
  format: 'all' | EventFormat
  city: string
  topic: string
  saved: boolean
}

const VALID_FORMATS = new Set<'all' | EventFormat>([
  'all',
  'virtual',
  'physical',
  'hybrid'
])
const VALID_CITIES = new Set<string>(CITY_NAMES)
const VALID_TOPICS = new Set<string>(TOPICS)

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

  return {
    format,
    city,
    topic,
    saved: sp.get('saved') === '1'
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

  const qs = sp.toString()
  return qs ? `${basePath}?${qs}` : basePath
}

export function eventDetailHref(id: string): string {
  return `/events/${encodeURIComponent(id)}`
}
