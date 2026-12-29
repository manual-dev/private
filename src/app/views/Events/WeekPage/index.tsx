import { WeekView } from '../Calendar/index.tsx'
import { EventsLayout, filterEventsByQuery } from '../layout.tsx'
import { TODAY_REF_ISO } from '../meta.ts'
import { listEvents, listSavedEventIds } from '../api.ts'
import { parseEventsQuery } from '../href.ts'
import { getParts } from '../utils.ts'

export const route = '/events/week'

export async function EventsWeekPageView() {
  const query = parseEventsQuery()
  const [events, savedIds] = await Promise.all([
    listEvents(),
    listSavedEventIds()
  ])
  const nowMs = new Date(TODAY_REF_ISO).getTime()
  const todayKey = getParts(new Date(TODAY_REF_ISO), 'UTC').key
  const filtered = filterEventsByQuery(events, query, nowMs, savedIds)

  return (
    <EventsLayout
      activeView='week'
      query={query}
      routeMode
      filteredCount={filtered.length}
    >
      <WeekView events={filtered} todayKey={todayKey} query={query} visible />
    </EventsLayout>
  )
}

export default EventsWeekPageView
