import { Agenda } from './Agenda/index.tsx'
import {
  EventsLayout,
  filterEventsByQuery,
  hasEventsQuery
} from './layout.tsx'
import { TODAY_REF_ISO } from './meta.ts'
import { listEvents, listSavedEventIds } from './api.ts'
import { parseEventsQuery } from './href.ts'
import { getNextFeaturedEvent, getParts } from './utils.ts'

import type { TempoEvent } from './types.ts'

export const route = '/events'

export async function EventsView() {
  const query = parseEventsQuery()
  const [events, savedIds] = await Promise.all([
    listEvents(),
    listSavedEventIds()
  ])
  const nowMs = new Date(TODAY_REF_ISO).getTime()
  const todayKey = getParts(new Date(TODAY_REF_ISO), query.tz).key
  const filtered = filterEventsByQuery(events, query, nowMs, savedIds)
  const featured =
    getNextFeaturedEvent(filtered, nowMs) ?? filtered[0] ?? null

  const groupedAgenda: { key: string; items: TempoEvent[] }[] = []
  for (const ev of filtered) {
    const key = getParts(new Date(ev.start), query.tz).key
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
        query={query}
      />
    </EventsLayout>
  )
}

export default EventsView
