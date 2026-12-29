import Shell from '../Shell/index.tsx'
import {
  Window,
  WindowContext,
  WindowSidebar
} from '../Window/index.tsx'
import { Aside, AsideTabs } from './Aside/index.tsx'
import * as browser from './browser.ts'
import { TODAY_REF_ISO } from './meta.ts'
import { Overlays } from './Overlays/index.tsx'
import {
  listEvents,
  listEventsRsvps,
  listSavedEventIds
} from './api.ts'
import { eventsViewBasePath } from './href.ts'
import { Sidebar } from './Sidebar/index.tsx'
import * as css from './style.css'
import { Topbar } from './Topbar/index.tsx'
import {
  detectConflicts,
  getNextFeaturedEvent,
  isEventFree,
  isEventFull,
  isEventPast
} from './utils.ts'

import type { EventsQueryState } from './href.ts'
import type { CalendarView, TempoEvent } from './types.ts'

export function filterEventsByQuery(
  events: TempoEvent[],
  query: EventsQueryState,
  nowMs: number,
  savedIds: string[] = []
): TempoEvent[] {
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

export function hasEventsQuery(query: EventsQueryState): boolean {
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

export async function EventsLayout({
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
  const [events, rsvps, savedIds] = await Promise.all([
    listEvents(),
    listEventsRsvps(),
    listSavedEventIds()
  ])
  const nowMs = new Date(TODAY_REF_ISO).getTime()
  const conflicts = detectConflicts(events, rsvps, nowMs)
  const upcomingSorted = events.filter((ev) => !isEventPast(ev, nowMs))
  const featured =
    activeEvent ??
    getNextFeaturedEvent(events, nowMs) ??
    events[0]!
  const goingCount = Object.values(rsvps).filter(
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
                savedCount={savedIds.length}
                query={query}
                basePath={basePath}
                hasFilters={hasEventsQuery(query)}
              />
            </WindowSidebar>
          }
          header={<Topbar activeView={activeView} query={query} />}
          context={
            <WindowContext
              label='Event inspector'
              head={<AsideTabs goingCount={goingCount} />}
            >
              <Aside featured={featured} nowMs={nowMs} query={query} />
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
