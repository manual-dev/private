import Shell from '../Shell/index.tsx'
import {
  Window,
  WindowContext,
  WindowSidebar
} from '../Window/index.tsx'
import { Aside, AsideTabs } from './Aside/index.tsx'
import * as browser from './browser.ts'
import {
  DEFAULT_RSVPS,
  DEFAULT_SAVED,
  SEED_EVENTS,
  TODAY_REF_ISO,
  detectConflicts,
  getNextFeaturedEvent,
  isEventPast,
  serializeInitialData
} from './data.ts'
import { Overlays } from './Overlays/index.tsx'
import { eventsViewBasePath } from './query.ts'
import { Sidebar } from './Sidebar/index.tsx'
import * as css from './style.css'
import { Topbar } from './Topbar/index.tsx'

import type { CalendarView, TempoEvent } from './data.ts'
import type { EventsQueryState } from './query.ts'

export function filterEventsByQuery(
  events: TempoEvent[],
  query: EventsQueryState,
  nowMs: number
): TempoEvent[] {
  return events
    .filter((ev) => {
      if (query.saved && !DEFAULT_SAVED.includes(ev.id)) {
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
      if (!query.saved && isEventPast(ev, nowMs)) {
        return false
      }
      return true
    })
    .sort(
      (a, b) =>
        new Date(a.start).getTime() - new Date(b.start).getTime()
    )
}

export function hasEventsQuery(query: EventsQueryState): boolean {
  return (
    query.format !== 'all' ||
    query.city !== 'all' ||
    query.topic !== 'all' ||
    query.saved
  )
}

export function EventsLayout({
  activeView,
  query,
  activeEvent = null,
  routeMode = false,
  filteredCount,
  children
}: {
  activeView: CalendarView
  query: EventsQueryState
  activeEvent?: TempoEvent | null
  routeMode?: boolean
  filteredCount?: number
  children: unknown
}) {
  const nowMs = new Date(TODAY_REF_ISO).getTime()
  const conflicts = detectConflicts(SEED_EVENTS, DEFAULT_RSVPS, nowMs)
  const upcomingSorted = SEED_EVENTS.filter(
    (ev) => !isEventPast(ev, nowMs)
  ).sort(
    (a, b) =>
      new Date(a.start).getTime() - new Date(b.start).getTime()
  )
  const featured =
    activeEvent ??
    getNextFeaturedEvent(SEED_EVENTS, nowMs) ??
    SEED_EVENTS[0]!
  const goingCount = Object.values(DEFAULT_RSVPS).filter(
    (r) =>
      r.status === 'going' ||
      r.status === 'maybe' ||
      r.status === 'waitlist'
  ).length
  const basePath = eventsViewBasePath(activeView)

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
        data-init={serializeInitialData()}
        onload={browser.setupEvents}
      >
        <Window
          sidebar={
            <WindowSidebar
              label='Events sidebar'
              title='Events'
              count={filteredCount ?? upcomingSorted.length}
              countId='ev-side-count'
            >
              <Sidebar
                upcomingCount={upcomingSorted.length}
                goingCount={goingCount}
                conflictCount={conflicts.length}
                query={query}
                basePath={basePath}
              />
            </WindowSidebar>
          }
          header={<Topbar activeView={activeView} query={query} />}
          context={
            <WindowContext
              label='Event inspector'
              head={<AsideTabs goingCount={goingCount} />}
            >
              <Aside featured={featured} nowMs={nowMs} />
            </WindowContext>
          }
        >
          {children}
        </Window>

        <Overlays />
      </div>
    </Shell>
  )
}
