import { MonthView } from '../Calendar/index.tsx'
import { SEED_EVENTS, TODAY_REF_ISO, getParts } from '../data.ts'
import { EventsLayout, filterEventsByQuery } from '../layout.tsx'
import { parseEventsQuery } from '../query.ts'

export const route = '/events/month'

export function EventsMonthPageView() {
  const query = parseEventsQuery()
  const nowMs = new Date(TODAY_REF_ISO).getTime()
  const todayKey = getParts(new Date(TODAY_REF_ISO), 'UTC').key
  const filtered = filterEventsByQuery(SEED_EVENTS, query, nowMs)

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
