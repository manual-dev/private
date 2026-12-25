import * as css from './style.css'
import { Icon } from '#ui'
import Shell from '../Shell/index.tsx'
import * as windowBrowser from '../Window/browser.ts'
import { Window } from '../Window/index.tsx'
import * as browser from './browser.ts'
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
    <div class={css.sideHead}>
      <span class={css.sideTitle}>Events</span>
      <span
        class={css.sideCount}
        id='ev-side-count'
      >
        {upcomingSorted.length}
      </span>
      <button
        type='button'
        class={`${css.iconBtn} ${css.sm} ${css.mobileOnly}`}
        aria-label='Close events sidebar'
        onclick={windowBrowser.closeWindowDrawers}
      >
        <Icon
          name='x'
          size={14}
        />
      </button>
    </div>
  )

  const sidebar = (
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
        <button
          type='button'
          class={`${css.navRow} ${css.active}`}
          data-quick-filter='upcoming'
          onclick={browser.selectQuickFilter}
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
        <button
          type='button'
          class={css.navRow}
          data-quick-filter='saved'
          onclick={browser.selectQuickFilter}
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
            class={`${css.navRow} ${css.warn}`}
            id='ev-side-conflict-btn'
            onclick={browser.openGoingTab}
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
            class={`${css.navRow} ${css.warn}`}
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
        <div
          class={css.sideList}
          id='ev-city-list'
        >
          <button
            type='button'
            class={`${css.filterRow} ${css.active}`}
            data-city='all'
            aria-pressed='true'
            onclick={browser.selectCity}
          >
            <Icon
              name='globe'
              size={13}
              class={css.rowIc}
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
                class={css.filterRow}
                data-city={city}
                aria-pressed='false'
                onclick={browser.selectCity}
              >
                <Icon
                  name='map-pin'
                  size={13}
                  class={css.rowIc}
                />
                <span>{city}</span>
                <small>{count}</small>
              </button>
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
          <Icon
            name='download-simple'
            size={14}
          />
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

  const topbar = (
    <div class={css.topbar}>
      <button
        type='button'
        class={`${css.iconBtn} ${css.mobileOnly}`}
        aria-label='Toggle events sidebar'
        onclick={windowBrowser.toggleWindowSidebar}
      >
        <Icon
          name='sidebar'
          size={16}
        />
      </button>

      <div
        class={css.viewTabs}
        id='ev-view-tabs'
        role='tablist'
        aria-label='Calendar view'
      >
        {VIEW_TABS.map((tab) => (
          <button
            type='button'
            role='tab'
            class={`${css.viewTab}${tab.id === 'agenda' ? ` ${css.active}` : ''}`}
            data-view={tab.id}
            aria-selected={tab.id === 'agenda' ? 'true' : 'false'}
            onclick={browser.selectView}
          >
            <Icon
              name={tab.icon}
              size={14}
            />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      <div class={css.periodNav}>
        <button
          type='button'
          class={`${css.iconBtn} ${css.sm}`}
          id='ev-prev-btn'
          aria-label='Previous period'
          onclick={browser.prevPeriod}
        >
          <Icon
            name='caret-left'
            size={14}
          />
        </button>
        <button
          type='button'
          class={css.todayBtn}
          id='ev-today-btn'
          onclick={browser.jumpToToday}
        >
          Today
        </button>
        <button
          type='button'
          class={`${css.iconBtn} ${css.sm}`}
          id='ev-next-btn'
          aria-label='Next period'
          onclick={browser.nextPeriod}
        >
          <Icon
            name='caret-right'
            size={14}
          />
        </button>
        <span
          class={css.periodLabel}
          id='ev-period-label'
        >
          {formatMonthShort(2026, 12)}
        </span>
      </div>

      <span class={css.grow} />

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
            <option value={tz.id}>{tz.label}</option>
          ))}
        </select>
      </label>

      <button
        type='button'
        class={`${css.iconBtn} ${css.desktopOnly}`}
        id='ev-zen-btn'
        aria-label='Toggle inspector pane'
        title='Toggle inspector pane'
        onclick={browser.toggleZen}
      >
        <Icon
          name='corners-out'
          size={15}
        />
      </button>

      <button
        type='button'
        class={`${css.iconBtn} ${css.mobileOnly}`}
        aria-label='Open event details'
        onclick={windowBrowser.openWindowAside}
      >
        <Icon
          name='sliders-horizontal'
          size={16}
        />
      </button>

      <button
        type='button'
        class={css.primaryBtn}
        id='ev-host-btn'
        onclick={browser.showHostModal}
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
    <div class={css.asideHead}>
      <div
        class={css.asideTabs}
        role='tablist'
        aria-label='Inspector'
      >
        <button
          type='button'
          role='tab'
          class={`${css.asideTab} ${css.active}`}
          data-aside-tab='event'
          aria-selected='true'
          onclick={browser.selectAsideTab}
        >
          Details
        </button>
        <button
          type='button'
          role='tab'
          class={css.asideTab}
          data-aside-tab='going'
          aria-selected='false'
          onclick={browser.selectAsideTab}
        >
          <span>Going</span>
          <span
            class={css.tabCount}
            id='ev-going-badge'
          >
            {goingCount}
          </span>
        </button>
      </div>
      <button
        type='button'
        class={`${css.iconBtn} ${css.sm} ${css.mobileOnly}`}
        aria-label='Close inspector'
        onclick={windowBrowser.closeWindowDrawers}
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
    <div class={css.asideBody}>
      <div
        id='ev-panel-event'
        class={css.asidePanel}
        onclick={browser.handleClick}
        onchange={browser.handleChange}
        oninput={browser.handleInput}
        onsubmit={browser.handleSubmit}
      >
        <div class={css.detCover}>
          <img
            src={featured.image}
            alt={featured.title}
            loading='eager'
            referrerPolicy='no-referrer'
          />
          <button
            type='button'
            class={css.coverZoom}
            data-lightbox-src={featured.image}
            data-lightbox-cap={featured.title}
            aria-label='Expand cover image'
            onclick={browser.openLightbox}
          >
            <Icon
              name='corners-out'
              size={14}
            />
          </button>
        </div>

        <div class={css.detBody}>
          <div class={css.detEyebrow}>
            <span class={`${css.fmtDot} ${css[featured.format] ?? ''}`} />
            <span>{FORMAT_META[featured.format].label}</span>
            <span aria-hidden='true'>·</span>
            <span>{featured.topic}</span>
            <span aria-hidden='true'>·</span>
            <span>{featuredCountdown.label}</span>
          </div>
          <h2 class={css.detTitle}>{featured.title}</h2>
          <p class={css.detDesc}>{featured.desc}</p>
          <div class={css.detMetaRow}>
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
            <div class={css.detMetaRow}>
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
            <div class={css.detMetaRow}>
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
        class={css.asidePanel}
        onclick={browser.handleClick}
        hidden
      />
    </div>
  )

  return (
    <Shell>
    <div
      class={css.root}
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

        {/* AGENDA VIEW (SSR default) */}
        <section
          class={css.stage}
          id='ev-view-agenda'
          aria-label='Event agenda'
        >
          <div
            class={css.agendaWrap}
            id='ev-agenda-wrap'
          >
            <article
              class={css.hero}
              id='ev-next-hero'
              data-select-event={featured.id}
              onclick={browser.handleClick}
            >
              <div class={css.heroMedia}>
                <img
                  src={featured.image}
                  alt={featured.title}
                  loading='eager'
                  referrerPolicy='no-referrer'
                />
              </div>
              <div class={css.heroCopy}>
                <div class={css.eyebrow}>
                  <span class={`${css.fmtDot} ${css[featured.format] ?? ''}`} />
                  <span>{FORMAT_META[featured.format].label}</span>
                  <span aria-hidden='true'>·</span>
                  <span>{featured.topic}</span>
                  <span aria-hidden='true'>·</span>
                  <span class={css.heroCountdown}>
                    {featuredCountdown.label}
                  </span>
                </div>
                <h1 class={css.heroTitle}>{featured.title}</h1>
                <p class={css.heroExcerpt}>
                  {extractSummary(featured.desc, 155)}
                </p>
                <div class={css.heroMeta}>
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
                <div class={css.heroActions}>
                  <button
                    type='button'
                    class={css.primaryBtn}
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
                    class={css.ghostBtn}
                    data-select-event={featured.id}
                  >
                    View details
                  </button>
                </div>
              </div>
            </article>

            <div
              class={css.agendaGroups}
              id='ev-agenda-groups'
              onclick={browser.handleClick}
            >
              {groupedAgenda.map((group) => (
                <section class={css.dayGroup}>
                  <h2 class={css.dayHeading}>
                    {formatDayHeading(group.key, todayKey)}
                  </h2>
                  <div class={css.dayList}>
                    {group.items.map((ev) => {
                      const dt = new Date(ev.start)
                      const full = isEventFull(ev)
                      const left = seatsRemaining(ev)
                      const host = MEMBERS[ev.hostId]
                      return (
                        <article
                          class={`${css.row}${ev.id === featured.id ? ` ${css.selected}` : ''}`}
                          data-select-event={ev.id}
                        >
                          <div class={css.rowTime}>
                            <time dateTime={ev.start}>
                              {formatTimeOnly(dt, 'UTC', '24')}
                            </time>
                            <small>
                              {formatDuration(ev.durationMin)}
                            </small>
                          </div>
                          <div class={css.rowMain}>
                            <div class={css.rowEyebrow}>
                              <span
                                class={`${css.fmtDot} ${css[ev.format] ?? ''}`.trim()}
                              />
                              <span>
                                {FORMAT_META[ev.format].label}
                              </span>
                              <span aria-hidden='true'>·</span>
                              <span>{ev.topic}</span>
                              {full ? (
                                <>
                                  <span aria-hidden='true'>·</span>
                                  <span class={css.warnText}>
                                    Waitlist
                                  </span>
                                </>
                              ) : null}
                            </div>
                            <h3 class={css.rowTitle}>{ev.title}</h3>
                            <p class={css.rowMeta}>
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
                          <div class={css.rowSide}>
                            <span class={css.rowCap}>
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
              class={css.empty}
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
                class={css.ghostBtn}
                onclick={browser.resetFilters}
              >
                Reset filters
              </button>
            </div>
          </div>
        </section>

        {/* MONTH VIEW */}
        <section
          class={css.stage}
          id='ev-view-month'
          aria-label='Month calendar'
          hidden
        >
          <div class={css.monthWrap}>
            <div class={css.monthMeta}>
              <span id='ev-month-stat' />
              <div class={css.legend}>
                <span>
                  <i class={`${css.fmtDot} ${css.virtual}`} /> Virtual
                </span>
                <span>
                  <i class={`${css.fmtDot} ${css.physical}`} /> In-person
                </span>
                <span>
                  <i class={`${css.fmtDot} ${css.hybrid}`} /> Hybrid
                </span>
              </div>
            </div>
            <div
              class={css.monthWeekdays}
              id='ev-month-weekdays'
            />
            <div
              class={css.monthGrid}
              id='ev-month-grid'
              onclick={browser.handleClick}
            />
            <div
              class={css.dayStrip}
              id='ev-day-strip'
              onclick={browser.handleClick}
              hidden
            />
          </div>
        </section>

        {/* WEEK VIEW */}
        <section
          class={css.stage}
          id='ev-view-week'
          aria-label='Week calendar'
          hidden
        >
          <div class={css.weekWrap}>
            <div
              class={css.weekHead}
              id='ev-week-head'
            />
            <div
              class={css.weekScroll}
              id='ev-week-scroll'
            >
              <div class={css.weekBody}>
                <div
                  class={css.weekHours}
                  id='ev-week-hours'
                />
                <div
                  class={css.weekCols}
                  id='ev-week-cols'
                  onclick={browser.handleClick}
                />
                <div
                  class={css.weekNow}
                  id='ev-week-now'
                  hidden
                />
              </div>
            </div>
          </div>
        </section>

        {/* MAP VIEW (100% Zero-CDN Interactive SVG) */}
        <section
          class={css.stage}
          id='ev-view-map'
          aria-label='Venue map'
          hidden
        >
          <div class={css.mapWrap}>
            <div class={css.mapBar}>
              <div>
                <h2 class={css.mapTitle}>
                  Gatherings around the world
                </h2>
                <p
                  class={css.mapSub}
                  id='ev-map-count'
                >
                  {CITY_NAMES.length} cities · offline vector map
                </p>
              </div>
              <div
                class={css.mapCities}
                id='ev-map-cities'
              >
                <button
                  type='button'
                  class={`${css.topicBtn} ${css.active}`}
                  data-city='all'
                  onclick={browser.selectCity}
                >
                  All
                </button>
                {CITY_NAMES.map((city) => (
                  <button
                    type='button'
                    class={css.topicBtn}
                    data-city={city}
                    onclick={browser.selectCity}
                  >
                    {city}
                  </button>
                ))}
              </div>
            </div>

            <div class={css.mapFrame}>
              <svg
                id='ev-world-svg'
                class={css.worldSvg}
                viewBox='0 0 960 480'
                role='img'
                aria-label='Interactive venue world map'
              >
                <g class={css.mapGraticule}>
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
                <g class={css.mapLand}>
                  {WORLD_LANDMASS_PATHS.map((d) => (
                    <path d={d} />
                  ))}
                </g>
                <g
                  
                  id='ev-map-pins'
                  onclick={browser.handleClick}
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
                        class={css.pin}
                        data-map-city={city}
                        transform={`translate(${pt.x}, ${pt.y})`}
                      >
                        <circle
                          class={css.pinHalo}
                          r='14'
                        />
                        <circle
                          class={css.pinDot}
                          r='6'
                        />
                        <text
                          class={css.pinLabel}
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
              class={css.venueStrip}
              id='ev-venue-strip'
              onclick={browser.handleClick}
            />
          </div>
        </section>
      </Window>

      {/* HOST / EDIT EVENT MODAL */}
      <div
        class={css.modalScrim}
        id='ev-event-modal'
        onclick={browser.dismissModal}
        hidden
      >
        <form
          class={css.modal}
          id='ev-event-form'
          role='dialog'
          aria-modal='true'
          aria-labelledby='ev-modal-title'
          onsubmit={browser.submitEventForm}
        >
          <header class={css.modalHead}>
            <h2 id='ev-modal-title'>Host an event</h2>
            <button
              type='button'
              class={`${css.iconBtn} ${css.sm}`}
              data-close-modal='ev-event-modal'
              aria-label='Close'
              onclick={browser.closeModal}
            >
              <Icon
                name='x'
                size={15}
              />
            </button>
          </header>
          <div class={css.modalBody}>
            <input
              type='hidden'
              id='ev-ne-id'
            />
            <label class={css.field}>
              <span>Title</span>
              <input
                id='ev-ne-title'
                type='text'
                required
                maxLength={120}
                placeholder='Quiet CSS Workshop'
              />
            </label>

            <div class={css.field}>
              <span>Format</span>
              <div
                class={css.formatSwitch}
                role='radiogroup'
                aria-label='Event format'
              >
                {(['virtual', 'physical', 'hybrid'] as const).map(
                  (fmt) => (
                    <button
                      type='button'
                      class={`${css.formatOpt}${fmt === 'virtual' ? ` ${css.active}` : ''}`}
                      data-ne-format={fmt}
                      onclick={browser.selectNewEventFormat}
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

            <div class={css.formGrid}>
              <label class={css.field}>
                <span>Date</span>
                <input
                  id='ev-ne-date'
                  type='date'
                  required
                />
              </label>
              <label class={css.field}>
                <span>Start time</span>
                <input
                  id='ev-ne-time'
                  type='time'
                  required
                />
              </label>
              <label class={css.field}>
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
              class={css.fieldHint}
              id='ev-ne-tz-note'
            >
              Times interpreted in your active timezone.
            </p>

            <div
              class={`${css.formGrid} ${css.two}`}
              id='ev-ne-virtual-fields'
            >
              <label class={css.field}>
                <span>Room platform</span>
                <select id='ev-ne-platform'>
                  <option>Tempo Live Room</option>
                  <option>Tempo Audio Room</option>
                  <option>Jitsi Meet</option>
                  <option>External link</option>
                </select>
              </label>
              <label class={css.field}>
                <span>Stream URL</span>
                <input
                  id='ev-ne-stream'
                  type='url'
                  placeholder='https://meet.tempo.local/room'
                />
              </label>
            </div>

            <div
              class={`${css.formGrid} ${css.two}`}
              id='ev-ne-physical-fields'
              hidden
            >
              <label class={css.field}>
                <span>City</span>
                <select id='ev-ne-city'>
                  {CITY_NAMES.map((city) => (
                    <option value={city}>{city}</option>
                  ))}
                </select>
              </label>
              <label class={css.field}>
                <span>Venue name</span>
                <input
                  id='ev-ne-venue'
                  type='text'
                  placeholder='Reading Loft'
                />
              </label>
            </div>

            <div class={css.formGrid}>
              <label class={css.field}>
                <span>Topic</span>
                <select id='ev-ne-topic'>
                  {TOPICS.map((topic) => (
                    <option value={topic}>{topic}</option>
                  ))}
                </select>
              </label>
              <label class={css.field}>
                <span>Capacity (0 = open)</span>
                <input
                  id='ev-ne-capacity'
                  type='number'
                  min='0'
                  max='2000'
                  value='40'
                />
              </label>
              <label class={css.field}>
                <span>Admission</span>
                <input
                  id='ev-ne-price'
                  type='text'
                  value='Free'
                  maxLength={40}
                />
              </label>
            </div>

            <div class={css.field}>
              <span>Accessibility</span>
              <div class={css.checkGrid}>
                {Object.entries(ACCESS_META).map(([key, meta]) => (
                  <label class={css.checkItem}>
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

            <label class={css.field}>
              <span>Description</span>
              <textarea
                id='ev-ne-desc'
                rows={3}
                maxLength={600}
                placeholder='What will people learn, build, or share?'
              />
            </label>
          </div>
          <footer class={css.modalFoot}>
            <button
              type='button'
              class={css.ghostBtn}
              data-close-modal='ev-event-modal'
              onclick={browser.closeModal}
            >
              Cancel
            </button>
            <button
              type='submit'
              class={css.primaryBtn}
              id='ev-ne-submit-btn'
            >
              Publish event
            </button>
          </footer>
        </form>
      </div>

      {/* CHECK-IN PASS MODAL (ZERO-CDN PURE-TS QR) */}
      <div
        class={css.modalScrim}
        id='ev-pass-modal'
        onclick={browser.dismissModal}
        hidden
      >
        <div
          class={`${css.modal} ${css.narrow}`}
          role='dialog'
          aria-modal='true'
          aria-labelledby='ev-pass-heading'
        >
          <header class={css.modalHead}>
            <h2 id='ev-pass-heading'>Check-in pass</h2>
            <button
              type='button'
              class={`${css.iconBtn} ${css.sm}`}
              data-close-modal='ev-pass-modal'
              aria-label='Close'
              onclick={browser.closeModal}
            >
              <Icon
                name='x'
                size={15}
              />
            </button>
          </header>
          <div class={`${css.modalBody} ${css.passBody}`}>
            <p
              class={css.passMeta}
              id='ev-pass-meta'
            />
            <div
              class={css.qrShell}
              id='ev-qr-shell'
            />
            <div class={css.passCodeRow}>
              <code id='ev-pass-code' />
              <button
                type='button'
                class={`${css.ghostBtn} ${css.sm}`}
                id='ev-pass-copy-btn'
                onclick={browser.copyPassCode}
              >
                <Icon
                  name='copy'
                  size={13}
                />
                <span>Copy</span>
              </button>
            </div>
            <p class={css.fieldHint}>
              Generated locally in your browser — works offline with
              no external QR service.
            </p>
          </div>
          <footer class={css.modalFoot}>
            <button
              type='button'
              class={css.ghostBtn}
              id='ev-pass-dl-btn'
              onclick={browser.downloadPass}
            >
              <Icon
                name='download-simple'
                size={14}
              />
              <span>Download SVG</span>
            </button>
            <button
              type='button'
              class={css.primaryBtn}
              data-close-modal='ev-pass-modal'
              onclick={browser.closeModal}
            >
              Done
            </button>
          </footer>
        </div>
      </div>

      {/* PRE-JOIN GREENROOM MODAL */}
      <div
        class={css.modalScrim}
        id='ev-room-modal'
        onclick={browser.dismissModal}
        hidden
      >
        <div
          class={css.modal}
          role='dialog'
          aria-modal='true'
          aria-labelledby='ev-room-heading'
        >
          <header class={css.modalHead}>
            <h2 id='ev-room-heading'>Join room</h2>
            <button
              type='button'
              class={`${css.iconBtn} ${css.sm}`}
              data-close-modal='ev-room-modal'
              aria-label='Close'
              onclick={browser.closeModal}
            >
              <Icon
                name='x'
                size={15}
              />
            </button>
          </header>
          <div class={css.modalBody}>
            <div
              class={css.roomStage}
              id='ev-room-stage'
            >
              <div
                class={css.roomAvatar}
                id='ev-room-avatar'
              >
                You
              </div>
              <p id='ev-room-status'>
                Mic and camera start off by default.
              </p>
            </div>
            <div class={css.roomControls}>
              <button
                type='button'
                class={css.ctrlBtn}
                id='ev-room-mic-btn'
                aria-pressed='false'
                onclick={browser.toggleRoomMic}
              >
                <Icon
                  name='microphone-slash'
                  size={15}
                />
                <span>Mic off</span>
              </button>
              <button
                type='button'
                class={css.ctrlBtn}
                id='ev-room-cam-btn'
                aria-pressed='false'
                onclick={browser.toggleRoomCam}
              >
                <Icon
                  name='video-camera-slash'
                  size={15}
                />
                <span>Cam off</span>
              </button>
              <button
                type='button'
                class={`${css.ctrlBtn} ${css.active}`}
                id='ev-room-audio-btn'
                aria-pressed='true'
                onclick={browser.toggleRoomAudio}
              >
                <Icon
                  name='speaker-high'
                  size={15}
                />
                <span>Audio-only</span>
              </button>
              <button
                type='button'
                class={`${css.ctrlBtn} ${css.active}`}
                id='ev-room-cap-btn'
                aria-pressed='true'
                onclick={browser.toggleRoomCaptions}
              >
                <Icon
                  name='closed-captioning'
                  size={15}
                />
                <span>Captions on</span>
              </button>
            </div>
          </div>
          <footer class={css.modalFoot}>
            <button
              type='button'
              class={css.ghostBtn}
              data-close-modal='ev-room-modal'
              onclick={browser.closeModal}
            >
              Cancel
            </button>
            <button
              type='button'
              class={css.primaryBtn}
              id='ev-room-enter-btn'
              onclick={browser.enterRoom}
            >
              Enter room
            </button>
          </footer>
        </div>
      </div>

      {/* MEMBER CARD POPOVER */}
      <div
        class={css.memberPop}
        id='ev-member-pop'
        role='dialog'
        aria-label='Member card'
        hidden
      />

      {/* LIGHTBOX */}
      <div
        class={css.modalScrim}
        id='ev-lightbox'
        onclick={browser.dismissModal}
        hidden
      >
        <div class={css.lightboxInner}>
          <button
            type='button'
            class={`${css.iconBtn} ${css.lbClose}`}
            data-close-modal='ev-lightbox'
            aria-label='Close preview'
            onclick={browser.closeModal}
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
        class={css.paletteScrim}
        id='ev-palette'
        onclick={browser.dismissModal}
        hidden
      >
        <div
          class={css.palette}
          role='dialog'
          aria-modal='true'
          aria-label='Search events and commands'
        >
          <div class={css.palInputRow}>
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
              oninput={browser.filterPalette}
            />
            <kbd>ESC</kbd>
          </div>
          <div
            class={css.palList}
            id='ev-pal-list'
            onclick={browser.handleClick}
          />
        </div>
      </div>

      <div
        class={css.toast}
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
    </Shell>
  )
}

export default EventsView
