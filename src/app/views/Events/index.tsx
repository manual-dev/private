import Shell from '../Shell/index.tsx'
import { Window } from '../Window/index.tsx'
import { Agenda } from './Agenda/index.tsx'
import { Aside, AsideHead } from './Aside/index.tsx'
import * as browser from './browser.ts'
import { MonthView, WeekView } from './Calendar/index.tsx'
import {
  DEFAULT_RSVPS,
  SEED_EVENTS,
  TODAY_REF_ISO,
  detectConflicts,
  getNextFeaturedEvent,
  getParts,
  isEventPast,
  serializeInitialData
} from './data.ts'
import type { TempoEvent } from './data.ts'
import { MapView } from './Map/index.tsx'
import { Overlays } from './Overlays/index.tsx'
import { Sidebar, SidebarHead } from './Sidebar/index.tsx'
import * as css from './style.css'
import { Topbar } from './Topbar/index.tsx'

export const route = '/events'

export function EventsView() {
  const nowMs = new Date(TODAY_REF_ISO).getTime()
  const todayKey = getParts(new Date(TODAY_REF_ISO), 'UTC').key
  const featured =
    getNextFeaturedEvent(SEED_EVENTS, nowMs) ?? SEED_EVENTS[0]!
  const conflicts = detectConflicts(SEED_EVENTS, DEFAULT_RSVPS, nowMs)
  const upcomingSorted = SEED_EVENTS.filter(
    (ev) => !isEventPast(ev, nowMs)
  ).sort(
    (a, b) =>
      new Date(a.start).getTime() - new Date(b.start).getTime()
  )
  const goingCount = Object.values(DEFAULT_RSVPS).filter(
    (r) =>
      r.status === 'going' ||
      r.status === 'maybe' ||
      r.status === 'waitlist'
  ).length

  const groupedAgenda: { key: string; items: TempoEvent[] }[] = []
  for (const ev of upcomingSorted) {
    const key = getParts(new Date(ev.start), 'UTC').key
    const prev = groupedAgenda[groupedAgenda.length - 1]
    if (prev && prev.key === key) {
      prev.items.push(ev)
    } else {
      groupedAgenda.push({ key, items: [ev] })
    }
  }

  return (
    <Shell>
      <div
        class={css.root}
        id='events-root'
        data-init={serializeInitialData()}
      >
        <Window
          sidebarHead={
            <SidebarHead upcomingCount={upcomingSorted.length} />
          }
          sidebar={
            <Sidebar
              upcomingCount={upcomingSorted.length}
              goingCount={goingCount}
              conflictCount={conflicts.length}
            />
          }
          topbar={<Topbar />}
          asideHead={<AsideHead goingCount={goingCount} />}
          aside={<Aside featured={featured} nowMs={nowMs} />}
        >
          <div
            class={css.filterRibbon}
            id='ev-filter-ribbon'
            hidden
          >
            <span id='ev-filter-ribbon-label' />
            <button
              type='button'
              class={css.ribbonClear}
              id='ev-ribbon-clear-btn'
              onclick={browser.resetFilters}
            >
              Clear
            </button>
          </div>

          <Agenda
            featured={featured}
            groupedAgenda={groupedAgenda}
            nowMs={nowMs}
            todayKey={todayKey}
          />

          <MonthView />

          <WeekView />

          <MapView />
        </Window>

        <Overlays />
      </div>
    </Shell>
  )
}

export default EventsView
