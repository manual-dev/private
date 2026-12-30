import { Icon } from '#ui'
import { WindowHeader } from '../../Window/index.tsx'
import * as browser from './browser.ts'
import * as css from './style.css'

const DEFAULT_YEAR = 2026
const DEFAULT_MONTH = 12

const TIMEZONES = [
  { id: 'Asia/Tbilisi', label: 'Tbilisi · UTC+4' },
  { id: 'UTC', label: 'UTC' },
  { id: 'Europe/London', label: 'London · GMT' },
  { id: 'Europe/Berlin', label: 'Berlin · CET' },
  { id: 'Europe/Lisbon', label: 'Lisbon · WET' },
  { id: 'America/New_York', label: 'New York · EST' },
  { id: 'Asia/Tokyo', label: 'Tokyo · JST' }
] as const

const VIEW_TABS = [
  { id: 'agenda', label: 'Agenda', icon: 'list' },
  { id: 'month', label: 'Month', icon: 'calendar-dots' },
  { id: 'week', label: 'Week', icon: 'grid-four' },
  { id: 'map', label: 'Map', icon: 'map-trifold' }
] as const

type CalendarView = 'agenda' | 'month' | 'week' | 'map'

interface TopbarQuery {
  format: string
  city: string
  topic: string
  saved: boolean
  free: boolean
  showPast: boolean
  openOnly: boolean
  weekStart: 0 | 1
  hourFmt: '12' | '24'
  year: number
  month: number
  tz: string
  day: string
}

const DEFAULT_QUERY: TopbarQuery = {
  format: 'all',
  city: 'all',
  topic: 'all',
  saved: false,
  free: false,
  showPast: false,
  openOnly: false,
  weekStart: 1,
  hourFmt: '24',
  year: DEFAULT_YEAR,
  month: DEFAULT_MONTH,
  tz: 'UTC',
  day: ''
}

function eventsViewBasePath(view: CalendarView): string {
  if (view === 'month') {
    return '/events/month'
  }
  if (view === 'week') {
    return '/events/week'
  }
  if (view === 'map') {
    return '/events/map'
  }
  return '/events'
}

function shiftMonth(year: number, month: number, delta: number) {
  const total = year * 12 + (month - 1) + delta
  return {
    year: Math.floor(total / 12),
    month: (((total % 12) + 12) % 12) + 1
  }
}

function formatMonthShort(year: number, month: number): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC'
  }).format(new Date(Date.UTC(year, month - 1, 1, 12, 0, 0)))
}

function buildEventsHref(
  query: TopbarQuery,
  overrides: Partial<TopbarQuery> = {},
  basePath = '/events'
): string {
  const next = { ...query, ...overrides }
  const sp = new URLSearchParams()
  if (next.format && next.format !== 'all') {
    sp.set('format', next.format)
  }
  if (next.city && next.city !== 'all') {
    sp.set('city', next.city)
  }
  if (next.topic && next.topic !== 'all') {
    sp.set('topic', next.topic)
  }
  if (next.saved) {
    sp.set('saved', '1')
  }
  if (next.free) {
    sp.set('free', '1')
  }
  if (next.showPast) {
    sp.set('past', '1')
  }
  if (next.openOnly) {
    sp.set('open', '1')
  }
  if (next.weekStart === 0) {
    sp.set('weekStart', '0')
  }
  if (next.hourFmt === '12') {
    sp.set('hourFmt', '12')
  }
  if (next.year !== DEFAULT_YEAR) {
    sp.set('year', String(next.year))
  }
  if (next.month !== DEFAULT_MONTH) {
    sp.set('month', String(next.month))
  }
  if (next.tz && next.tz !== 'UTC') {
    sp.set('tz', next.tz)
  }
  if (next.day && basePath === '/events/month') {
    sp.set('day', next.day)
  }
  const qs = sp.toString()
  return qs ? `${basePath}?${qs}` : basePath
}

export function Topbar({
  activeView = 'agenda',
  query = DEFAULT_QUERY
}: {
  activeView?: CalendarView
  query?: TopbarQuery
}) {
  const basePath = eventsViewBasePath(activeView)
  const prev = shiftMonth(query.year, query.month, -1)
  const next = shiftMonth(query.year, query.month, 1)

  return (
    <WindowHeader
      actions={
        <>
          <label
            class={css.tzWrap}
            title='Display timezone'
          >
            <Icon
              name='clock'
              size={13}
            />
            <select
              id='ev-tz-select'
              class={css.tzSelect}
              aria-label='Timezone'
              onchange={browser.changeTimezone}
            >
              {TIMEZONES.map((tz) => (
                <option
                  value={tz.id}
                  selected={query.tz === tz.id}
                >
                  {tz.label}
                </option>
              ))}
            </select>
          </label>

          <button
            type='button'
            class={css.actionPrimary}
            id='ev-host-btn'
            onclick={browser.openHost}
          >
            <Icon
              name='plus'
              size={14}
            />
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
              href={buildEventsHref(
                query,
                {},
                eventsViewBasePath(tab.id)
              )}
              class={css.viewTab}
              data-view={tab.id}
              data-active={active ? 'true' : 'false'}
              aria-current={active ? 'page' : undefined}
            >
              <Icon
                name={tab.icon}
                size={14}
              />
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
          class={css.actionIcon}
          data-size='sm'
          id='ev-prev-btn'
          aria-label='Previous month'
        >
          <Icon
            name='caret-left'
            size={14}
          />
        </a>
        <a
          href={buildEventsHref(
            query,
            { year: DEFAULT_YEAR, month: DEFAULT_MONTH, day: '' },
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
          class={css.actionIcon}
          data-size='sm'
          id='ev-next-btn'
          aria-label='Next month'
        >
          <Icon
            name='caret-right'
            size={14}
          />
        </a>
        <span
          class={css.periodLabel}
          id='ev-period-label'
        >
          {formatMonthShort(query.year, query.month)}
        </span>
      </div>
    </WindowHeader>
  )
}
