import { SEED_EVENTS, TODAY_REF_ISO } from '../data.ts'
import { EventsLayout, filterEventsByQuery } from '../layout.tsx'
import { MapView } from '../Map/index.tsx'
import { parseEventsQuery } from '../query.ts'

export const route = '/events/map'

export function EventsMapPageView() {
  const query = parseEventsQuery()
  const nowMs = new Date(TODAY_REF_ISO).getTime()
  const filtered = filterEventsByQuery(SEED_EVENTS, query, nowMs)

  return (
    <EventsLayout
      activeView='map'
      query={query}
      routeMode
      filteredCount={filtered.length}
    >
      <MapView events={filtered} query={query} visible />
    </EventsLayout>
  )
}

export default EventsMapPageView
