import { EventsLayout, filterEventsByQuery } from '../layout.tsx'
import { MapView } from '../Map/index.tsx'
import { TODAY_REF_ISO } from '../meta.ts'
import { listEvents, listSavedEventIds } from '../queries.ts'
import { parseEventsQuery } from '../query.ts'

export const route = '/events/map'

export async function EventsMapPageView() {
  const query = parseEventsQuery()
  const [events, savedIds] = await Promise.all([
    listEvents(),
    listSavedEventIds()
  ])
  const nowMs = new Date(TODAY_REF_ISO).getTime()
  const filtered = filterEventsByQuery(events, query, nowMs, savedIds)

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
