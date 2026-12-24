import { Icon } from '#ui'
import {
  closeWindowDrawers,
  openWindowAside,
  toggleWindowSidebar
} from '../Window/browser.ts'
import { Window } from '../Window/index.tsx'
import {
  onAsideTabClick,
  onBackdropClick,
  onCityClick,
  onCloseModal,
  onEventFormSubmit,
  onEventsChange,
  onEventsClick,
  onEventsInput,
  onEventsSubmit,
  onExportAllClick,
  onFilterFreeChange,
  onFilterHideFullChange,
  onFilterHidePastChange,
  onFormatClick,
  onHourFmtClick,
  onLightboxClick,
  onNeFormatClick,
  onNextPeriod,
  onOpenGoingClick,
  onOpenHost,
  onOpenPalette,
  onPaletteInput,
  onPassCopyClick,
  onPassDlClick,
  onPrefAnonQaChange,
  onPrefShowCardChange,
  onPrefShowCityChange,
  onPrevPeriod,
  onQuickFilterClick,
  onResetFilters,
  onRoomAudioClick,
  onRoomCamClick,
  onRoomCapClick,
  onRoomEnterClick,
  onRoomMicClick,
  onTodayClick,
  onTopicClick,
  onTzChange,
  onViewClick,
  onWeekStartClick,
  onZenClick
} from './browser.ts'
import {
  ACCESS_META,
  CITY_COORDS,
  CITY_NAMES,
  DEFAULT_RSVPS,
  DEFAULT_SAVED,
  FORMAT_META,
  MEMBERS,
  SEED_EVENTS,
  TIMEZONES,
  TODAY_REF_ISO,
  TOPICS,
  WORLD_LANDMASS_PATHS,
  detectConflicts,
  extractSummary,
  formatCountdown,
  formatDayHeading,
  formatDuration,
  formatMonthShort,
  formatMonthTitle,
  formatShortDate,
  formatTimeOnly,
  getNextFeaturedEvent,
  getParts,
  isEventFree,
  isEventFull,
  isEventPast,
  projectGeoPoint,
  seatsRemaining,
  serializeInitialData,
  tzShortLabel
} from './data.ts'

import type { TempoEvent } from './data.ts'

export const route = '/events'

const FORMAT_FILTERS = [
  { id: 'all', label: 'All formats' },
  { id: 'virtual', label: 'Virtual' },
  { id: 'physical', label: 'In-person' },
  { id: 'hybrid', label: 'Hybrid' }
] as const

const VIEW_TABS = [
  { id: 'agenda', label: 'Agenda', icon: 'list' },
  { id: 'month', label: 'Month', icon: 'calendar-dots' },
  { id: 'week', label: 'Week', icon: 'grid-four' },
  { id: 'map', label: 'Map', icon: 'map-trifold' }
] as const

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

  const sidebarHead = (
    <div class='ev-side-head'>
      <span class='ev-side-title'>Events</span>
      <span
        class='ev-side-count'
        id='ev-side-count'
      >
        {upcomingSorted.length}
      </span>
      <button
        type='button'
        class='ev-icon-btn sm ev-mobile-only'
        aria-label='Close events sidebar'
        onclick={closeWindowDrawers}
      >
        <Icon
          name='x'
          size={14}
        />
      </button>
    </div>
  )

  const sidebar = (
    <div class='ev-side-body'>
      <button
        type='button'
        class='ev-search-trigger'
        id='ev-open-palette-btn'
        onclick={onOpenPalette}
      >
        <Icon
          name='magnifying-glass'
          size={14}
        />
        <span>Search events…</span>
        <kbd>⌘K</kbd>
      </button>

      <div class='ev-side-section'>
        <button
          type='button'
          class='ev-nav-row is-active'
          data-quick-filter='upcoming'
          onclick={onQuickFilterClick}
        >
          <Icon
            name='calendar-blank'
            size={15}
          />
          <span>Upcoming</span>
          <small>{upcomingSorted.length}</small>
        </button>
        <button
          type='button'
          class='ev-nav-row'
          onclick={onOpenGoingClick}
        >
          <Icon
            name='calendar-check'
            size={15}
          />
          <span>Going</span>
          <small id='ev-side-going-count'>{goingCount}</small>
        </button>
        <button
          type='button'
          class='ev-nav-row'
          data-quick-filter='saved'
          onclick={onQuickFilterClick}
        >
          <Icon
            name='bookmark-simple'
            size={15}
          />
          <span>Saved</span>
          <small id='ev-side-saved-count'>
            {DEFAULT_SAVED.length}
          </small>
        </button>
        {conflicts.length > 0 ? (
          <button
            type='button'
            class='ev-nav-row is-warn'
            id='ev-side-conflict-btn'
            onclick={onOpenGoingClick}
          >
            <Icon
              name='warning-circle'
              size={15}
            />
            <span>Overlaps</span>
            <small id='ev-side-conflict-count'>
              {conflicts.length}
            </small>
          </button>
        ) : (
          <button
            type='button'
            class='ev-nav-row is-warn'
            id='ev-side-conflict-btn'
            onclick={onOpenGoingClick}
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

      <div class='ev-side-group'>
        <div class='ev-side-label'>Format</div>
        <div class='ev-side-list'>
          {FORMAT_FILTERS.map((fmt) => {
            const count =
              fmt.id === 'all'
                ? SEED_EVENTS.length
                : SEED_EVENTS.filter((e) => e.format === fmt.id)
                    .length
            return (
              <button
                type='button'
                class={`ev-filter-row${fmt.id === 'all' ? ' is-active' : ''}`}
                data-format={fmt.id}
                aria-pressed={fmt.id === 'all' ? 'true' : 'false'}
                onclick={onFormatClick}
              >
                {fmt.id === 'all' ? (
                  <Icon
                    name='funnel'
                    size={13}
                    class='ev-row-ic'
                  />
                ) : (
                  <span
                    class={`ev-fmt-dot is-${fmt.id}`}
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

      <div class='ev-side-group'>
        <div class='ev-side-label'>Cities</div>
        <div
          class='ev-side-list'
          id='ev-city-list'
        >
          <button
            type='button'
            class='ev-filter-row is-active'
            data-city='all'
            aria-pressed='true'
            onclick={onCityClick}
          >
            <Icon
              name='globe'
              size={13}
              class='ev-row-ic'
            />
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
                class='ev-filter-row'
                data-city={city}
                aria-pressed='false'
                onclick={onCityClick}
              >
                <Icon
                  name='map-pin'
                  size={13}
                  class='ev-row-ic'
                />
                <span>{city}</span>
                <small>{count}</small>
              </button>
            )
          })}
        </div>
      </div>

      <div class='ev-side-group'>
        <div class='ev-side-label'>Topics</div>
        <div
          class='ev-topic-grid'
          id='ev-topic-list'
        >
          <button
            type='button'
            class='ev-topic-btn is-active'
            data-topic='all'
            onclick={onTopicClick}
          >
            All
          </button>
          {TOPICS.map((topic) => (
            <button
              type='button'
              class='ev-topic-btn'
              data-topic={topic}
              onclick={onTopicClick}
            >
              {topic}
            </button>
          ))}
        </div>
      </div>

      <div class='ev-side-group'>
        <div class='ev-side-label'>Display</div>
        <label class='ev-toggle-row'>
          <input
            type='checkbox'
            id='ev-flt-free'
            onchange={onFilterFreeChange}
          />
          <span>Free events only</span>
        </label>
        <label class='ev-toggle-row'>
          <input
            type='checkbox'
            id='ev-flt-hide-past'
            onchange={onFilterHidePastChange}
            checked
          />
          <span>Hide past events</span>
        </label>
        <label class='ev-toggle-row'>
          <input
            type='checkbox'
            id='ev-flt-hide-full'
            onchange={onFilterHideFullChange}
          />
          <span>Open seats only</span>
        </label>
        <div class='ev-pref-pair'>
          <button
            type='button'
            class='ev-seg-mini is-active'
            data-week-start='1'
            onclick={onWeekStartClick}
          >
            Mon first
          </button>
          <button
            type='button'
            class='ev-seg-mini'
            data-week-start='0'
            onclick={onWeekStartClick}
          >
            Sun first
          </button>
        </div>
        <div class='ev-pref-pair'>
          <button
            type='button'
            class='ev-seg-mini is-active'
            data-hour-fmt='24'
            onclick={onHourFmtClick}
          >
            24h
          </button>
          <button
            type='button'
            class='ev-seg-mini'
            data-hour-fmt='12'
            onclick={onHourFmtClick}
          >
            12h
          </button>
        </div>
      </div>

      <div class='ev-side-group'>
        <div class='ev-side-label'>Privacy defaults</div>
        <label class='ev-toggle-row'>
          <input
            type='checkbox'
            id='ev-pref-show-card'
            onchange={onPrefShowCardChange}
            checked
          />
          <span>List my attendee card</span>
        </label>
        <label class='ev-toggle-row'>
          <input
            type='checkbox'
            id='ev-pref-show-city'
            onchange={onPrefShowCityChange}
          />
          <span>Share city on card</span>
        </label>
        <label class='ev-toggle-row'>
          <input
            type='checkbox'
            id='ev-pref-anon-qa'
            onchange={onPrefAnonQaChange}
            checked
          />
          <span>Anonymous Q&amp;A default</span>
        </label>
      </div>

      <div class='ev-side-foot'>
        <button
          type='button'
          class='ev-foot-btn'
          id='ev-export-all-btn'
          onclick={onExportAllClick}
        >
          <Icon
            name='download-simple'
            size={14}
          />
          <span>Export schedule .ics</span>
        </button>
        <button
          type='button'
          class='ev-foot-link'
          id='ev-reset-filters-btn'
          onclick={onResetFilters}
          hidden
        >
          Reset filters
        </button>
      </div>
    </div>
  )

  const topbar = (
    <div class='ev-topbar'>
      <button
        type='button'
        class='ev-icon-btn ev-mobile-only'
        aria-label='Toggle events sidebar'
        onclick={toggleWindowSidebar}
      >
        <Icon
          name='sidebar'
          size={16}
        />
      </button>

      <div
        class='ev-view-tabs'
        id='ev-view-tabs'
        role='tablist'
        aria-label='Calendar view'
      >
        {VIEW_TABS.map((tab) => (
          <button
            type='button'
            role='tab'
            class={`ev-view-tab${tab.id === 'agenda' ? ' is-active' : ''}`}
            data-view={tab.id}
            aria-selected={tab.id === 'agenda' ? 'true' : 'false'}
            onclick={onViewClick}
          >
            <Icon
              name={tab.icon}
              size={14}
            />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      <div class='ev-period-nav'>
        <button
          type='button'
          class='ev-icon-btn sm'
          id='ev-prev-btn'
          aria-label='Previous period'
          onclick={onPrevPeriod}
        >
          <Icon
            name='caret-left'
            size={14}
          />
        </button>
        <button
          type='button'
          class='ev-today-btn'
          id='ev-today-btn'
          onclick={onTodayClick}
        >
          Today
        </button>
        <button
          type='button'
          class='ev-icon-btn sm'
          id='ev-next-btn'
          aria-label='Next period'
          onclick={onNextPeriod}
        >
          <Icon
            name='caret-right'
            size={14}
          />
        </button>
        <span
          class='ev-period-label'
          id='ev-period-label'
        >
          {formatMonthShort(2026, 12)}
        </span>
      </div>

      <span class='ev-grow' />

      <label
        class='ev-tz-wrap'
        title='Display timezone'
      >
        <Icon
          name='clock'
          size={13}
        />
        <select
          id='ev-tz-select'
          class='ev-tz-select'
          aria-label='Timezone'
          onchange={onTzChange}
        >
          {TIMEZONES.map((tz) => (
            <option value={tz.id}>{tz.label}</option>
          ))}
        </select>
      </label>

      <button
        type='button'
        class='ev-icon-btn ev-desktop-only'
        id='ev-zen-btn'
        aria-label='Toggle inspector pane'
        title='Toggle inspector pane'
        onclick={onZenClick}
      >
        <Icon
          name='corners-out'
          size={15}
        />
      </button>

      <button
        type='button'
        class='ev-icon-btn ev-mobile-only'
        aria-label='Open event details'
        onclick={openWindowAside}
      >
        <Icon
          name='sliders-horizontal'
          size={16}
        />
      </button>

      <button
        type='button'
        class='ev-primary-btn'
        id='ev-host-btn'
        onclick={onOpenHost}
      >
        <Icon
          name='plus'
          size={14}
        />
        <span>Host</span>
      </button>
    </div>
  )

  const asideHead = (
    <div class='ev-aside-head'>
      <div
        class='ev-aside-tabs'
        role='tablist'
        aria-label='Inspector'
      >
        <button
          type='button'
          role='tab'
          class='ev-aside-tab is-active'
          data-aside-tab='event'
          aria-selected='true'
          onclick={onAsideTabClick}
        >
          Details
        </button>
        <button
          type='button'
          role='tab'
          class='ev-aside-tab'
          data-aside-tab='going'
          aria-selected='false'
          onclick={onAsideTabClick}
        >
          <span>Going</span>
          <span
            class='ev-tab-count'
            id='ev-going-badge'
          >
            {goingCount}
          </span>
        </button>
      </div>
      <button
        type='button'
        class='ev-icon-btn sm ev-mobile-only'
        aria-label='Close inspector'
        onclick={closeWindowDrawers}
      >
        <Icon
          name='x'
          size={14}
        />
      </button>
    </div>
  )

  const featuredHost = MEMBERS[featured.hostId]
  const featuredCountdown = formatCountdown(featured, nowMs)
  const featuredStart = new Date(featured.start)
  const featuredLeft = seatsRemaining(featured)

  const aside = (
    <div class='ev-aside-body'>
      <div
        id='ev-panel-event'
        class='ev-aside-panel'
        onclick={onEventsClick}
        onchange={onEventsChange}
        oninput={onEventsInput}
        onsubmit={onEventsSubmit}
      >
        <div class='ev-det-cover'>
          <img
            src={featured.image}
            alt={featured.title}
            loading='eager'
            referrerPolicy='no-referrer'
          />
          <button
            type='button'
            class='ev-cover-zoom'
            data-lightbox-src={featured.image}
            data-lightbox-cap={featured.title}
            aria-label='Expand cover image'
            onclick={onLightboxClick}
          >
            <Icon
              name='corners-out'
              size={14}
            />
          </button>
        </div>

        <div class='ev-det-body'>
          <div class='ev-det-eyebrow'>
            <span class={`ev-fmt-dot is-${featured.format}`} />
            <span>{FORMAT_META[featured.format].label}</span>
            <span aria-hidden='true'>·</span>
            <span>{featured.topic}</span>
            <span aria-hidden='true'>·</span>
            <span>{featuredCountdown.label}</span>
          </div>
          <h2 class='ev-det-title'>{featured.title}</h2>
          <p class='ev-det-desc'>{featured.desc}</p>
          <div class='ev-det-meta-row'>
            <Icon
              name='clock'
              size={14}
            />
            <span>
              {formatShortDate(featuredStart, 'UTC')} ·{' '}
              {formatTimeOnly(featuredStart, 'UTC', '24')} UTC (
              {formatDuration(featured.durationMin)})
            </span>
          </div>
          {featured.venue ? (
            <div class='ev-det-meta-row'>
              <Icon
                name='map-pin'
                size={14}
              />
              <span>
                {featured.venue}, {featured.city}
              </span>
            </div>
          ) : null}
          {featuredHost ? (
            <div class='ev-det-meta-row'>
              <Icon
                name='users'
                size={14}
              />
              <span>
                Hosted by {featuredHost.name} · {featured.goingCount}{' '}
                going
                {featuredLeft !== null
                  ? ` · ${featuredLeft} left`
                  : ''}
              </span>
            </div>
          ) : null}
        </div>
      </div>

      <div
        id='ev-panel-going'
        class='ev-aside-panel'
        onclick={onEventsClick}
        hidden
      />
    </div>
  )

  return (
    <div
      class='events'
      id='events-root'
      data-init={serializeInitialData()}
    >
      <Window
        sidebarHead={sidebarHead}
        sidebar={sidebar}
        topbar={topbar}
        asideHead={asideHead}
        aside={aside}
      >
        <div
          class='ev-filter-ribbon'
          id='ev-filter-ribbon'
          hidden
        >
          <span id='ev-filter-ribbon-label' />
          <button
            type='button'
            class='ev-ribbon-clear'
            id='ev-ribbon-clear-btn'
            onclick={onResetFilters}
          >
            Clear
          </button>
        </div>

        {/* AGENDA VIEW (SSR default) */}
        <section
          class='ev-stage'
          id='ev-view-agenda'
          aria-label='Event agenda'
        >
          <div
            class='ev-agenda-wrap'
            id='ev-agenda-wrap'
          >
            <article
              class='ev-hero'
              id='ev-next-hero'
              data-select-event={featured.id}
              onclick={onEventsClick}
            >
              <div class='ev-hero-media'>
                <img
                  src={featured.image}
                  alt={featured.title}
                  loading='eager'
                  referrerPolicy='no-referrer'
                />
              </div>
              <div class='ev-hero-copy'>
                <div class='ev-eyebrow'>
                  <span class={`ev-fmt-dot is-${featured.format}`} />
                  <span>{FORMAT_META[featured.format].label}</span>
                  <span aria-hidden='true'>·</span>
                  <span>{featured.topic}</span>
                  <span aria-hidden='true'>·</span>
                  <span class='ev-hero-countdown'>
                    {featuredCountdown.label}
                  </span>
                </div>
                <h1 class='ev-hero-title'>{featured.title}</h1>
                <p class='ev-hero-excerpt'>
                  {extractSummary(featured.desc, 155)}
                </p>
                <div class='ev-hero-meta'>
                  <span>
                    {formatShortDate(featuredStart, 'UTC')} ·{' '}
                    {formatTimeOnly(featuredStart, 'UTC', '24')}{' '}
                    {tzShortLabel('UTC', featuredStart)}
                  </span>
                  {featured.city ? (
                    <>
                      <span aria-hidden='true'>·</span>
                      <span>
                        {featured.venue}, {featured.city}
                      </span>
                    </>
                  ) : null}
                  <span aria-hidden='true'>·</span>
                  <span>{featured.price}</span>
                </div>
                <div class='ev-hero-actions'>
                  <button
                    type='button'
                    class='ev-primary-btn'
                    data-quick-rsvp={featured.id}
                  >
                    <Icon
                      name='check'
                      size={14}
                    />
                    <span>Going</span>
                  </button>
                  <button
                    type='button'
                    class='ev-ghost-btn'
                    data-select-event={featured.id}
                  >
                    View details
                  </button>
                </div>
              </div>
            </article>

            <div
              class='ev-agenda-groups'
              id='ev-agenda-groups'
              onclick={onEventsClick}
            >
              {groupedAgenda.map((group) => (
                <section class='ev-day-group'>
                  <h2 class='ev-day-heading'>
                    {formatDayHeading(group.key, todayKey)}
                  </h2>
                  <div class='ev-day-list'>
                    {group.items.map((ev) => {
                      const dt = new Date(ev.start)
                      const full = isEventFull(ev)
                      const left = seatsRemaining(ev)
                      const host = MEMBERS[ev.hostId]
                      return (
                        <article
                          class={`ev-row${ev.id === featured.id ? ' is-selected' : ''}`}
                          data-select-event={ev.id}
                        >
                          <div class='ev-row-time'>
                            <time dateTime={ev.start}>
                              {formatTimeOnly(dt, 'UTC', '24')}
                            </time>
                            <small>
                              {formatDuration(ev.durationMin)}
                            </small>
                          </div>
                          <div class='ev-row-main'>
                            <div class='ev-row-eyebrow'>
                              <span
                                class={`ev-fmt-dot is-${ev.format}`}
                              />
                              <span>
                                {FORMAT_META[ev.format].label}
                              </span>
                              <span aria-hidden='true'>·</span>
                              <span>{ev.topic}</span>
                              {full ? (
                                <>
                                  <span aria-hidden='true'>·</span>
                                  <span class='is-warn-text'>
                                    Waitlist
                                  </span>
                                </>
                              ) : null}
                            </div>
                            <h3 class='ev-row-title'>{ev.title}</h3>
                            <p class='ev-row-meta'>
                              {ev.city
                                ? `${ev.venue ?? ''} · ${ev.city}`
                                : (ev.platform ?? 'Online')}
                              {host ? ` · ${host.name}` : ''}
                              {!isEventFree(ev)
                                ? ` · ${ev.price}`
                                : ''}
                              {ev.access.length > 0
                                ? ` · ${ev.access
                                    .slice(0, 2)
                                    .map(
                                      (a) =>
                                        ACCESS_META[a]?.label ?? a
                                    )
                                    .join(' · ')}`
                                : ''}
                            </p>
                          </div>
                          <div class='ev-row-side'>
                            <span class='ev-row-cap'>
                              {ev.goingCount}
                              {ev.capacity > 0
                                ? `/${ev.capacity}`
                                : ''}
                            </span>
                            <small>
                              {full
                                ? 'Full'
                                : left !== null
                                  ? `${left} left`
                                  : 'Open'}
                            </small>
                          </div>
                        </article>
                      )
                    })}
                  </div>
                </section>
              ))}
            </div>

            <div
              class='ev-empty'
              id='ev-agenda-empty'
              hidden
            >
              <Icon
                name='calendar-blank'
                size={24}
              />
              <h3>No events match these filters</h3>
              <p>Try widening your format, city, or search query.</p>
              <button
                type='button'
                class='ev-ghost-btn'
                onclick={onResetFilters}
              >
                Reset filters
              </button>
            </div>
          </div>
        </section>

        {/* MONTH VIEW */}
        <section
          class='ev-stage'
          id='ev-view-month'
          aria-label='Month calendar'
          hidden
        >
          <div class='ev-month-wrap'>
            <div class='ev-month-meta'>
              <span id='ev-month-stat' />
              <div class='ev-legend'>
                <span>
                  <i class='ev-fmt-dot is-virtual' /> Virtual
                </span>
                <span>
                  <i class='ev-fmt-dot is-physical' /> In-person
                </span>
                <span>
                  <i class='ev-fmt-dot is-hybrid' /> Hybrid
                </span>
              </div>
            </div>
            <div
              class='ev-month-weekdays'
              id='ev-month-weekdays'
            />
            <div
              class='ev-month-grid'
              id='ev-month-grid'
              onclick={onEventsClick}
            />
            <div
              class='ev-day-strip'
              id='ev-day-strip'
              onclick={onEventsClick}
              hidden
            />
          </div>
        </section>

        {/* WEEK VIEW */}
        <section
          class='ev-stage'
          id='ev-view-week'
          aria-label='Week calendar'
          hidden
        >
          <div class='ev-week-wrap'>
            <div
              class='ev-week-head'
              id='ev-week-head'
            />
            <div
              class='ev-week-scroll'
              id='ev-week-scroll'
            >
              <div class='ev-week-body'>
                <div
                  class='ev-week-hours'
                  id='ev-week-hours'
                />
                <div
                  class='ev-week-cols'
                  id='ev-week-cols'
                  onclick={onEventsClick}
                />
                <div
                  class='ev-week-now'
                  id='ev-week-now'
                  hidden
                />
              </div>
            </div>
          </div>
        </section>

        {/* MAP VIEW (100% Zero-CDN Interactive SVG) */}
        <section
          class='ev-stage'
          id='ev-view-map'
          aria-label='Venue map'
          hidden
        >
          <div class='ev-map-wrap'>
            <div class='ev-map-bar'>
              <div>
                <h2 class='ev-map-title'>
                  Gatherings around the world
                </h2>
                <p
                  class='ev-map-sub'
                  id='ev-map-count'
                >
                  {CITY_NAMES.length} cities · offline vector map
                </p>
              </div>
              <div
                class='ev-map-cities'
                id='ev-map-cities'
              >
                <button
                  type='button'
                  class='ev-topic-btn is-active'
                  data-city='all'
                  onclick={onCityClick}
                >
                  All
                </button>
                {CITY_NAMES.map((city) => (
                  <button
                    type='button'
                    class='ev-topic-btn'
                    data-city={city}
                    onclick={onCityClick}
                  >
                    {city}
                  </button>
                ))}
              </div>
            </div>

            <div class='ev-map-frame'>
              <svg
                id='ev-world-svg'
                class='ev-world-svg'
                viewBox='0 0 960 480'
                role='img'
                aria-label='Interactive venue world map'
              >
                <g class='ev-map-graticule'>
                  {[80, 160, 240, 320, 400].map((y) => (
                    <line
                      x1='0'
                      y1={y}
                      x2='960'
                      y2={y}
                    />
                  ))}
                  {[160, 320, 480, 640, 800].map((x) => (
                    <line
                      x1={x}
                      y1='0'
                      x2={x}
                      y2='480'
                    />
                  ))}
                </g>
                <g class='ev-map-land'>
                  {WORLD_LANDMASS_PATHS.map((d) => (
                    <path d={d} />
                  ))}
                </g>
                <g
                  class='ev-map-pins'
                  id='ev-map-pins'
                  onclick={onEventsClick}
                >
                  {CITY_NAMES.map((city) => {
                    const info = CITY_COORDS[city]!
                    const pt = projectGeoPoint(
                      info.lat,
                      info.lng,
                      960,
                      480
                    )
                    const count = SEED_EVENTS.filter(
                      (e) => e.city === city
                    ).length
                    return (
                      <g
                        class='ev-pin'
                        data-map-city={city}
                        transform={`translate(${pt.x}, ${pt.y})`}
                      >
                        <circle
                          class='ev-pin-halo'
                          r='14'
                        />
                        <circle
                          class='ev-pin-dot'
                          r='6'
                        />
                        <text
                          class='ev-pin-label'
                          y='-12'
                          text-anchor='middle'
                        >
                          {city} ({count})
                        </text>
                      </g>
                    )
                  })}
                </g>
              </svg>
            </div>

            <div
              class='ev-venue-strip'
              id='ev-venue-strip'
              onclick={onEventsClick}
            />
          </div>
        </section>
      </Window>

      {/* HOST / EDIT EVENT MODAL */}
      <div
        class='ev-modal-scrim'
        id='ev-event-modal'
        onclick={onBackdropClick}
        hidden
      >
        <form
          class='ev-modal'
          id='ev-event-form'
          role='dialog'
          aria-modal='true'
          aria-labelledby='ev-modal-title'
          onsubmit={onEventFormSubmit}
        >
          <header class='ev-modal-head'>
            <h2 id='ev-modal-title'>Host an event</h2>
            <button
              type='button'
              class='ev-icon-btn sm'
              data-close-modal='ev-event-modal'
              aria-label='Close'
              onclick={onCloseModal}
            >
              <Icon
                name='x'
                size={15}
              />
            </button>
          </header>
          <div class='ev-modal-body'>
            <input
              type='hidden'
              id='ev-ne-id'
            />
            <label class='ev-field'>
              <span>Title</span>
              <input
                id='ev-ne-title'
                type='text'
                required
                maxLength={120}
                placeholder='Quiet CSS Workshop'
              />
            </label>

            <div class='ev-field'>
              <span>Format</span>
              <div
                class='ev-format-switch'
                role='radiogroup'
                aria-label='Event format'
              >
                {(['virtual', 'physical', 'hybrid'] as const).map(
                  (fmt) => (
                    <button
                      type='button'
                      class={`ev-format-opt${fmt === 'virtual' ? ' is-active' : ''}`}
                      data-ne-format={fmt}
                      onclick={onNeFormatClick}
                    >
                      <Icon
                        name={FORMAT_META[fmt].icon}
                        size={14}
                      />
                      <span>{FORMAT_META[fmt].label}</span>
                    </button>
                  )
                )}
              </div>
            </div>

            <div class='ev-form-grid'>
              <label class='ev-field'>
                <span>Date</span>
                <input
                  id='ev-ne-date'
                  type='date'
                  required
                />
              </label>
              <label class='ev-field'>
                <span>Start time</span>
                <input
                  id='ev-ne-time'
                  type='time'
                  required
                />
              </label>
              <label class='ev-field'>
                <span>Duration</span>
                <select id='ev-ne-duration'>
                  <option value='45'>45 min</option>
                  <option value='60'>1 hour</option>
                  <option
                    value='90'
                    selected
                  >
                    90 min
                  </option>
                  <option value='120'>2 hours</option>
                  <option value='150'>2h 30m</option>
                </select>
              </label>
            </div>
            <p
              class='ev-field-hint'
              id='ev-ne-tz-note'
            >
              Times interpreted in your active timezone.
            </p>

            <div
              class='ev-form-grid two'
              id='ev-ne-virtual-fields'
            >
              <label class='ev-field'>
                <span>Room platform</span>
                <select id='ev-ne-platform'>
                  <option>Tempo Live Room</option>
                  <option>Tempo Audio Room</option>
                  <option>Jitsi Meet</option>
                  <option>External link</option>
                </select>
              </label>
              <label class='ev-field'>
                <span>Stream URL</span>
                <input
                  id='ev-ne-stream'
                  type='url'
                  placeholder='https://meet.tempo.local/room'
                />
              </label>
            </div>

            <div
              class='ev-form-grid two'
              id='ev-ne-physical-fields'
              hidden
            >
              <label class='ev-field'>
                <span>City</span>
                <select id='ev-ne-city'>
                  {CITY_NAMES.map((city) => (
                    <option value={city}>{city}</option>
                  ))}
                </select>
              </label>
              <label class='ev-field'>
                <span>Venue name</span>
                <input
                  id='ev-ne-venue'
                  type='text'
                  placeholder='Reading Loft'
                />
              </label>
            </div>

            <div class='ev-form-grid'>
              <label class='ev-field'>
                <span>Topic</span>
                <select id='ev-ne-topic'>
                  {TOPICS.map((topic) => (
                    <option value={topic}>{topic}</option>
                  ))}
                </select>
              </label>
              <label class='ev-field'>
                <span>Capacity (0 = open)</span>
                <input
                  id='ev-ne-capacity'
                  type='number'
                  min='0'
                  max='2000'
                  value='40'
                />
              </label>
              <label class='ev-field'>
                <span>Admission</span>
                <input
                  id='ev-ne-price'
                  type='text'
                  value='Free'
                  maxLength={40}
                />
              </label>
            </div>

            <div class='ev-field'>
              <span>Accessibility</span>
              <div class='ev-check-grid'>
                {Object.entries(ACCESS_META).map(([key, meta]) => (
                  <label class='ev-check-item'>
                    <input
                      type='checkbox'
                      name='ev-ne-access'
                      value={key}
                      checked={key === 'captions'}
                    />
                    <span>{meta.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <label class='ev-field'>
              <span>Description</span>
              <textarea
                id='ev-ne-desc'
                rows={3}
                maxLength={600}
                placeholder='What will people learn, build, or share?'
              />
            </label>
          </div>
          <footer class='ev-modal-foot'>
            <button
              type='button'
              class='ev-ghost-btn'
              data-close-modal='ev-event-modal'
              onclick={onCloseModal}
            >
              Cancel
            </button>
            <button
              type='submit'
              class='ev-primary-btn'
              id='ev-ne-submit-btn'
            >
              Publish event
            </button>
          </footer>
        </form>
      </div>

      {/* CHECK-IN PASS MODAL (ZERO-CDN PURE-TS QR) */}
      <div
        class='ev-modal-scrim'
        id='ev-pass-modal'
        onclick={onBackdropClick}
        hidden
      >
        <div
          class='ev-modal narrow'
          role='dialog'
          aria-modal='true'
          aria-labelledby='ev-pass-heading'
        >
          <header class='ev-modal-head'>
            <h2 id='ev-pass-heading'>Check-in pass</h2>
            <button
              type='button'
              class='ev-icon-btn sm'
              data-close-modal='ev-pass-modal'
              aria-label='Close'
              onclick={onCloseModal}
            >
              <Icon
                name='x'
                size={15}
              />
            </button>
          </header>
          <div class='ev-modal-body ev-pass-body'>
            <p
              class='ev-pass-meta'
              id='ev-pass-meta'
            />
            <div
              class='ev-qr-shell'
              id='ev-qr-shell'
            />
            <div class='ev-pass-code-row'>
              <code id='ev-pass-code' />
              <button
                type='button'
                class='ev-ghost-btn sm'
                id='ev-pass-copy-btn'
                onclick={onPassCopyClick}
              >
                <Icon
                  name='copy'
                  size={13}
                />
                <span>Copy</span>
              </button>
            </div>
            <p class='ev-field-hint'>
              Generated locally in your browser — works offline with
              no external QR service.
            </p>
          </div>
          <footer class='ev-modal-foot'>
            <button
              type='button'
              class='ev-ghost-btn'
              id='ev-pass-dl-btn'
              onclick={onPassDlClick}
            >
              <Icon
                name='download-simple'
                size={14}
              />
              <span>Download SVG</span>
            </button>
            <button
              type='button'
              class='ev-primary-btn'
              data-close-modal='ev-pass-modal'
              onclick={onCloseModal}
            >
              Done
            </button>
          </footer>
        </div>
      </div>

      {/* PRE-JOIN GREENROOM MODAL */}
      <div
        class='ev-modal-scrim'
        id='ev-room-modal'
        onclick={onBackdropClick}
        hidden
      >
        <div
          class='ev-modal'
          role='dialog'
          aria-modal='true'
          aria-labelledby='ev-room-heading'
        >
          <header class='ev-modal-head'>
            <h2 id='ev-room-heading'>Join room</h2>
            <button
              type='button'
              class='ev-icon-btn sm'
              data-close-modal='ev-room-modal'
              aria-label='Close'
              onclick={onCloseModal}
            >
              <Icon
                name='x'
                size={15}
              />
            </button>
          </header>
          <div class='ev-modal-body ev-room-body'>
            <div
              class='ev-room-stage'
              id='ev-room-stage'
            >
              <div
                class='ev-room-avatar'
                id='ev-room-avatar'
              >
                You
              </div>
              <p id='ev-room-status'>
                Mic and camera start off by default.
              </p>
            </div>
            <div class='ev-room-controls'>
              <button
                type='button'
                class='ev-ctrl-btn'
                id='ev-room-mic-btn'
                aria-pressed='false'
                onclick={onRoomMicClick}
              >
                <Icon
                  name='microphone-slash'
                  size={15}
                />
                <span>Mic off</span>
              </button>
              <button
                type='button'
                class='ev-ctrl-btn'
                id='ev-room-cam-btn'
                aria-pressed='false'
                onclick={onRoomCamClick}
              >
                <Icon
                  name='video-camera-slash'
                  size={15}
                />
                <span>Cam off</span>
              </button>
              <button
                type='button'
                class='ev-ctrl-btn is-active'
                id='ev-room-audio-btn'
                aria-pressed='true'
                onclick={onRoomAudioClick}
              >
                <Icon
                  name='speaker-high'
                  size={15}
                />
                <span>Audio-only</span>
              </button>
              <button
                type='button'
                class='ev-ctrl-btn is-active'
                id='ev-room-cap-btn'
                aria-pressed='true'
                onclick={onRoomCapClick}
              >
                <Icon
                  name='closed-captioning'
                  size={15}
                />
                <span>Captions on</span>
              </button>
            </div>
          </div>
          <footer class='ev-modal-foot'>
            <button
              type='button'
              class='ev-ghost-btn'
              data-close-modal='ev-room-modal'
              onclick={onCloseModal}
            >
              Cancel
            </button>
            <button
              type='button'
              class='ev-primary-btn'
              id='ev-room-enter-btn'
              onclick={onRoomEnterClick}
            >
              Enter room
            </button>
          </footer>
        </div>
      </div>

      {/* MEMBER CARD POPOVER */}
      <div
        class='ev-member-pop'
        id='ev-member-pop'
        role='dialog'
        aria-label='Member card'
        hidden
      />

      {/* LIGHTBOX */}
      <div
        class='ev-modal-scrim'
        id='ev-lightbox'
        onclick={onBackdropClick}
        hidden
      >
        <div class='ev-lightbox-inner'>
          <button
            type='button'
            class='ev-icon-btn ev-lb-close'
            data-close-modal='ev-lightbox'
            aria-label='Close preview'
            onclick={onCloseModal}
          >
            <Icon
              name='x'
              size={18}
            />
          </button>
          <img
            id='ev-lb-img'
            src=''
            alt=''
            referrerPolicy='no-referrer'
          />
          <p id='ev-lb-cap' />
        </div>
      </div>

      {/* COMMAND PALETTE */}
      <div
        class='ev-palette-scrim'
        id='ev-palette'
        onclick={onBackdropClick}
        hidden
      >
        <div
          class='ev-palette'
          role='dialog'
          aria-modal='true'
          aria-label='Search events and commands'
        >
          <div class='ev-pal-input-row'>
            <Icon
              name='magnifying-glass'
              size={16}
            />
            <input
              id='ev-pal-input'
              type='text'
              placeholder='Jump to events, cities, views, or timezones…'
              aria-label='Search events'
              autoComplete='off'
              oninput={onPaletteInput}
            />
            <kbd>ESC</kbd>
          </div>
          <div
            class='ev-pal-list'
            id='ev-pal-list'
            onclick={onEventsClick}
          />
        </div>
      </div>

      <div
        class='ev-toast'
        id='ev-toast'
        role='status'
        aria-live='polite'
        hidden
      />

      {/* Register icons rendered dynamically by browser.ts inside #icon-sprite */}
      <div
        hidden
        aria-hidden='true'
      >
        {[
          'qr-code',
          'ticket',
          'calendar-plus',
          'arrow-up',
          'pencil-simple',
          'trash',
          'info',
          'wheelchair',
          'video-camera',
          'video-camera-slash',
          'microphone',
          'microphone-slash',
          'closed-captioning',
          'speaker-high',
          'copy',
          'bookmark-simple',
          'download-simple',
          'warning-circle',
          'corners-out',
          'plus',
          'check',
          'clock',
          'map-pin',
          'globe'
        ].map((name) => (
          <Icon
            name={name}
            size={14}
          />
        ))}
      </div>
    </div>
  )
}

export default EventsView
