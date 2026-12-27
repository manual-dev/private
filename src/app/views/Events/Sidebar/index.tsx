import { Icon } from '#ui'
import * as eventsData from '../data.ts'
import * as sidebarBrowser from './browser.ts'
import * as css from './style.css'

const FORMAT_FILTERS = [
  { id: 'all', label: 'All formats' },
  { id: 'virtual', label: 'Virtual' },
  { id: 'physical', label: 'In-person' },
  { id: 'hybrid', label: 'Hybrid' }
] as const

export function SidebarHead({
  upcomingCount
}: {
  upcomingCount: number
}) {
  return (
    <div class={css.sideHead}>
      <span class={css.sideTitle}>Events</span>
      <span class={css.sideCount} id='ev-side-count'>
        {upcomingCount}
      </span>
      <button
        type='button'
        class={`${css.iconBtn} ${css.sm} ${css.mobileOnly}`}
        aria-label='Close events sidebar'
        onclick={sidebarBrowser.closeDrawers}
      >
        <Icon name='x' size={14} />
      </button>
    </div>
  )
}

export function Sidebar({
  upcomingCount,
  goingCount,
  conflictCount
}: {
  upcomingCount: number
  goingCount: number
  conflictCount: number
}) {
  return (
    <div class={css.sideBody}>
      <button
        type='button'
        class={css.searchTrigger}
        id='ev-open-palette-btn'
        onclick={sidebarBrowser.openPalette}
      >
        <Icon name='magnifying-glass' size={14} />
        <span>Search events…</span>
        <kbd>⌘K</kbd>
      </button>

      <div class={css.sideSection}>
        <button
          type='button'
          class={`${css.navRow} ${css.active}`}
          data-quick-filter='upcoming'
          data-active='true'
          onclick={sidebarBrowser.selectQuickFilter}
        >
          <Icon name='calendar-blank' size={15} />
          <span>Upcoming</span>
          <small>{upcomingCount}</small>
        </button>
        <button
          type='button'
          class={css.navRow}
          onclick={sidebarBrowser.openGoingTab}
        >
          <Icon name='calendar-check' size={15} />
          <span>Going</span>
          <small id='ev-side-going-count'>{goingCount}</small>
        </button>
        <button
          type='button'
          class={css.navRow}
          data-quick-filter='saved'
          onclick={sidebarBrowser.selectQuickFilter}
        >
          <Icon name='bookmark-simple' size={15} />
          <span>Saved</span>
          <small id='ev-side-saved-count'>
            {eventsData.DEFAULT_SAVED.length}
          </small>
        </button>
        {conflictCount > 0 ? (
          <button
            type='button'
            class={`${css.navRow} ${css.warn}`}
            id='ev-side-conflict-btn'
            onclick={sidebarBrowser.openGoingTab}
          >
            <Icon name='warning-circle' size={15} />
            <span>Overlaps</span>
            <small id='ev-side-conflict-count'>{conflictCount}</small>
          </button>
        ) : (
          <button
            type='button'
            class={`${css.navRow} ${css.warn}`}
            id='ev-side-conflict-btn'
            onclick={sidebarBrowser.openGoingTab}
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
                ? eventsData.SEED_EVENTS.length
                : eventsData.SEED_EVENTS.filter((e) => e.format === fmt.id)
                    .length
            return (
              <button
                type='button'
                class={`${css.filterRow}${fmt.id === 'all' ? ` ${css.active}` : ''}`}
                data-format={fmt.id}
                data-active={fmt.id === 'all' ? 'true' : 'false'}
                aria-pressed={fmt.id === 'all' ? 'true' : 'false'}
                onclick={sidebarBrowser.selectFormat}
              >
                {fmt.id === 'all' ? (
                  <Icon
                    name='funnel'
                    size={13}
                    class={css.rowIc}
                  />
                ) : (
                  <span
                    class={`${css.fmtDot} ${css[fmt.id] ?? ''}`}
                    aria-hidden='true'
                  />
                )}
                <span>{fmt.label}</span>
                <small>{count}</small>
              </button>
            )
          })}
        </div>
      </div>

      <div class={css.sideGroup}>
        <div class={css.sideLabel}>Cities</div>
        <div class={css.sideList} id='ev-city-list'>
          <button
            type='button'
            class={`${css.filterRow} ${css.active}`}
            data-city='all'
            data-active='true'
            aria-pressed='true'
            onclick={sidebarBrowser.selectCity}
          >
            <Icon name='globe' size={13} class={css.rowIc} />
            <span>Everywhere</span>
            <small>{eventsData.SEED_EVENTS.length}</small>
          </button>
          {eventsData.CITY_NAMES.map((city) => {
            const count = eventsData.SEED_EVENTS.filter(
              (e) => e.city === city
            ).length
            return (
              <button
                type='button'
                class={css.filterRow}
                data-city={city}
                data-active='false'
                aria-pressed='false'
                onclick={sidebarBrowser.selectCity}
              >
                <Icon name='map-pin' size={13} class={css.rowIc} />
                <span>{city}</span>
                <small>{count}</small>
              </button>
            )
          })}
        </div>
      </div>

      <div class={css.sideGroup}>
        <div class={css.sideLabel}>Topics</div>
        <div class={css.topicGrid} id='ev-topic-list'>
          <button
            type='button'
            class={`${css.topicBtn} ${css.active}`}
            data-topic='all'
            data-active='true'
            onclick={sidebarBrowser.selectTopic}
          >
            All
          </button>
          {eventsData.TOPICS.map((topic) => (
            <button
              type='button'
              class={css.topicBtn}
              data-topic={topic}
              data-active='false'
              onclick={sidebarBrowser.selectTopic}
            >
              {topic}
            </button>
          ))}
        </div>
      </div>

      <div class={css.sideGroup}>
        <div class={css.sideLabel}>Display</div>
        <label class={css.toggleRow}>
          <input
            type='checkbox'
            id='ev-flt-free'
            onchange={sidebarBrowser.toggleFreeOnly}
          />
          <span>Free events only</span>
        </label>
        <label class={css.toggleRow}>
          <input
            type='checkbox'
            id='ev-flt-hide-past'
            onchange={sidebarBrowser.toggleHidePast}
            checked
          />
          <span>Hide past events</span>
        </label>
        <label class={css.toggleRow}>
          <input
            type='checkbox'
            id='ev-flt-hide-full'
            onchange={sidebarBrowser.toggleHideFull}
          />
          <span>Open seats only</span>
        </label>
        <div class={css.prefPair}>
          <button
            type='button'
            class={`${css.segMini} ${css.active}`}
            data-week-start='1'
            data-active='true'
            onclick={sidebarBrowser.setWeekStart}
          >
            Mon first
          </button>
          <button
            type='button'
            class={css.segMini}
            data-week-start='0'
            data-active='false'
            onclick={sidebarBrowser.setWeekStart}
          >
            Sun first
          </button>
        </div>
        <div class={css.prefPair}>
          <button
            type='button'
            class={`${css.segMini} ${css.active}`}
            data-hour-fmt='24'
            data-active='true'
            onclick={sidebarBrowser.setHourFormat}
          >
            24h
          </button>
          <button
            type='button'
            class={css.segMini}
            data-hour-fmt='12'
            data-active='false'
            onclick={sidebarBrowser.setHourFormat}
          >
            12h
          </button>
        </div>
      </div>

      <div class={css.sideGroup}>
        <div class={css.sideLabel}>Privacy defaults</div>
        <label class={css.toggleRow}>
          <input
            type='checkbox'
            id='ev-pref-show-card'
            onchange={sidebarBrowser.togglePrefShowCard}
            checked
          />
          <span>List my attendee card</span>
        </label>
        <label class={css.toggleRow}>
          <input
            type='checkbox'
            id='ev-pref-show-city'
            onchange={sidebarBrowser.togglePrefShowCity}
          />
          <span>Share city on card</span>
        </label>
        <label class={css.toggleRow}>
          <input
            type='checkbox'
            id='ev-pref-anon-qa'
            onchange={sidebarBrowser.togglePrefAnonQa}
            checked
          />
          <span>Anonymous Q&amp;A default</span>
        </label>
      </div>

      <div class={css.sideFoot}>
        <button
          type='button'
          class={css.footBtn}
          id='ev-export-all-btn'
          onclick={sidebarBrowser.exportAllEvents}
        >
          <Icon name='download-simple' size={14} />
          <span>Export schedule .ics</span>
        </button>
        <button
          type='button'
          class={css.footLink}
          id='ev-reset-filters-btn'
          onclick={sidebarBrowser.resetFilters}
          hidden
        >
          Reset filters
        </button>
      </div>
    </div>
  )
}
