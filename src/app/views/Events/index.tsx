import { Agenda } from './Agenda/index.tsx'
import {
  SEED_EVENTS,
  TODAY_REF_ISO,
  getNextFeaturedEvent,
  getParts
} from './data.ts'
import {
  EventsLayout,
  filterEventsByQuery,
  hasEventsQuery
} from './layout.tsx'
import { parseEventsQuery } from './query.ts'

import type { TempoEvent } from './data.ts'

export const route = '/events'

export function EventsView() {
  const query = parseEventsQuery()
  const nowMs = new Date(TODAY_REF_ISO).getTime()
  const todayKey = getParts(new Date(TODAY_REF_ISO), 'UTC').key
  const filtered = filterEventsByQuery(SEED_EVENTS, query, nowMs)
  const featured =
    getNextFeaturedEvent(filtered, nowMs) ?? filtered[0] ?? null

  const groupedAgenda: { key: string; items: TempoEvent[] }[] = []
  for (const ev of filtered) {
    const key = getParts(new Date(ev.start), 'UTC').key
    const prev = groupedAgenda[groupedAgenda.length - 1]
    if (prev && prev.key === key) {
      prev.items.push(ev)
    } else {
      groupedAgenda.push({ key, items: [ev] })
    }
  }

  return (
    <EventsLayout
      activeView='agenda'
      query={query}
      activeEvent={featured}
      routeMode={hasEventsQuery(query)}
      filteredCount={filtered.length}
    >
      <Agenda
        featured={featured}
        groupedAgenda={groupedAgenda}
        nowMs={nowMs}
        todayKey={todayKey}
      />
    </EventsLayout>
  )
}

export default EventsView
