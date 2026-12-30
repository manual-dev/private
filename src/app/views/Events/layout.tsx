import { getContext } from '#context'
import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../lib/auth.ts'
import { Icon } from '#ui'
import { CommandPalette, Lightbox } from '#sense'
import Shell from '../Shell/index.tsx'
import {
  Window,
  WindowContext,
  WindowSidebar
} from '../Window/index.tsx'
import { Agenda } from './Agenda/index.tsx'
import { Aside, AsideTabs } from './Aside/index.tsx'
import { MonthView, WeekView } from './Calendar/index.tsx'
import { EventDetail } from './Detail/index.tsx'
import { HostEventDialog } from './HostEventDialog/index.tsx'
import { LiveRoomDialog } from './LiveRoomDialog/index.tsx'
import { MapView } from './Map/index.tsx'
import { QrPassDialog } from './QrPassDialog/index.tsx'
import { Sidebar } from './Sidebar/index.tsx'
import { Topbar } from './Topbar/index.tsx'
import * as css from './style.css'

type EventFormat = 'virtual' | 'physical' | 'hybrid'
type CalendarView = 'agenda' | 'month' | 'week' | 'map'
export type EventsMode = CalendarView | 'detail'

interface LayoutEvent {
  id: string
  title: string
  format: EventFormat
  topic: string
  start: string
  durationMin: number
  hostId: string
  city?: string
  venue?: string
  platform?: string
  lat: number | null
  lng: number | null
  capacity: number
  goingCount: number
  price: string
  access: string[]
  image: string
  desc: string
}

interface EventsQueryState {
  format: 'all' | EventFormat
  city: string
  topic: string
  saved: boolean
  free: boolean
  showPast: boolean
  openOnly: boolean
  weekStart: 0 | 1
  hourFmt: '12' | '24'
  year: number
  month: number
  tz: string
  day: string
}

const TODAY_REF_ISO = '2026-12-20T02:51:00Z'
const DEFAULT_YEAR = 2026
const DEFAULT_MONTH = 12

const VALID_FORMATS = new Set([
  'all',
  'virtual',
  'physical',
  'hybrid'
])
const VALID_CITIES = new Set([
  'Tbilisi',
  'London',
  'New York',
  'Berlin',
  'Lisbon',
  'Tokyo'
])
const VALID_TOPICS = new Set([
  'design',
  'engineering',
  'typography',
  'craft',
  'community',
  'audio',
  'architecture'
])
const VALID_TIMEZONES = new Set([
  'Asia/Tbilisi',
  'UTC',
  'Europe/London',
  'Europe/Berlin',
  'Europe/Lisbon',
  'America/New_York',
  'Asia/Tokyo'
])
const DAY_KEY_RE = /^\d{4}-\d{2}-\d{2}$/

const SPRITE_ICONS = [
  'qr-code',
  'ticket',
  'calendar-plus',
  'arrow-up',
  'pencil-simple',
  'trash',
  'info',
  'wheelchair',
  'video-camera',
  'video-camera-slash',
  'microphone',
  'microphone-slash',
  'closed-captioning',
  'speaker-high',
  'copy',
  'bookmark-simple',
  'download-simple',
  'warning-circle',
  'corners-out',
  'plus',
  'check',
  'clock',
  'map-pin',
  'globe'
] as const

function pad2(n: number): string {
  return String(Math.floor(Math.abs(n))).padStart(2, '0')
}

function getDateKey(date: Date, tz: string): string {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
  const out: Record<string, string> = {}
  for (const p of fmt.formatToParts(date)) {
    if (p.type !== 'literal') {
      out[p.type] = p.value
    }
  }
  return `${Number(out.year ?? 2026)}-${pad2(Number(out.month ?? 1))}-${pad2(Number(out.day ?? 1))}`
}

function parseEventsQuery(requestUrl: string): EventsQueryState {
  const sp = new URL(requestUrl).searchParams
  const rawFmt = sp.get('format') ?? 'all'
  const rawCity = sp.get('city') ?? 'all'
  const rawTopic = sp.get('topic') ?? 'all'
  const rawYear = Number(sp.get('year'))
  const rawMonth = Number(sp.get('month'))
  const rawTz = sp.get('tz') ?? 'UTC'
  const rawDay = sp.get('day') ?? ''

  return {
    format: VALID_FORMATS.has(rawFmt)
      ? (rawFmt as 'all' | EventFormat)
      : 'all',
    city: VALID_CITIES.has(rawCity) ? rawCity : 'all',
    topic: VALID_TOPICS.has(rawTopic) ? rawTopic : 'all',
    saved: sp.get('saved') === '1',
    free: sp.get('free') === '1',
    showPast: sp.get('past') === '1',
    openOnly: sp.get('open') === '1',
    weekStart: sp.get('weekStart') === '0' ? 0 : 1,
    hourFmt: sp.get('hourFmt') === '12' ? '12' : '24',
    year:
      Number.isInteger(rawYear) && rawYear >= 2020 && rawYear <= 2035
        ? rawYear
        : DEFAULT_YEAR,
    month:
      Number.isInteger(rawMonth) && rawMonth >= 1 && rawMonth <= 12
        ? rawMonth
        : DEFAULT_MONTH,
    tz: VALID_TIMEZONES.has(rawTz) ? rawTz : 'UTC',
    day: DAY_KEY_RE.test(rawDay) ? rawDay : ''
  }
}

function eventsViewBasePath(view: CalendarView): string {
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

function isEventPast(ev: LayoutEvent, nowMs: number): boolean {
  return new Date(ev.start).getTime() + ev.durationMin * 60000 < nowMs
}

function isEventFree(ev: LayoutEvent): boolean {
  return ev.price.toLowerCase().includes('free')
}

function isEventFull(ev: LayoutEvent): boolean {
  return ev.capacity > 0 && ev.goingCount >= ev.capacity
}

function getNextFeaturedEvent(
  events: LayoutEvent[],
  nowMs: number
): LayoutEvent | null {
  const live = events.find((ev) => {
    const startMs = new Date(ev.start).getTime()
    return (
      nowMs >= startMs && nowMs < startMs + ev.durationMin * 60000
    )
  })
  if (live) {
    return live
  }
  const upcoming = events
    .filter((ev) => !isEventPast(ev, nowMs))
    .sort(
      (a, b) =>
        new Date(a.start).getTime() - new Date(b.start).getTime()
    )
  return upcoming[0] ?? events[0] ?? null
}

function countConflicts(
  events: LayoutEvent[],
  rsvps: Record<string, string>,
  nowMs: number
): number {
  const active = events
    .filter(
      (ev) => rsvps[ev.id] === 'going' && !isEventPast(ev, nowMs)
    )
    .sort(
      (a, b) =>
        new Date(a.start).getTime() - new Date(b.start).getTime()
    )
  let count = 0
  for (let i = 0; i < active.length; i++) {
    const a = active[i]!
    const aEnd = new Date(a.start).getTime() + a.durationMin * 60000
    for (let j = i + 1; j < active.length; j++) {
      const b = active[j]!
      const bStart = new Date(b.start).getTime()
      if (bStart >= aEnd) {
        break
      }
      const bEnd = bStart + b.durationMin * 60000
      if (Math.min(aEnd, bEnd) > bStart) {
        count++
      }
    }
  }
  return count
}

function filterEvents(
  events: LayoutEvent[],
  query: EventsQueryState,
  nowMs: number,
  savedIds: string[]
): LayoutEvent[] {
  return events.filter((ev) => {
    if (query.saved && !savedIds.includes(ev.id)) {
      return false
    }
    if (query.format !== 'all' && ev.format !== query.format) {
      return false
    }
    if (query.city !== 'all' && ev.city !== query.city) {
      return false
    }
    if (query.topic !== 'all' && ev.topic !== query.topic) {
      return false
    }
    if (query.free && !isEventFree(ev)) {
      return false
    }
    if (query.openOnly && isEventFull(ev)) {
      return false
    }
    if (!query.saved && !query.showPast && isEventPast(ev, nowMs)) {
      return false
    }
    return true
  })
}

function hasEventsQuery(query: EventsQueryState): boolean {
  return (
    query.format !== 'all' ||
    query.city !== 'all' ||
    query.topic !== 'all' ||
    query.saved ||
    query.free ||
    query.showPast ||
    query.openOnly
  )
}

async function listLayoutEvents(): Promise<LayoutEvent[]> {
  const db = await getSession()
  const [rows] = await db
    .query<
      [
        Array<{
          id: RecordId
          title: string
          format: EventFormat
          topic: string
          starts_at?: string | Date
          duration_min: number
          host: RecordId
          city?: string | null
          venue?: string | null
          platform?: string | null
          lat?: number | null
          lng?: number | null
          capacity: number
          going_count: number
          price: string
          access?: string[]
          image: string
          description: string
        }>
      ]
    >(surql`
      SELECT
        id, title, format, topic, starts_at, duration_min, host,
        city, venue, platform, lat, lng, capacity, going_count, price,
        access, image, description
      FROM event
      ORDER BY starts_at ASC
    `)
    .collect()
  return (rows ?? []).map((row) => ({
    id: idStr(row.id),
    title: row.title ?? '',
    format: row.format ?? 'virtual',
    topic: row.topic ?? 'community',
    start: row.starts_at
      ? new Date(String(row.starts_at)).toISOString()
      : '',
    durationMin: Number(row.duration_min ?? 60),
    hostId: idStr(row.host),
    city: row.city ?? undefined,
    venue: row.venue ?? undefined,
    platform: row.platform ?? undefined,
    lat: typeof row.lat === 'number' ? row.lat : null,
    lng: typeof row.lng === 'number' ? row.lng : null,
    capacity: Number(row.capacity ?? 0),
    goingCount: Number(row.going_count ?? 0),
    price: row.price ?? 'Free',
    access: Array.isArray(row.access) ? row.access : [],
    image: row.image ?? '',
    desc: row.description ?? ''
  }))
}

async function listLayoutRsvps(): Promise<Record<string, string>> {
  const user = await getCurrentUser()
  if (!user) return {}
  const db = await getSession()
  const [rows] = await db
    .query<[Array<{ out: RecordId; status: string }>]>(surql`
      SELECT out, status FROM attends
      WHERE in = ${new RecordId('user', user.id)} AND record::tb(out) = 'event'
    `)
    .collect()
  const out: Record<string, string> = {}
  for (const row of rows ?? []) {
    out[idStr(row.out)] = row.status
  }
  return out
}

async function listLayoutSavedIds(): Promise<string[]> {
  const user = await getCurrentUser()
  if (!user) return []
  const db = await getSession()
  const [rows] = await db
    .query<[Array<{ out: RecordId }>]>(surql`
      SELECT out FROM bookmarked
      WHERE in = ${new RecordId('user', user.id)} AND record::tb(out) = 'event'
    `)
    .collect()
  return (rows ?? []).map((r) => idStr(r.out))
}

export async function EventsLayout({
  mode,
  eventId
}: {
  mode: EventsMode
  eventId?: string
}) {
  const ctx = getContext()
  const query = parseEventsQuery(ctx.request.url)
  const [events, rsvps, savedIds] = await Promise.all([
    listLayoutEvents(),
    listLayoutRsvps(),
    listLayoutSavedIds()
  ])
  const nowMs = new Date(TODAY_REF_ISO).getTime()
  const activeView: CalendarView = mode === 'detail' ? 'agenda' : mode
  const filtered = filterEvents(events, query, nowMs, savedIds)
  const detailEvent =
    mode === 'detail' && eventId
      ? (events.find((ev) => ev.id === eventId) ?? null)
      : null

  if (mode === 'detail' && !detailEvent) {
    ctx.statusCode = 404
  }

  const upcomingSorted = events.filter(
    (ev) => !isEventPast(ev, nowMs)
  )
  const featuredAgenda =
    getNextFeaturedEvent(filtered, nowMs) ?? filtered[0] ?? null
  const activeEvent = mode === 'detail' ? detailEvent : featuredAgenda
  const asideFeatured =
    activeEvent ?? getNextFeaturedEvent(events, nowMs) ?? events[0]!
  const conflictCount = countConflicts(events, rsvps, nowMs)
  const goingCount = Object.values(rsvps).filter(
    (status) =>
      status === 'going' ||
      status === 'maybe' ||
      status === 'waitlist'
  ).length
  const basePath = eventsViewBasePath(activeView)
  const routeMode = mode !== 'agenda' || hasEventsQuery(query)
  const hasFilters = hasEventsQuery(query)

  const todayKeyAgenda = getDateKey(new Date(TODAY_REF_ISO), query.tz)
  const todayKeyUtc = getDateKey(new Date(TODAY_REF_ISO), 'UTC')
  const groupedAgenda: { key: string; items: LayoutEvent[] }[] = []
  if (mode === 'agenda') {
    for (const ev of filtered) {
      const key = getDateKey(new Date(ev.start), query.tz)
      const prev = groupedAgenda[groupedAgenda.length - 1]
      if (prev && prev.key === key) {
        prev.items.push(ev)
      } else {
        groupedAgenda.push({ key, items: [ev] })
      }
    }
  }

  return (
    <Shell>
      <div
        class={css.root}
        id='events-root'
        data-view={activeView}
        data-event-id={activeEvent?.id ?? ''}
        data-format={query.format}
        data-city={query.city}
        data-topic={query.topic}
        data-saved={query.saved ? '1' : '0'}
        data-route-mode={routeMode ? 'true' : undefined}
      >
        <Window
          sidebar={
            <WindowSidebar
              label='Events sidebar'
              title='Events'
              count={
                mode === 'detail'
                  ? upcomingSorted.length
                  : filtered.length
              }
              countId='ev-side-count'
            >
              <Sidebar
                upcomingCount={upcomingSorted.length}
                goingCount={goingCount}
                conflictCount={conflictCount}
                savedCount={savedIds.length}
                query={query}
                basePath={basePath}
                hasFilters={hasFilters}
              />
            </WindowSidebar>
          }
          header={
            <Topbar
              activeView={activeView}
              query={query}
            />
          }
          context={
            <WindowContext
              label='Event inspector'
              head={<AsideTabs goingCount={goingCount} />}
            >
              <Aside
                featured={asideFeatured}
                nowMs={nowMs}
                query={query}
              />
            </WindowContext>
          }
        >
          {mode === 'agenda' ? (
            <Agenda
              featured={featuredAgenda}
              groupedAgenda={groupedAgenda}
              nowMs={nowMs}
              todayKey={todayKeyAgenda}
              query={query}
            />
          ) : null}
          {mode === 'month' ? (
            <MonthView
              events={filtered}
              todayKey={todayKeyUtc}
              year={query.year}
              month={query.month}
              query={query}
              visible
            />
          ) : null}
          {mode === 'week' ? (
            <WeekView
              events={filtered}
              todayKey={todayKeyUtc}
              query={query}
              visible
            />
          ) : null}
          {mode === 'map' ? (
            <MapView
              events={filtered}
              query={query}
              visible
            />
          ) : null}
          {mode !== 'agenda' &&
          mode !== 'month' &&
          mode !== 'week' &&
          mode !== 'map' ? (
            <EventDetail
              eventId={eventId ?? ''}
              nowMs={nowMs}
              tz={query.tz}
              hourFmt={query.hourFmt}
            />
          ) : null}
        </Window>

        <HostEventDialog />
        <QrPassDialog />
        <LiveRoomDialog />
        <Lightbox
          id='ev-lightbox'
          label='Image preview'
          openEvent='events:open-lightbox'
        />
        <CommandPalette
          id='ev-palette'
          label='Search events and commands'
          placeholder='Jump to events, cities, views, or timezones…'
          openEvent='events:open-palette'
          items={[
            {
              id: 'host',
              label: 'Host an event',
              hint: 'Action',
              event: 'events:open-host',
              searchText: 'host create new event'
            },
            {
              id: 'week',
              label: 'Switch to Week view',
              hint: 'View',
              href: '/events/week'
            },
            {
              id: 'month',
              label: 'Switch to Month view',
              hint: 'View',
              href: '/events/month'
            },
            {
              id: 'map',
              label: 'Switch to Map view',
              hint: 'View',
              href: '/events/map'
            }
          ]}
        />

        <div
          hidden
          aria-hidden='true'
        >
          {SPRITE_ICONS.map((name) => (
            <Icon
              name={name}
              size={14}
            />
          ))}
        </div>
      </div>
    </Shell>
  )
}
