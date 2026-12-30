import { getContext } from '#context'
import { Form, Icon } from '#ui'
import * as api from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

import type { SidebarEventItem } from './api.ts'

const TODAY_REF_ISO = '2026-12-20T02:51:00Z'
const DEFAULT_YEAR = 2026
const DEFAULT_MONTH = 12

const CITY_NAMES = [
  'Tbilisi',
  'London',
  'New York',
  'Berlin',
  'Lisbon',
  'Tokyo'
] as const

const TOPICS = [
  'design',
  'engineering',
  'typography',
  'craft',
  'community',
  'audio',
  'architecture'
] as const

const FORMAT_FILTERS = [
  { id: 'all', label: 'All formats' },
  { id: 'virtual', label: 'Virtual' },
  { id: 'physical', label: 'In-person' },
  { id: 'hybrid', label: 'Hybrid' }
] as const

interface SidebarQuery {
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

const DEFAULT_QUERY: SidebarQuery = {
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

function buildEventsHref(
  query: SidebarQuery,
  overrides: Partial<SidebarQuery> = {},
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

function escapeIcs(text: string): string {
  return String(text ?? '')
    .replaceAll('\\', '\\\\')
    .replaceAll(';', '\\;')
    .replaceAll(',', '\\,')
    .replaceAll('\n', '\\n')
}

function toIcsStamp(date: Date): string {
  return date
    .toISOString()
    .replace(/\.\d{3}Z$/, 'Z')
    .replaceAll(/[-:]/g, '')
}

function buildIcs(events: SidebarEventItem[]): string {
  const nowStamp = toIcsStamp(new Date(TODAY_REF_ISO))
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Tempo//Events//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH'
  ]
  for (const ev of events) {
    const start = new Date(ev.start)
    const end = new Date(start.getTime() + ev.durationMin * 60000)
    const loc =
      ev.format === 'virtual'
        ? ev.streamUrl || ev.platform || 'Online'
        : [ev.venue, ev.address, ev.city].filter(Boolean).join(', ')
    lines.push(
      'BEGIN:VEVENT',
      `UID:${ev.id}@tempo.local`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART:${toIcsStamp(start)}`,
      `DTEND:${toIcsStamp(end)}`,
      `SUMMARY:${escapeIcs(ev.title)}`,
      `DESCRIPTION:${escapeIcs(ev.desc)}`,
      `LOCATION:${escapeIcs(loc)}`,
      'END:VEVENT'
    )
  }
  lines.push('END:VCALENDAR')
  return lines.join('\r\n')
}

export async function Sidebar({
  upcomingCount,
  goingCount,
  conflictCount,
  savedCount = 0,
  query = DEFAULT_QUERY,
  basePath = '/events',
  hasFilters = false
}: {
  upcomingCount: number
  goingCount: number
  conflictCount: number
  savedCount?: number
  query?: SidebarQuery
  basePath?: string
  hasFilters?: boolean
}) {
  const ctx = getContext()
  const events = await api.listSidebarEvents()
  const prefs = api.readEventsPrefs(
    ctx.request.headers.get('cookie') ?? ''
  )
  const icsHref = `data:text/calendar;charset=utf-8,${encodeURIComponent(buildIcs(events))}`

  return (
    <div class={css.sideBody}>
      <button
        type='button'
        class={css.searchTrigger}
        id='ev-open-palette-btn'
        onclick={browser.openPalette}
      >
        <Icon
          name='magnifying-glass'
          size={14}
        />
        <span>Search events…</span>
        <kbd>⌘K</kbd>
      </button>

      <div class={css.sideSection}>
        <a
          href={basePath}
          class={css.navRow}
          data-quick-filter='upcoming'
          data-active={!query.saved ? 'true' : 'false'}
        >
          <Icon
            name='calendar-blank'
            size={15}
          />
          <span>Upcoming</span>
          <small>{upcomingCount}</small>
        </a>
        <button
          type='button'
          class={css.navRow}
          onclick={browser.openGoingTab}
        >
          <Icon
            name='calendar-check'
            size={15}
          />
          <span>Going</span>
          <small id='ev-side-going-count'>{goingCount}</small>
        </button>
        <a
          href={buildEventsHref(
            query,
            { saved: !query.saved },
            basePath
          )}
          class={css.navRow}
          data-quick-filter='saved'
          data-active={query.saved ? 'true' : 'false'}
        >
          <Icon
            name='bookmark-simple'
            size={15}
          />
          <span>Saved</span>
          <small id='ev-side-saved-count'>{savedCount}</small>
        </a>
        {conflictCount > 0 ? (
          <button
            type='button'
            class={css.navRow}
            data-tone='warn'
            id='ev-side-conflict-btn'
            onclick={browser.openGoingTab}
          >
            <Icon
              name='warning-circle'
              size={15}
            />
            <span>Overlaps</span>
            <small id='ev-side-conflict-count'>{conflictCount}</small>
          </button>
        ) : (
          <button
            type='button'
            class={css.navRow}
            data-tone='warn'
            id='ev-side-conflict-btn'
            onclick={browser.openGoingTab}
            hidden
          >
            <Icon
              name='warning-circle'
              size={15}
            />
            <span>Overlaps</span>
            <small id='ev-side-conflict-count'>0</small>
          </button>
        )}
      </div>

      <div class={css.sideGroup}>
        <div class={css.sideLabel}>Format</div>
        <div class={css.sideList}>
          {FORMAT_FILTERS.map((fmt) => {
            const count =
              fmt.id === 'all'
                ? events.length
                : events.filter((e) => e.format === fmt.id).length
            const active = query.format === fmt.id
            return (
              <a
                key={fmt.id}
                href={buildEventsHref(
                  query,
                  { format: fmt.id },
                  basePath
                )}
                class={css.filterRow}
                data-format={fmt.id}
                data-active={active ? 'true' : 'false'}
                aria-current={active ? 'true' : undefined}
              >
                {fmt.id === 'all' ? (
                  <Icon
                    name='funnel'
                    size={13}
                    class={css.rowIc}
                  />
                ) : (
                  <span
                    class={css.fmtDot}
                    data-format={fmt.id}
                    aria-hidden='true'
                  />
                )}
                <span>{fmt.label}</span>
                <small>{count}</small>
              </a>
            )
          })}
        </div>
      </div>

      <div class={css.sideGroup}>
        <div class={css.sideLabel}>Cities</div>
        <div
          class={css.sideList}
          id='ev-city-list'
        >
          <a
            href={buildEventsHref(query, { city: 'all' }, basePath)}
            class={css.filterRow}
            data-city='all'
            data-active={query.city === 'all' ? 'true' : 'false'}
            aria-current={query.city === 'all' ? 'true' : undefined}
          >
            <Icon
              name='globe'
              size={13}
              class={css.rowIc}
            />
            <span>Everywhere</span>
            <small>{events.length}</small>
          </a>
          {CITY_NAMES.map((city) => {
            const count = events.filter((e) => e.city === city).length
            const active = query.city === city
            return (
              <a
                key={city}
                href={buildEventsHref(query, { city }, basePath)}
                class={css.filterRow}
                data-city={city}
                data-active={active ? 'true' : 'false'}
                aria-current={active ? 'true' : undefined}
              >
                <Icon
                  name='map-pin'
                  size={13}
                  class={css.rowIc}
                />
                <span>{city}</span>
                <small>{count}</small>
              </a>
            )
          })}
        </div>
      </div>

      <div class={css.sideGroup}>
        <div class={css.sideLabel}>Topics</div>
        <div
          class={css.topicGrid}
          id='ev-topic-list'
        >
          <a
            href={buildEventsHref(query, { topic: 'all' }, basePath)}
            class={css.topicBtn}
            data-topic='all'
            data-active={query.topic === 'all' ? 'true' : 'false'}
          >
            All
          </a>
          {TOPICS.map((topic) => (
            <a
              key={topic}
              href={buildEventsHref(query, { topic }, basePath)}
              class={css.topicBtn}
              data-topic={topic}
              data-active={query.topic === topic ? 'true' : 'false'}
            >
              {topic}
            </a>
          ))}
        </div>
      </div>

      <div class={css.sideGroup}>
        <div class={css.sideLabel}>Display</div>
        <label class={css.toggleRow}>
          <input
            type='checkbox'
            id='ev-flt-free'
            checked={query.free}
            data-href={buildEventsHref(
              query,
              { free: !query.free },
              basePath
            )}
            onchange={browser.navigateToggle}
          />
          <span>Free events only</span>
        </label>
        <label class={css.toggleRow}>
          <input
            type='checkbox'
            id='ev-flt-hide-past'
            checked={!query.showPast}
            data-href={buildEventsHref(
              query,
              { showPast: !query.showPast },
              basePath
            )}
            onchange={browser.navigateToggle}
          />
          <span>Hide past events</span>
        </label>
        <label class={css.toggleRow}>
          <input
            type='checkbox'
            id='ev-flt-hide-full'
            checked={query.openOnly}
            data-href={buildEventsHref(
              query,
              { openOnly: !query.openOnly },
              basePath
            )}
            onchange={browser.navigateToggle}
          />
          <span>Open seats only</span>
        </label>
        <div class={css.prefPair}>
          <a
            href={buildEventsHref(query, { weekStart: 1 }, basePath)}
            class={css.segMini}
            data-week-start='1'
            data-active={query.weekStart === 1 ? 'true' : 'false'}
          >
            Mon first
          </a>
          <a
            href={buildEventsHref(query, { weekStart: 0 }, basePath)}
            class={css.segMini}
            data-week-start='0'
            data-active={query.weekStart === 0 ? 'true' : 'false'}
          >
            Sun first
          </a>
        </div>
        <div class={css.prefPair}>
          <a
            href={buildEventsHref(query, { hourFmt: '24' }, basePath)}
            class={css.segMini}
            data-hour-fmt='24'
            data-active={query.hourFmt === '24' ? 'true' : 'false'}
          >
            24h
          </a>
          <a
            href={buildEventsHref(query, { hourFmt: '12' }, basePath)}
            class={css.segMini}
            data-hour-fmt='12'
            data-active={query.hourFmt === '12' ? 'true' : 'false'}
          >
            12h
          </a>
        </div>
      </div>

      <div class={css.sideGroup}>
        <div class={css.sideLabel}>Privacy defaults</div>
        <Form action={api.toggleEventsPref}>
          <input
            type='hidden'
            name='pref'
            value='showCard'
          />
          <label class={css.toggleRow}>
            <input
              type='checkbox'
              id='ev-pref-show-card'
              checked={prefs.showCard}
              onchange={browser.submitPrefForm}
            />
            <span>List my attendee card</span>
          </label>
        </Form>
        <Form action={api.toggleEventsPref}>
          <input
            type='hidden'
            name='pref'
            value='showCity'
          />
          <label class={css.toggleRow}>
            <input
              type='checkbox'
              id='ev-pref-show-city'
              checked={prefs.showCity}
              onchange={browser.submitPrefForm}
            />
            <span>Share city on card</span>
          </label>
        </Form>
        <Form action={api.toggleEventsPref}>
          <input
            type='hidden'
            name='pref'
            value='anonQa'
          />
          <label class={css.toggleRow}>
            <input
              type='checkbox'
              id='ev-pref-anon-qa'
              checked={prefs.anonQa}
              onchange={browser.submitPrefForm}
            />
            <span>Anonymous Q&amp;A default</span>
          </label>
        </Form>
      </div>

      <div class={css.sideFoot}>
        <a
          href={icsHref}
          download='tempo-events.ics'
          class={css.footBtn}
          id='ev-export-all-btn'
        >
          <Icon
            name='download-simple'
            size={14}
          />
          <span>Export schedule .ics</span>
        </a>
        {hasFilters ? (
          <a
            href={basePath}
            class={css.footLink}
            id='ev-reset-filters-btn'
          >
            Reset filters
          </a>
        ) : null}
      </div>
    </div>
  )
}
