import { Icon } from '#ui'
import { WindowHeader } from '../../Window/index.tsx'
import { TIMEZONES } from '../meta.ts'
import {
  DEFAULT_EVENTS_QUERY,
  buildEventsHref,
  eventsViewBasePath,
  shiftMonth
} from '../href.ts'
import { formatMonthShort } from '../utils.ts'
import { openHostModal } from '../browser.ts'
import * as topbarBrowser from './browser.ts'
import * as css from './style.css'

import type { EventsQueryState } from '../href.ts'
import type { CalendarView } from '../types.ts'

const VIEW_TABS = [
  { id: 'agenda', label: 'Agenda', icon: 'list' },
  { id: 'month', label: 'Month', icon: 'calendar-dots' },
  { id: 'week', label: 'Week', icon: 'grid-four' },
  { id: 'map', label: 'Map', icon: 'map-trifold' }
] as const

export function Topbar({
  activeView = 'agenda',
  query = DEFAULT_EVENTS_QUERY
}: {
  activeView?: CalendarView
  query?: EventsQueryState
}) {
  const basePath = eventsViewBasePath(activeView)
  const prev = shiftMonth(query.year, query.month, -1)
  const next = shiftMonth(query.year, query.month, 1)

  return (
    <WindowHeader
      actions={
        <>
          <label class={css.tzWrap} title='Display timezone'>
            <Icon name='clock' size={13} />
            <select
              id='ev-tz-select'
              class={css.tzSelect}
              aria-label='Timezone'
              onchange={topbarBrowser.changeTimezone}
            >
              {TIMEZONES.filter((tz) => tz.id !== 'local').map((tz) => (
                <option value={tz.id} selected={query.tz === tz.id}>
                  {tz.label}
                </option>
              ))}
            </select>
          </label>

          <button
            type='button'
            class={css.primaryBtn}
            id='ev-host-btn'
            onclick={openHostModal}
          >
            <Icon name='plus' size={14} />
            <span>Host</span>
          </button>
        </>
      }
    >
      <nav
        class={css.viewTabs}
        id='ev-view-tabs'
        aria-label='Calendar view'
      >
        {VIEW_TABS.map((tab) => {
          const active = tab.id === activeView
          return (
            <a
              key={tab.id}
              href={buildEventsHref(query, {}, eventsViewBasePath(tab.id))}
              class={css.viewTab}
              data-view={tab.id}
              data-active={active ? 'true' : 'false'}
              aria-current={active ? 'page' : undefined}
            >
              <Icon name={tab.icon} size={14} />
              <span>{tab.label}</span>
            </a>
          )
        })}
      </nav>

      <div class={css.periodNav}>
        <a
          href={buildEventsHref(
            query,
            { year: prev.year, month: prev.month, day: '' },
            basePath
          )}
          class={css.iconBtn}
          data-size='sm'
          id='ev-prev-btn'
          aria-label='Previous month'
        >
          <Icon name='caret-left' size={14} />
        </a>
        <a
          href={buildEventsHref(
            query,
            {
              year: DEFAULT_EVENTS_QUERY.year,
              month: DEFAULT_EVENTS_QUERY.month,
              day: ''
            },
            basePath
          )}
          class={css.todayBtn}
          id='ev-today-btn'
        >
          Today
        </a>
        <a
          href={buildEventsHref(
            query,
            { year: next.year, month: next.month, day: '' },
            basePath
          )}
          class={css.iconBtn}
          data-size='sm'
          id='ev-next-btn'
          aria-label='Next month'
        >
          <Icon name='caret-right' size={14} />
        </a>
        <span class={css.periodLabel} id='ev-period-label'>
          {formatMonthShort(query.year, query.month)}
        </span>
      </div>
    </WindowHeader>
  )
}
