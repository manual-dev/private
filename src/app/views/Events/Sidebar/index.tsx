import { getContext } from '#context'
import { Form, Icon } from '#ui'
import { CITY_NAMES, TOPICS } from '../meta.ts'
import { listEvents, readEventsPrefs, toggleEventsPref } from '../api.ts'
import { openEventsPalette, openGoingTabPanel } from '../browser.ts'
import { DEFAULT_EVENTS_QUERY, buildEventsHref } from '../href.ts'
import { buildIcs } from '../utils.ts'
import * as sidebarBrowser from './browser.ts'
import * as css from './style.css'

import type { EventsQueryState } from '../href.ts'

const FORMAT_FILTERS = [
  { id: 'all', label: 'All formats' },
  { id: 'virtual', label: 'Virtual' },
  { id: 'physical', label: 'In-person' },
  { id: 'hybrid', label: 'Hybrid' }
] as const

export async function Sidebar({
  upcomingCount,
  goingCount,
  conflictCount,
  savedCount = 0,
  query = DEFAULT_EVENTS_QUERY,
  basePath = '/events',
  hasFilters = false
}: {
  upcomingCount: number
  goingCount: number
  conflictCount: number
  savedCount?: number
  query?: EventsQueryState
  basePath?: string
  hasFilters?: boolean
}) {
  const ctx = getContext()
  const events = await listEvents()
  const prefs = readEventsPrefs(ctx.request.headers.get('cookie') ?? '')
  const icsHref = `data:text/calendar;charset=utf-8,${encodeURIComponent(buildIcs(events))}`

  return (
    <div class={css.sideBody}>
      <button
        type='button'
        class={css.searchTrigger}
        id='ev-open-palette-btn'
        onclick={openEventsPalette}
      >
        <Icon name='magnifying-glass' size={14} />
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
          <Icon name='calendar-blank' size={15} />
          <span>Upcoming</span>
          <small>{upcomingCount}</small>
        </a>
        <button
          type='button'
          class={css.navRow}
          onclick={openGoingTabPanel}
        >
          <Icon name='calendar-check' size={15} />
          <span>Going</span>
          <small id='ev-side-going-count'>{goingCount}</small>
        </button>
        <a
          href={buildEventsHref(query, { saved: !query.saved }, basePath)}
          class={css.navRow}
          data-quick-filter='saved'
          data-active={query.saved ? 'true' : 'false'}
        >
          <Icon name='bookmark-simple' size={15} />
          <span>Saved</span>
          <small id='ev-side-saved-count'>{savedCount}</small>
        </a>
        {conflictCount > 0 ? (
          <button
            type='button'
            class={css.navRow}
            data-tone='warn'
            id='ev-side-conflict-btn'
            onclick={openGoingTabPanel}
          >
            <Icon name='warning-circle' size={15} />
            <span>Overlaps</span>
            <small id='ev-side-conflict-count'>{conflictCount}</small>
          </button>
        ) : (
          <button
            type='button'
            class={css.navRow}
            data-tone='warn'
            id='ev-side-conflict-btn'
            onclick={openGoingTabPanel}
            hidden
          >
            <Icon name='warning-circle' size={15} />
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
                href={buildEventsHref(query, { format: fmt.id }, basePath)}
                class={css.filterRow}
                data-format={fmt.id}
                data-active={active ? 'true' : 'false'}
                aria-current={active ? 'true' : undefined}
              >
                {fmt.id === 'all' ? (
                  <Icon name='funnel' size={13} class={css.rowIc} />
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
        <div class={css.sideList} id='ev-city-list'>
          <a
            href={buildEventsHref(query, { city: 'all' }, basePath)}
            class={css.filterRow}
            data-city='all'
            data-active={query.city === 'all' ? 'true' : 'false'}
            aria-current={query.city === 'all' ? 'true' : undefined}
          >
            <Icon name='globe' size={13} class={css.rowIc} />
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
                <Icon name='map-pin' size={13} class={css.rowIc} />
                <span>{city}</span>
                <small>{count}</small>
              </a>
            )
          })}
        </div>
      </div>

      <div class={css.sideGroup}>
        <div class={css.sideLabel}>Topics</div>
        <div class={css.topicGrid} id='ev-topic-list'>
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
            data-href={buildEventsHref(query, { free: !query.free }, basePath)}
            onchange={sidebarBrowser.navigateToggle}
          />
          <span>Free events only</span>
        </label>
        <label class={css.toggleRow}>
          <input
            type='checkbox'
            id='ev-flt-hide-past'
            checked={!query.showPast}
            data-href={buildEventsHref(query, { showPast: !query.showPast }, basePath)}
            onchange={sidebarBrowser.navigateToggle}
          />
          <span>Hide past events</span>
        </label>
        <label class={css.toggleRow}>
          <input
            type='checkbox'
            id='ev-flt-hide-full'
            checked={query.openOnly}
            data-href={buildEventsHref(query, { openOnly: !query.openOnly }, basePath)}
            onchange={sidebarBrowser.navigateToggle}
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
        <Form action={toggleEventsPref}>
          <input type='hidden' name='pref' value='showCard' />
          <label class={css.toggleRow}>
            <input
              type='checkbox'
              id='ev-pref-show-card'
              checked={prefs.showCard}
              onchange={sidebarBrowser.submitPrefForm}
            />
            <span>List my attendee card</span>
          </label>
        </Form>
        <Form action={toggleEventsPref}>
          <input type='hidden' name='pref' value='showCity' />
          <label class={css.toggleRow}>
            <input
              type='checkbox'
              id='ev-pref-show-city'
              checked={prefs.showCity}
              onchange={sidebarBrowser.submitPrefForm}
            />
            <span>Share city on card</span>
          </label>
        </Form>
        <Form action={toggleEventsPref}>
          <input type='hidden' name='pref' value='anonQa' />
          <label class={css.toggleRow}>
            <input
              type='checkbox'
              id='ev-pref-anon-qa'
              checked={prefs.anonQa}
              onchange={sidebarBrowser.submitPrefForm}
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
          <Icon name='download-simple' size={14} />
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
