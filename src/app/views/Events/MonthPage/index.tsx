import { MonthView } from '../Calendar/index.tsx'
import { EventsLayout, filterEventsByQuery } from '../layout.tsx'
import { TODAY_REF_ISO } from '../meta.ts'
import { listEvents, listSavedEventIds } from '../queries.ts'
import { parseEventsQuery } from '../query.ts'
import { getParts } from '../utils.ts'

export const route = '/events/month'

export async function EventsMonthPageView() {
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
      activeView='month'
      query={query}
      routeMode
      filteredCount={filtered.length}
    >
      <MonthView
        events={filtered}
        todayKey={todayKey}
        year={2026}
        month={12}
        visible
      />
    </EventsLayout>
  )
}

export default EventsMonthPageView
