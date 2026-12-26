import { Icon } from '#ui'
import * as windowBrowser from '../../Window/browser.ts'
import * as browser from '../browser.ts'
import {
  CITY_NAMES,
  DEFAULT_SAVED,
  SEED_EVENTS,
  TOPICS
} from '../data.ts'
import * as css from '../style.css'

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
        onclick={windowBrowser.closeWindowDrawers}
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
        onclick={browser.openPalette}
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
          onclick={browser.selectQuickFilter}
        >
          <Icon name='calendar-blank' size={15} />
          <span>Upcoming</span>
          <small>{upcomingCount}</small>
        </button>
        <button
          type='button'
          class={css.navRow}
          onclick={browser.openGoingTab}
        >
          <Icon name='calendar-check' size={15} />
          <span>Going</span>
          <small id='ev-side-going-count'>{goingCount}</small>
        </button>
        <button
          type='button'
          class={css.navRow}
          data-quick-filter='saved'
          onclick={browser.selectQuickFilter}
        >
          <Icon name='bookmark-simple' size={15} />
          <span>Saved</span>
          <small id='ev-side-saved-count'>
            {DEFAULT_SAVED.length}
          </small>
        </button>
        {conflictCount > 0 ? (
          <button
            type='button'
            class={`${css.navRow} ${css.warn}`}
            id='ev-side-conflict-btn'
            onclick={browser.openGoingTab}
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
            onclick={browser.openGoingTab}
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
                ? SEED_EVENTS.length
                : SEED_EVENTS.filter((e) => e.format === fmt.id)
                    .length
            return (
              <button
                type='button'
                class={`${css.filterRow}${fmt.id === 'all' ? ` ${css.active}` : ''}`}
                data-format={fmt.id}
                aria-pressed={fmt.id === 'all' ? 'true' : 'false'}
                onclick={browser.selectFormat}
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
            aria-pressed='true'
            onclick={browser.selectCity}
          >
            <Icon name='globe' size={13} class={css.rowIc} />
            <span>Everywhere</span>
            <small>{SEED_EVENTS.length}</small>
          </button>
          {CITY_NAMES.map((city) => {
            const count = SEED_EVENTS.filter(
              (e) => e.city === city
            ).length
            return (
              <button
                type='button'
                class={css.filterRow}
                data-city={city}
                aria-pressed='false'
                onclick={browser.selectCity}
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
            onclick={browser.selectTopic}
          >
            All
          </button>
          {TOPICS.map((topic) => (
            <button
              type='button'
              class={css.topicBtn}
              data-topic={topic}
              onclick={browser.selectTopic}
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
            onchange={browser.toggleFreeOnly}
          />
          <span>Free events only</span>
        </label>
        <label class={css.toggleRow}>
          <input
            type='checkbox'
            id='ev-flt-hide-past'
            onchange={browser.toggleHidePast}
            checked
          />
          <span>Hide past events</span>
        </label>
        <label class={css.toggleRow}>
          <input
            type='checkbox'
            id='ev-flt-hide-full'
            onchange={browser.toggleHideFull}
          />
          <span>Open seats only</span>
        </label>
        <div class={css.prefPair}>
          <button
            type='button'
            class={`${css.segMini} ${css.active}`}
            data-week-start='1'
            onclick={browser.setWeekStart}
          >
            Mon first
          </button>
          <button
            type='button'
            class={css.segMini}
            data-week-start='0'
            onclick={browser.setWeekStart}
          >
            Sun first
          </button>
        </div>
        <div class={css.prefPair}>
          <button
            type='button'
            class={`${css.segMini} ${css.active}`}
            data-hour-fmt='24'
            onclick={browser.setHourFormat}
          >
            24h
          </button>
          <button
            type='button'
            class={css.segMini}
            data-hour-fmt='12'
            onclick={browser.setHourFormat}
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
            onchange={browser.togglePrefShowCard}
            checked
          />
          <span>List my attendee card</span>
        </label>
        <label class={css.toggleRow}>
          <input
            type='checkbox'
            id='ev-pref-show-city'
            onchange={browser.togglePrefShowCity}
          />
          <span>Share city on card</span>
        </label>
        <label class={css.toggleRow}>
          <input
            type='checkbox'
            id='ev-pref-anon-qa'
            onchange={browser.togglePrefAnonQa}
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
          onclick={browser.exportAllEvents}
        >
          <Icon name='download-simple' size={14} />
          <span>Export schedule .ics</span>
        </button>
        <button
          type='button'
          class={css.footLink}
          id='ev-reset-filters-btn'
          onclick={browser.resetFilters}
          hidden
        >
          Reset filters
        </button>
      </div>
    </div>
  )
}
