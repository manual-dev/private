import { WeekView } from '../Calendar/index.tsx'
import { SEED_EVENTS, TODAY_REF_ISO, getParts } from '../data.ts'
import { EventsLayout, filterEventsByQuery } from '../layout.tsx'
import { parseEventsQuery } from '../query.ts'

export const route = '/events/week'

export function EventsWeekPageView() {
  const query = parseEventsQuery()
  const nowMs = new Date(TODAY_REF_ISO).getTime()
  const todayKey = getParts(new Date(TODAY_REF_ISO), 'UTC').key
  const filtered = filterEventsByQuery(SEED_EVENTS, query, nowMs)

  return (
    <EventsLayout
      activeView='week'
      query={query}
      routeMode
      filteredCount={filtered.length}
    >
      <WeekView events={filtered} todayKey={todayKey} visible />
    </EventsLayout>
  )
}

export default EventsWeekPageView
