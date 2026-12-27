import * as detailCss from './Detail/style.css'
import * as calendarCss from './Calendar/style.css'
import * as agendaCss from './Agenda/style.css'
import * as asideCss from './Aside/style.css'
import * as mapCss from './Map/style.css'
import * as overlaysCss from './Overlays/style.css'
import * as sidebarCss from './Sidebar/style.css'
import * as css from './style.css'
import {
  ACCESS_META,
  CITY_COORDS,
  CITY_NAMES,
  DEFAULT_PREFS,
  DEFAULT_RSVPS,
  DEFAULT_SAVED,
  FORMAT_META,
  HOUR_PX,
  MEMBERS,
  SEED_EVENTS,
  STORAGE_KEY,
  TIMEZONES,
  TODAY_REF_ISO,
  addDaysKey,
  buildIcs,
  buildQrSvg,
  dateFromLocalInput,
  detectConflicts,
  escapeHtml,
  extractSummary,
  fillRatio,
  filterAndSortEvents,
  formatCountdown,
  formatDayHeading,
  formatDuration,
  formatMonthShort,
  formatMonthTitle,
  formatShortDate,
  formatTimeOnly,
  getMonthGridCells,
  getNextFeaturedEvent,
  getParts,
  getWeekStartKey,
  isEventFree,
  isEventFull,
  isEventPast,
  layoutOverlaps,
  passCodeFor,
  projectGeoPoint,
  resolveTz,
  seatsRemaining,
  tzShortLabel
} from './data.ts'

import type {
  AsideTab,
  CalendarView,
  CityInfo,
  EventFormat,
  EventPrefs,
  EventsInitialPayload,
  Member,
  RsvpRecord,
  RsvpStatus,
  TempoEvent
} from './data.ts'

interface PersistedState {
  prefs?: Partial<EventPrefs>
  rsvps?: Record<string, RsvpRecord>
  saved?: string[]
  customEvents?: TempoEvent[]
  qaOverrides?: Record<string, TempoEvent['qa']>
  votedQa?: string[]
}

interface EventsState {
  view: CalendarView
  asideTab: AsideTab
  cursorYear: number
  cursorMonth: number
  weekAnchorKey: string
  selectedDayKey: string
  activeEventId: string
  format: 'all' | EventFormat
  topic: string
  city: string
  search: string
  freeOnly: boolean
  hidePast: boolean
  hideFull: boolean
  savedOnly: boolean
  neFormat: EventFormat
  editingId: string
  pendingDeleteId: string
  passEventId: string
  roomEventId: string
  roomMic: boolean
  roomCam: boolean
  roomAudioOnly: boolean
  roomCaptions: boolean
  palIdx: number
  qaSort: 'top' | 'new'
  weekScrolled: boolean
  prefs: EventPrefs
  rsvps: Record<string, RsvpRecord>
  savedIds: Set<string>
  votedQa: Set<string>
  customEvents: TempoEvent[]
  qaOverrides: Record<string, TempoEvent['qa']>
  events: TempoEvent[]
  members: Record<string, Member>
  cities: Record<string, CityInfo>
  nowMs: number
  todayKey: string
  toastTimer: ReturnType<typeof setTimeout> | null
  countdownTimer: ReturnType<typeof setInterval> | null
}

interface CommandItem {
  label: string
  meta: string
  run: () => void
}

function ic(name: string, size: number = 14): string {
  return `<svg class='${asideCss.icon}' width='${size}' height='${size}' fill='currentColor' aria-hidden='true'><use href='#ph-${name}' /></svg>`
}

function el<T extends HTMLElement = HTMLElement>(
  root: HTMLElement,
  id: string
): T | null {
  return root.querySelector<T>(`#${id}`)
}

function loadPersisted(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object'
      ? (parsed as PersistedState)
      : {}
  } catch {
    return {}
  }
}

function savePersisted(state: EventsState): void {
  try {
    const payload: PersistedState = {
      prefs: state.prefs,
      rsvps: state.rsvps,
      saved: Array.from(state.savedIds),
      customEvents: state.customEvents,
      qaOverrides: state.qaOverrides,
      votedQa: Array.from(state.votedQa)
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  } catch {
    // ignore storage quota errors
  }
}

function showToast(
  root: HTMLElement,
  state: EventsState,
  msg: string
): void {
  const toast = el(root, 'ev-toast')
  if (!toast) return
  toast.textContent = msg
  toast.hidden = false
  if (state.toastTimer) clearTimeout(state.toastTimer)
  state.toastTimer = setTimeout(() => {
    toast.hidden = true
  }, 2400)
}

function downloadText(
  filename: string,
  content: string,
  mime: string
): void {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function buildEventsUrl(
  state: EventsState,
  overrides: Partial<{
    view: CalendarView
    format: 'all' | EventFormat
    city: string
    topic: string
    savedOnly: boolean
  }> = {}
): string {
  const view = overrides.view ?? state.view
  const format = overrides.format ?? state.format
  const city = overrides.city ?? state.city
  const topic = overrides.topic ?? state.topic
  const savedOnly = overrides.savedOnly ?? state.savedOnly
  const base =
    view === 'month'
      ? '/events/month'
      : view === 'week'
        ? '/events/week'
        : view === 'map'
          ? '/events/map'
          : '/events'
  const sp = new URLSearchParams()
  if (format !== 'all') sp.set('format', format)
  if (city !== 'all') sp.set('city', city)
  if (topic !== 'all') sp.set('topic', topic)
  if (savedOnly) sp.set('saved', '1')
  const qs = sp.toString()
  return qs ? `${base}?${qs}` : base
}

function navigateEvents(href: string): void {
  const nav = (
    window as unknown as {
      navigation?: { navigate?: (url: string) => void }
    }
  ).navigation
  if (nav?.navigate) {
    nav.navigate(href)
  } else {
    window.location.href = href
  }
}

function mergeEvents(
  seed: TempoEvent[],
  custom: TempoEvent[],
  qaOverrides: Record<string, TempoEvent['qa']>
): TempoEvent[] {
  const combined = [...seed, ...custom].map((ev) => {
    const qa = qaOverrides[ev.id]
    return qa ? { ...ev, qa } : { ...ev, qa: ev.qa.slice() }
  })
  return combined.sort(
    (a, b) =>
      new Date(a.start).getTime() - new Date(b.start).getTime()
  )
}

function activeRsvp(state: EventsState, evId: string): RsvpRecord {
  return (
    state.rsvps[evId] ?? {
      status: 'none',
      plusOne: 0,
      showCard: state.prefs.showCard,
      note: '',
      reminder: true
    }
  )
}

function goingTotalCount(state: EventsState): number {
  return Object.values(state.rsvps).filter(
    (r) =>
      r.status === 'going' ||
      r.status === 'maybe' ||
      r.status === 'waitlist'
  ).length
}

function visibleEvents(state: EventsState): TempoEvent[] {
  let list = filterAndSortEvents(
    state.events,
    {
      format: state.format,
      topic: state.topic,
      city: state.city,
      search: state.search,
      freeOnly: state.freeOnly,
      hidePast: state.hidePast,
      hideFull: state.hideFull
    },
    state.nowMs
  )
  if (state.savedOnly) {
    list = list.filter((ev) => state.savedIds.has(ev.id))
  }
  return list
}

function findEvent(
  state: EventsState,
  id: string
): TempoEvent | undefined {
  return state.events.find((e) => e.id === id)
}

function renderPeriodLabel(
  root: HTMLElement,
  state: EventsState
): void {
  const lbl = el(root, 'ev-period-label')
  if (!lbl) return
  if (state.view === 'week') {
    const startKey = getWeekStartKey(
      state.weekAnchorKey,
      state.prefs.weekStart
    )
    const endKey = addDaysKey(startKey, 6)
    const [sy = 2026, sm = 12, sd = 1] = startKey
      .split('-')
      .map(Number)
    const [ey = 2026, em = 12, ed = 1] = endKey.split('-').map(Number)
    const f = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC'
    })
    lbl.textContent = `${f.format(new Date(Date.UTC(sy, sm - 1, sd, 12)))} – ${f.format(new Date(Date.UTC(ey, em - 1, ed, 12)))}`
    return
  }
  lbl.textContent = formatMonthShort(
    state.cursorYear,
    state.cursorMonth
  )
}

function renderSidebarState(
  root: HTMLElement,
  state: EventsState
): void {
  const list = visibleEvents(state)
  const conflicts = detectConflicts(
    state.events,
    state.rsvps,
    state.nowMs
  )
  const sideCount = el(root, 'ev-side-count')
  if (sideCount) sideCount.textContent = String(list.length)
  const sideGoing = el(root, 'ev-side-going-count')
  if (sideGoing)
    sideGoing.textContent = String(goingTotalCount(state))
  const sideSaved = el(root, 'ev-side-saved-count')
  if (sideSaved) sideSaved.textContent = String(state.savedIds.size)
  const goingBadge = el(root, 'ev-going-badge')
  if (goingBadge)
    goingBadge.textContent = String(goingTotalCount(state))

  const conflictBtn = el(root, 'ev-side-conflict-btn')
  const conflictCount = el(root, 'ev-side-conflict-count')
  if (conflictBtn && conflictCount) {
    conflictCount.textContent = String(conflicts.length)
    conflictBtn.hidden = conflicts.length === 0
  }

  root
    .querySelectorAll<HTMLButtonElement>('[data-format]')
    .forEach((btn) => {
      const active = btn.dataset.format === state.format
      btn.dataset.active = active ? 'true' : 'false'
      btn.setAttribute('aria-pressed', active ? 'true' : 'false')
    })

  root
    .querySelectorAll<HTMLButtonElement>('[data-city]')
    .forEach((btn) => {
      const active = btn.dataset.city === state.city
      btn.dataset.active = active ? 'true' : 'false'
      btn.setAttribute('aria-pressed', active ? 'true' : 'false')
    })

  root
    .querySelectorAll<HTMLButtonElement>('[data-topic]')
    .forEach((btn) => {
      const active = btn.dataset.topic === state.topic
      btn.dataset.active = active ? 'true' : 'false'
    })

  root
    .querySelectorAll<HTMLButtonElement>('[data-week-start]')
    .forEach((btn) => {
      const active = Number(btn.dataset.weekStart) === state.prefs.weekStart
      btn.dataset.active = active ? 'true' : 'false'
    })

  root
    .querySelectorAll<HTMLButtonElement>('[data-hour-fmt]')
    .forEach((btn) => {
      const active = btn.dataset.hourFmt === state.prefs.hourFmt
      btn.dataset.active = active ? 'true' : 'false'
    })

  root
    .querySelectorAll<HTMLButtonElement>('[data-quick-filter]')
    .forEach((btn) => {
      const kind = btn.dataset.quickFilter
      const active =
        (kind === 'saved' && state.savedOnly) ||
        (kind === 'upcoming' &&
          !state.savedOnly &&
          state.asideTab === 'event')
      btn.dataset.active = active ? 'true' : 'false'
    })

  const fltFree = el<HTMLInputElement>(root, 'ev-flt-free')
  if (fltFree) fltFree.checked = state.freeOnly
  const fltPast = el<HTMLInputElement>(root, 'ev-flt-hide-past')
  if (fltPast) fltPast.checked = state.hidePast
  const fltFull = el<HTMLInputElement>(root, 'ev-flt-hide-full')
  if (fltFull) fltFull.checked = state.hideFull
  const prefCard = el<HTMLInputElement>(root, 'ev-pref-show-card')
  if (prefCard) prefCard.checked = state.prefs.showCard
  const prefCity = el<HTMLInputElement>(root, 'ev-pref-show-city')
  if (prefCity) prefCity.checked = state.prefs.showCity
  const prefAnon = el<HTMLInputElement>(root, 'ev-pref-anon-qa')
  if (prefAnon) prefAnon.checked = state.prefs.anonQa
  const tzSel = el<HTMLSelectElement>(root, 'ev-tz-select')
  if (tzSel) tzSel.value = state.prefs.tz

  const chips: string[] = []
  if (state.format !== 'all')
    chips.push(FORMAT_META[state.format].label)
  if (state.city !== 'all') chips.push(state.city)
  if (state.topic !== 'all') chips.push(state.topic)
  if (state.freeOnly) chips.push('Free only')
  if (state.hideFull) chips.push('Open seats')
  if (state.savedOnly) chips.push('Saved')
  if (state.search.trim()) chips.push(`“${state.search.trim()}”`)

  const ribbon = el(root, 'ev-filter-ribbon')
  const ribbonLbl = el(root, 'ev-filter-ribbon-label')
  const resetBtn = el(root, 'ev-reset-filters-btn')
  if (ribbon && ribbonLbl) {
    ribbon.hidden = chips.length === 0
    ribbonLbl.textContent = `${list.length} matching · ${chips.join(' · ')}`
  }
  if (resetBtn) {
    resetBtn.hidden = chips.length === 0 && state.hidePast
  }
}

function renderAgenda(root: HTMLElement, state: EventsState): void {
  const list = visibleEvents(state)
  const hero = el(root, 'ev-next-hero')
  const groupsEl = el(root, 'ev-agenda-groups')
  const emptyEl = el(root, 'ev-agenda-empty')
  if (!hero || !groupsEl || !emptyEl) return

  const tz = resolveTz(state.prefs.tz)
  const featured = getNextFeaturedEvent(list, state.nowMs)

  if (!list.length || !featured) {
    hero.hidden = true
    groupsEl.innerHTML = ''
    emptyEl.hidden = false
    return
  }

  emptyEl.hidden = true
  hero.hidden = false
  hero.dataset.selectEvent = featured.id

  const fStart = new Date(featured.start)
  const fCd = formatCountdown(featured, state.nowMs)
  const fRsvp = activeRsvp(state, featured.id)
  const fGoing = fRsvp.status === 'going'
  const fWait = fRsvp.status === 'waitlist'
  const fFull = isEventFull(featured)

  hero.innerHTML = `
    <div class='${agendaCss.heroMedia}'>
      <img src='${escapeHtml(featured.image)}' alt='${escapeHtml(featured.title)}' loading='eager' referrerpolicy='no-referrer' />
    </div>
    <div class='${agendaCss.heroCopy}'>
      <div class='${css.eyebrow}'>
        <span class='${css.fmtDot}' data-format='${featured.format}'></span>
        <span>${FORMAT_META[featured.format].label}</span>
        <span aria-hidden='true'>·</span>
        <span>${escapeHtml(featured.topic)}</span>
        <span aria-hidden='true'>·</span>
        <span class='${agendaCss.heroCountdown}' data-live='${fCd.state === 'live' ? 'true' : 'false'}'>${escapeHtml(fCd.label)}</span>
      </div>
      <h1 class='${agendaCss.heroTitle}'>${escapeHtml(featured.title)}</h1>
      <p class='${agendaCss.heroExcerpt}'>${escapeHtml(extractSummary(featured.desc, 155))}</p>
      <div class='${agendaCss.heroMeta}'>
        <span>${escapeHtml(formatShortDate(fStart, tz))} · ${escapeHtml(formatTimeOnly(fStart, tz, state.prefs.hourFmt))} ${escapeHtml(tzShortLabel(tz, fStart))}</span>
        ${featured.city ? `<span aria-hidden='true'>·</span><span>${escapeHtml(featured.venue ?? '')}, ${escapeHtml(featured.city)}</span>` : ''}
        <span aria-hidden='true'>·</span>
        <span>${escapeHtml(featured.price)}</span>
      </div>
      <div class='${agendaCss.heroActions}'>
        <button type='button' class='${css.primaryBtn}' data-active='${fGoing || fWait ? 'true' : 'false'}' data-quick-rsvp='${escapeHtml(featured.id)}'>
          ${ic(fGoing ? 'check' : fWait ? 'clock' : 'plus', 14)}
          <span>${fGoing ? 'Going' : fWait ? 'Waitlisted' : fFull ? 'Join waitlist' : 'RSVP going'}</span>
        </button>
        <a href='/events/${encodeURIComponent(featured.id)}' class='${css.ghostBtn}'>View details</a>
      </div>
    </div>
  `

  const grouped: { key: string; items: TempoEvent[] }[] = []
  for (const ev of list) {
    const key = getParts(new Date(ev.start), tz).key
    const last = grouped[grouped.length - 1]
    if (last && last.key === key) {
      last.items.push(ev)
    } else {
      grouped.push({ key, items: [ev] })
    }
  }

  groupsEl.innerHTML = grouped
    .map((group) => {
      const rows = group.items
        .map((ev) => {
          const dt = new Date(ev.start)
          const full = isEventFull(ev)
          const past = isEventPast(ev, state.nowMs)
          const left = seatsRemaining(ev)
          const host = state.members[ev.hostId]
          const rec = activeRsvp(state, ev.id)
          const statusNote =
            rec.status === 'going'
              ? 'Going'
              : rec.status === 'maybe'
                ? 'Maybe'
                : rec.status === 'waitlist'
                  ? 'Waitlist'
                  : full
                    ? 'Full'
                    : left !== null
                      ? `${left} left`
                      : 'Open'
          const localVenueDiff =
            ev.venueTz && ev.venueTz !== tz
              ? ` (${formatTimeOnly(dt, ev.venueTz, state.prefs.hourFmt)} ${tzShortLabel(ev.venueTz, dt)} local)`
              : ''
          return `
            <a href='/events/${encodeURIComponent(ev.id)}' class='${agendaCss.row}' data-selected='${ev.id === state.activeEventId ? 'true' : 'false'}' data-past='${past ? 'true' : 'false'}' data-select-event='${escapeHtml(ev.id)}'>
              <div class='${agendaCss.rowTime}'>
                <time datetime='${escapeHtml(ev.start)}'>${escapeHtml(formatTimeOnly(dt, tz, state.prefs.hourFmt))}</time>
                <small>${escapeHtml(formatDuration(ev.durationMin))}</small>
              </div>
              <div class='${agendaCss.rowMain}'>
                <div class='${css.rowEyebrow}'>
                  <span class='${css.fmtDot}' data-format='${ev.format}'></span>
                  <span>${FORMAT_META[ev.format].label}</span>
                  <span aria-hidden='true'>·</span>
                  <span>${escapeHtml(ev.topic)}</span>
                  ${full ? `<span aria-hidden='true'>·</span><span class='${agendaCss.warnText}'>Waitlist</span>` : ''}
                  ${state.savedIds.has(ev.id) ? `<span aria-hidden='true'>·</span><span>Saved</span>` : ''}
                </div>
                <h3 class='${agendaCss.rowTitle}'>${escapeHtml(ev.title)}</h3>
                <p class='${agendaCss.rowMeta}'>${escapeHtml(
                  [
                    ev.city
                      ? `${ev.venue ?? ''} · ${ev.city}`
                      : (ev.platform ?? 'Online'),
                    host?.name ?? '',
                    !isEventFree(ev) ? ev.price : ''
                  ]
                    .filter(Boolean)
                    .join(' · ')
                )}${escapeHtml(localVenueDiff)}</p>
              </div>
              <div class='${agendaCss.rowSide}'>
                <span class='${agendaCss.rowCap}'>${ev.goingCount + (rec.status === 'going' ? 1 + rec.plusOne : 0)}${ev.capacity > 0 ? `/${ev.capacity}` : ''}</span>
                <small class='${full ? agendaCss.warnText : ''}'>${escapeHtml(statusNote)}</small>
              </div>
            </a>
          `
        })
        .join('')
      return `
        <section class='${agendaCss.dayGroup}'>
          <h2 class='${agendaCss.dayHeading}'>${escapeHtml(formatDayHeading(group.key, state.todayKey))}</h2>
          <div class='${agendaCss.dayList}'>${rows}</div>
        </section>
      `
    })
    .join('')
}

function renderMonth(root: HTMLElement, state: EventsState): void {
  const wdEl = el(root, 'ev-month-weekdays')
  const gridEl = el(root, 'ev-month-grid')
  const statEl = el(root, 'ev-month-stat')
  const stripEl = el(root, 'ev-day-strip')
  if (!wdEl || !gridEl) return

  const tz = resolveTz(state.prefs.tz)
  const list = visibleEvents(state)
  const days =
    state.prefs.weekStart === 1
      ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
      : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  wdEl.innerHTML = days
    .map((d) => `<div class='${calendarCss.monthWd}'>${d}</div>`)
    .join('')

  const byDay = new Map<string, TempoEvent[]>()
  for (const ev of list) {
    const key = getParts(new Date(ev.start), tz).key
    const arr = byDay.get(key)
    if (arr) arr.push(ev)
    else byDay.set(key, [ev])
  }

  const cells = getMonthGridCells(
    state.cursorYear,
    state.cursorMonth,
    state.prefs.weekStart,
    state.todayKey
  )
  const monthPrefix = `${state.cursorYear}-${String(state.cursorMonth).padStart(2, '0')}-`
  const monthCount = list.filter((ev) =>
    getParts(new Date(ev.start), tz).key.startsWith(monthPrefix)
  ).length
  if (statEl) {
    statEl.textContent = `${monthCount} events in ${formatMonthTitle(state.cursorYear, state.cursorMonth)}`
  }

  gridEl.innerHTML = cells
    .map((cell) => {
      const items = byDay.get(cell.key) ?? []
      const shown = items.slice(0, 3)
      const overflow = items.length - shown.length
      return `
        <div class='${calendarCss.dayCell}' data-outside='${cell.inMonth ? 'false' : 'true'}' data-today='${cell.isToday ? 'true' : 'false'}' data-selected='${cell.key === state.selectedDayKey ? 'true' : 'false'}' data-select-day='${cell.key}'>
          <div class='${calendarCss.dayCellHead}'>
            <span class='${calendarCss.dayNum}'>${cell.day}</span>
            <button type='button' class='${calendarCss.dayAdd}' data-host-date='${cell.key}' aria-label='Host event on ${cell.key}'>${ic('plus', 12)}</button>
          </div>
          ${shown
            .map((ev) => {
              const dt = new Date(ev.start)
              const tip = `${formatTimeOnly(dt, tz, state.prefs.hourFmt)} · ${ev.title}`
              return `
            <a href='/events/${encodeURIComponent(ev.id)}' class='${calendarCss.calEv}' data-active='${ev.id === state.activeEventId ? 'true' : 'false'}' data-select-event='${escapeHtml(ev.id)}' title='${escapeHtml(tip)}'>
              <span class='${css.fmtDot}' data-format='${ev.format}'></span>
              <span>${escapeHtml(ev.title)}</span>
            </a>
          `
            })
            .join('')}
          ${overflow > 0 ? `<button type='button' class='${calendarCss.calMore}' data-select-day='${cell.key}'>+${overflow} more</button>` : ''}
        </div>
      `
    })
    .join('')

  if (stripEl) {
    const selectedItems = byDay.get(state.selectedDayKey) ?? []
    if (selectedItems.length > 0) {
      stripEl.hidden = false
      stripEl.innerHTML = `
        <h3>${escapeHtml(formatDayHeading(state.selectedDayKey, state.todayKey))}</h3>
        <div class='${agendaCss.dayList}'>
          ${selectedItems
            .map(
              (ev) => `
            <a href='/events/${encodeURIComponent(ev.id)}' class='${agendaCss.row}' data-selected='${ev.id === state.activeEventId ? 'true' : 'false'}' data-select-event='${escapeHtml(ev.id)}'>
              <div class='${agendaCss.rowTime}'>
                <time>${escapeHtml(formatTimeOnly(new Date(ev.start), tz, state.prefs.hourFmt))}</time>
                <small>${escapeHtml(formatDuration(ev.durationMin))}</small>
              </div>
              <div class='${agendaCss.rowMain}'>
                <div class='${css.rowEyebrow}'>
                  <span class='${css.fmtDot}' data-format='${ev.format}'></span>
                  <span>${FORMAT_META[ev.format].label}</span>
                  <span aria-hidden='true'>·</span>
                  <span>${escapeHtml(ev.topic)}</span>
                </div>
                <h3 class='${agendaCss.rowTitle}'>${escapeHtml(ev.title)}</h3>
              </div>
              <div class='${agendaCss.rowSide}'>
                <span class='${agendaCss.rowCap}'>${ev.goingCount}${ev.capacity > 0 ? `/${ev.capacity}` : ''}</span>
              </div>
            </a>
          `
            )
            .join('')}
        </div>
      `
    } else {
      stripEl.hidden = true
      stripEl.innerHTML = ''
    }
  }
}

function renderWeek(root: HTMLElement, state: EventsState): void {
  const headEl = el(root, 'ev-week-head')
  const hoursEl = el(root, 'ev-week-hours')
  const colsEl = el(root, 'ev-week-cols')
  const nowEl = el(root, 'ev-week-now')
  const scrollEl = el(root, 'ev-week-scroll')
  if (!headEl || !hoursEl || !colsEl) return

  const tz = resolveTz(state.prefs.tz)
  const list = visibleEvents(state)
  const startKey = getWeekStartKey(
    state.weekAnchorKey,
    state.prefs.weekStart
  )
  const weekKeys = Array.from({ length: 7 }, (_, i) =>
    addDaysKey(startKey, i)
  )
  const wdFmt = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    timeZone: 'UTC'
  })

  headEl.innerHTML =
    `<div class='${calendarCss.weekDh}'><span>${escapeHtml(tzShortLabel(tz))}</span></div>` +
    weekKeys
      .map((k) => {
        const [y = 2026, m = 12, d = 1] = k.split('-').map(Number)
        const lbl = wdFmt.format(new Date(Date.UTC(y, m - 1, d, 12)))
        return `<div class='${calendarCss.weekDh}' data-today='${k === state.todayKey ? 'true' : 'false'}'><span>${lbl}</span><b>${d}</b></div>`
      })
      .join('')

  hoursEl.innerHTML = Array.from({ length: 24 }, (_, h) => {
    const label =
      state.prefs.hourFmt === '12'
        ? h === 0
          ? '12 AM'
          : h < 12
            ? `${h} AM`
            : h === 12
              ? '12 PM'
              : `${h - 12} PM`
        : `${String(h).padStart(2, '0')}:00`
    return `<div class='${calendarCss.weekHourLbl}'>${label}</div>`
  }).join('')

  colsEl.innerHTML = weekKeys
    .map((key) => {
      const dayItems = list
        .filter((ev) => getParts(new Date(ev.start), tz).key === key)
        .map((ev) => {
          const p = getParts(new Date(ev.start), tz)
          const startMin = p.hour * 60 + p.minute
          return {
            ev,
            startMin,
            endMin: startMin + Math.max(30, ev.durationMin)
          }
        })
      const placed = layoutOverlaps(dayItems)
      const blocks = placed
        .map((item) => {
          const top = (item.startMin / 60) * HOUR_PX
          const height = Math.max(
            26,
            ((item.endMin - item.startMin) / 60) * HOUR_PX
          )
          const widthPct = 100 / item.cols
          const leftPct = widthPct * item.col
          return `
            <a href='/events/${encodeURIComponent(item.ev.id)}' class='${calendarCss.wkBlock}' data-format='${item.ev.format}' data-active='${item.ev.id === state.activeEventId ? 'true' : 'false'}' data-select-event='${escapeHtml(item.ev.id)}' style='top:${top}px;height:${height}px;left:calc(${leftPct}% + 2px);width:calc(${widthPct}% - 4px)'>
              <strong>${escapeHtml(item.ev.title)}</strong>
              <small>${escapeHtml(formatTimeOnly(new Date(item.ev.start), tz, state.prefs.hourFmt))}</small>
            </a>
          `
        })
        .join('')
      return `<div class='${calendarCss.weekCol}' data-week-col='${key}'>${blocks}</div>`
    })
    .join('')

  if (nowEl) {
    const nowParts = getParts(new Date(state.nowMs), tz)
    if (weekKeys.includes(nowParts.key)) {
      nowEl.hidden = false
      nowEl.style.top = `${((nowParts.hour * 60 + nowParts.minute) / 60) * HOUR_PX}px`
    } else {
      nowEl.hidden = true
    }
  }

  if (scrollEl && !state.weekScrolled) {
    scrollEl.scrollTop = 8 * HOUR_PX
    state.weekScrolled = true
  }
}

function renderMap(root: HTMLElement, state: EventsState): void {
  const pinsEl = el(root, 'ev-map-pins')
  const countEl = el(root, 'ev-map-count')
  const stripEl = el(root, 'ev-venue-strip')
  if (!pinsEl || !stripEl) return

  const tz = resolveTz(state.prefs.tz)
  const list = visibleEvents(state).filter(
    (e) => e.city && e.lat != null && e.lng != null
  )
  const cityCounts = new Map<string, number>()
  for (const ev of list) {
    if (ev.city)
      cityCounts.set(ev.city, (cityCounts.get(ev.city) ?? 0) + 1)
  }

  if (countEl) {
    countEl.textContent = `${list.length} in-person / hybrid gatherings across ${cityCounts.size || CITY_NAMES.length} cities · offline vector map`
  }

  const labelOffsets: Record<
    string,
    { x: number; y: number; anchor: string }
  > = {
    'London': { x: -10, y: 4, anchor: 'end' },
    'Berlin': { x: 10, y: -6, anchor: 'start' },
    'Lisbon': { x: -8, y: 18, anchor: 'end' },
    'Tbilisi': { x: 0, y: -13, anchor: 'middle' },
    'New York': { x: 0, y: -13, anchor: 'middle' },
    'Tokyo': { x: 0, y: -13, anchor: 'middle' }
  }

  pinsEl.innerHTML = Object.entries(state.cities)
    .map(([city, info]) => {
      const pt = projectGeoPoint(info.lat, info.lng, 960, 480)
      const count = cityCounts.get(city) ?? 0
      const dimmed = state.city !== 'all' && state.city !== city
      const selected = state.city === city
      const off = labelOffsets[city] ?? {
        x: 0,
        y: -13,
        anchor: 'middle'
      }
      return `
        <g class='${mapCss.pin}' data-dimmed='${dimmed ? 'true' : 'false'}' data-selected='${selected ? 'true' : 'false'}' data-map-city='${escapeHtml(city)}' transform='translate(${pt.x}, ${pt.y})'>
          <circle class='${mapCss.pinHalo}' r='${count > 0 ? 14 : 9}' />
          <circle class='${mapCss.pinDot}' r='${count > 0 ? 6 : 4}' />
          <text class='${mapCss.pinLabel}' x='${off.x}' y='${off.y}' text-anchor='${off.anchor}'>${escapeHtml(city)}${count > 0 ? ` (${count})` : ''}</text>
        </g>
      `
    })
    .join('')

  root
    .querySelectorAll<HTMLButtonElement>('#ev-map-cities [data-city]')
    .forEach((btn) => {
      const active = btn.dataset.city === state.city
      btn.dataset.active = active ? 'true' : 'false'
    })

  if (list.length === 0) {
    stripEl.innerHTML = `<div class='${overlaysCss.fieldHint}'>No physical or hybrid venues match the current filters.</div>`
    return
  }

  stripEl.innerHTML = list
    .map((ev) => {
      const dt = new Date(ev.start)
      return `
        <a href='/events/${encodeURIComponent(ev.id)}' class='${detailCss.venueCard}' data-selected='${ev.id === state.activeEventId ? 'true' : 'false'}' data-select-event='${escapeHtml(ev.id)}'>
          <div class='${css.rowEyebrow}'>
            <span class='${css.fmtDot}' data-format='${ev.format}'></span>
            <span>${escapeHtml(ev.city ?? '')}</span>
            <span aria-hidden='true'>·</span>
            <span>${escapeHtml(formatShortDate(dt, tz))}</span>
          </div>
          <strong>${escapeHtml(ev.title)}</strong>
          <small>${escapeHtml(ev.venue ?? '')} · ${escapeHtml(formatTimeOnly(dt, tz, state.prefs.hourFmt))}</small>
        </a>
      `
    })
    .join('')
}

function renderInspector(
  root: HTMLElement,
  state: EventsState
): void {
  const eventPanel = el(root, 'ev-panel-event')
  const goingPanel = el(root, 'ev-panel-going')
  if (!eventPanel || !goingPanel) return

  root
    .querySelectorAll<HTMLButtonElement>('[data-aside-tab]')
    .forEach((tab) => {
      const active = tab.dataset.asideTab === state.asideTab
      tab.dataset.active = active ? 'true' : 'false'
      tab.setAttribute('aria-selected', active ? 'true' : 'false')
    })
  eventPanel.hidden = state.asideTab !== 'event'
  goingPanel.hidden = state.asideTab !== 'going'

  const tz = resolveTz(state.prefs.tz)
  const ev = findEvent(state, state.activeEventId) ?? state.events[0]

  if (ev) {
    const start = new Date(ev.start)
    const host = state.members[ev.hostId]
    const cd = formatCountdown(ev, state.nowMs)
    const rec = activeRsvp(state, ev.id)
    const full = isEventFull(ev)
    const saved = state.savedIds.has(ev.id)
    const totalGoing =
      ev.goingCount + (rec.status === 'going' ? 1 + rec.plusOne : 0)
    const left =
      ev.capacity > 0 ? Math.max(0, ev.capacity - totalGoing) : null
    const pct =
      ev.capacity > 0
        ? Math.min(100, Math.round((totalGoing / ev.capacity) * 100))
        : 0
    const showVenueTz = Boolean(ev.venueTz && ev.venueTz !== tz)

    const qaSorted = ev.qa
      .slice()
      .sort((a, b) =>
        state.qaSort === 'top'
          ? b.votes - a.votes
          : (b.createdAt ?? '').localeCompare(a.createdAt ?? '')
      )

    eventPanel.innerHTML = `
      <div class='${asideCss.detCover}'>
        <img src='${escapeHtml(ev.image)}' alt='${escapeHtml(ev.title)}' referrerpolicy='no-referrer' />
        <button type='button' class='${asideCss.coverZoom}' data-lightbox-src='${escapeHtml(ev.image)}' data-lightbox-cap='${escapeHtml(ev.title)}' aria-label='Expand cover image'>${ic('corners-out', 14)}</button>
      </div>
      <div class='${asideCss.detBody}'>
        <div class='${css.detEyebrow}'>
          <span class='${css.fmtDot}' data-format='${ev.format}'></span>
          <span>${FORMAT_META[ev.format].label}</span>
          <span aria-hidden='true'>·</span>
          <span>${escapeHtml(ev.topic)}</span>
          <span aria-hidden='true'>·</span>
          <span class='${cd.state === 'live' ? agendaCss.warnText : ''}'>${escapeHtml(cd.label)}</span>
        </div>
        <h2 class='${asideCss.detTitle}'>${escapeHtml(ev.title)}</h2>
        <p class='${asideCss.detDesc}'>${escapeHtml(ev.desc)}</p>

        <div class='${detailCss.rsvpBox}'>
          <div class='${detailCss.rsvpBtns}'>
            <button type='button' class='${css.primaryBtn}' data-active='${rec.status === 'going' || rec.status === 'waitlist' ? 'true' : 'false'}' data-set-rsvp='${rec.status === 'going' || rec.status === 'waitlist' ? 'none' : full ? 'waitlist' : 'going'}'>
              ${ic(rec.status === 'going' ? 'check' : rec.status === 'waitlist' ? 'clock' : 'calendar-plus', 14)}
              <span>${rec.status === 'going' ? 'Going' : rec.status === 'waitlist' ? 'Waitlisted' : full ? 'Waitlist' : 'Going'}</span>
            </button>
            <button type='button' class='${css.ghostBtn}' data-active='${rec.status === 'maybe' ? 'true' : 'false'}' data-set-rsvp='${rec.status === 'maybe' ? 'none' : 'maybe'}'>Maybe</button>
            <button type='button' class='${css.ghostBtn}' data-active='${saved ? 'true' : 'false'}' id='ev-det-save-btn' aria-label='${saved ? 'Remove bookmark' : 'Save event'}'>${ic('bookmark-simple', 14)}</button>
          </div>
          ${
            rec.status !== 'none'
              ? `<div class='${css.rsvpExtra}'>
                <div class='${css.rsvpInline}'>
                  <label class='${overlaysCss.checkItem}'><input type='checkbox' id='ev-rsvp-showcard' ${rec.showCard ? 'checked' : ''} /><span>Show my card</span></label>
                  <label class='${overlaysCss.checkItem}'><input type='checkbox' id='ev-rsvp-plusone' ${rec.plusOne > 0 ? 'checked' : ''} /><span>+1 guest</span></label>
                </div>
                <textarea class='${css.noteInput}' id='ev-rsvp-note' rows='2' placeholder='Personal note or prep reminder…'>${escapeHtml(rec.note)}</textarea>
              </div>`
              : ''
          }
        </div>

        <div class='${css.actionRow}'>
          ${ev.format !== 'physical' ? `<button type='button' class='${css.ghostBtn}' data-size='sm' id='ev-open-room-btn'>${ic('video-camera', 13)}<span>Greenroom</span></button>` : ''}
          ${ev.format !== 'virtual' ? `<button type='button' class='${css.ghostBtn}' data-size='sm' id='ev-open-pass-btn'>${ic('qr-code', 13)}<span>Check-in pass</span></button>` : ''}
          <button type='button' class='${css.ghostBtn}' data-size='sm' id='ev-det-ics-btn'>${ic('download-simple', 13)}<span>.ics</span></button>
          <button type='button' class='${css.ghostBtn}' data-size='sm' id='ev-det-copy-link'>${ic('copy', 13)}<span>Copy link</span></button>
          ${
            ev.custom
              ? `<button type='button' class='${css.ghostBtn}' data-size='sm' id='ev-det-edit-btn'>${ic('pencil-simple', 13)}<span>Edit</span></button>
               <button type='button' class='${css.ghostBtn}' data-size='sm' data-tone='danger' id='ev-det-delete-btn'>${ic('trash', 13)}<span>${state.pendingDeleteId === ev.id ? 'Confirm?' : 'Delete'}</span></button>`
              : ''
          }
        </div>

        <div class='${detailCss.detMetaBlock}'>
          <div class='${asideCss.detMetaRow}'>
            ${ic('clock', 14)}
            <div>
              <span>${escapeHtml(formatShortDate(start, tz))} · ${escapeHtml(formatTimeOnly(start, tz, state.prefs.hourFmt))} ${escapeHtml(tzShortLabel(tz, start))} (${escapeHtml(formatDuration(ev.durationMin))})</span>
              ${showVenueTz ? `<small>${escapeHtml(formatTimeOnly(start, ev.venueTz!, state.prefs.hourFmt))} ${escapeHtml(tzShortLabel(ev.venueTz!, start))} venue local time</small>` : ''}
            </div>
          </div>
          ${
            ev.venue
              ? `<div class='${asideCss.detMetaRow}'>
                ${ic('map-pin', 14)}
                <div>
                  <span>${escapeHtml(ev.venue)}, ${escapeHtml(ev.city ?? '')}</span>
                  ${ev.address ? `<small>${escapeHtml(ev.address)}</small>` : ''}
                  ${ev.transit ? `<small>${escapeHtml(ev.transit)}</small>` : ''}
                </div>
              </div>`
              : ''
          }
          ${
            ev.platform
              ? `<div class='${asideCss.detMetaRow}'>
                ${ic('globe', 14)}
                <div>
                  <span>${escapeHtml(ev.platform)}</span>
                  ${ev.streamUrl ? `<small>${escapeHtml(ev.streamUrl)}</small>` : ''}
                </div>
              </div>`
              : ''
          }
          <div class='${asideCss.detMetaRow}'>
            ${ic('ticket', 14)}
            <span>${escapeHtml(ev.price)}</span>
          </div>
        </div>

        <div class='${css.capWrap}'>
          <div class='${css.capLine}'>
            <span>${totalGoing}${ev.capacity > 0 ? ` / ${ev.capacity}` : ''} attending</span>
            <span>${ev.capacity > 0 ? (full ? 'Waitlist open' : `${left} seats left`) : 'Unlimited'}</span>
          </div>
          ${ev.capacity > 0 ? `<div class='${css.capBar}'><i data-full='${full ? 'true' : 'false'}' style='width:${pct}%'></i></div>` : ''}
        </div>

        ${
          ev.runOfShow.length > 0
            ? `<section class='${css.detSec}'>
              <div class='${css.detSecHead}'><span>Run of show</span></div>
              <div class='${css.rosList}'>
                ${ev.runOfShow
                  .map((slot) => {
                    const slotDt = new Date(
                      start.getTime() + slot.offsetMin * 60000
                    )
                    return `<div class='${css.rosRow}'><time>${escapeHtml(formatTimeOnly(slotDt, tz, state.prefs.hourFmt))}</time><span>${escapeHtml(slot.label)}</span></div>`
                  })
                  .join('')}
              </div>
            </section>`
            : ''
        }

        ${
          ev.access.length > 0
            ? `<section class='${css.detSec}'>
              <div class='${css.detSecHead}'><span>Accessibility</span></div>
              <div class='${css.accessList}'>
                ${ev.access
                  .map((a) => {
                    const meta = ACCESS_META[a]
                    return `<span>${ic(meta?.icon ?? 'info', 13)} ${escapeHtml(meta?.label ?? a)}</span>`
                  })
                  .join('')}
              </div>
            </section>`
            : ''
        }

        <section class='${css.detSec}'>
          <div class='${css.detSecHead}'>
            <span>Host &amp; guests</span>
            <small>${ev.privateCount} private</small>
          </div>
          <div class='${css.guestList}'>
            ${(host ? [host] : [])
              .concat(
                ev.listedGuests
                  .filter((id) => id !== ev.hostId)
                  .map((id) => state.members[id])
                  .filter((m): m is Member => Boolean(m))
              )
              .map(
                (m) => `
              <button type='button' class='${css.guestBtn}' data-member-id='${escapeHtml(m.id)}'>
                <img src='${escapeHtml(m.avatar)}' alt='' data-illus='${m.illus ? 'true' : 'false'}' referrerpolicy='no-referrer' />
                <span>${escapeHtml(m.name.split(' ')[0] ?? m.name)}${m.id === ev.hostId ? ' · Host' : ''}</span>
              </button>
            `
              )
              .join('')}
          </div>
        </section>

        <section class='${css.detSec}'>
          <div class='${css.detSecHead}'>
            <span>Q&amp;A (${ev.qa.length})</span>
            <button type='button' class='${css.ribbonClear}' id='ev-qa-sort-btn'>Sort: ${state.qaSort === 'top' ? 'Top' : 'Newest'}</button>
          </div>
          ${
            qaSorted.length > 0
              ? `<div class='${css.qaList}'>
                ${qaSorted
                  .map((q) => {
                    const key = `${ev.id}:${q.id}`
                    const voted = state.votedQa.has(key)
                    return `
                    <div class='${css.qaItem}'>
                      <button type='button' class='${css.qaVote}' data-voted='${voted ? 'true' : 'false'}' data-vote-qa='${escapeHtml(q.id)}' aria-label='Upvote question'>
                        ${ic('arrow-up', 11)}
                        <span>${q.votes}</span>
                      </button>
                      <div class='${css.qaBody}'>
                        <p>${escapeHtml(q.text)}</p>
                        <small>${escapeHtml(q.anon ? 'Anonymous attendee' : q.by)}</small>
                      </div>
                    </div>
                  `
                  })
                  .join('')}
              </div>`
              : `<p class='${overlaysCss.fieldHint}'>No questions yet. Ask something before it starts.</p>`
          }
          <form class='${css.qaForm}' id='ev-qa-form'>
            <textarea id='ev-qa-input' rows='2' maxlength='280' placeholder='Ask the host a question…'></textarea>
            <div class='${css.qaFormFoot}'>
              <label class='${overlaysCss.checkItem}'><input type='checkbox' id='ev-qa-anon' ${state.prefs.anonQa ? 'checked' : ''} /><span>Post anonymously</span></label>
              <button type='submit' class='${css.ghostBtn}' data-size='sm'>Ask</button>
            </div>
          </form>
        </section>
      </div>
    `
  }

  // GOING TAB
  const conflicts = detectConflicts(
    state.events,
    state.rsvps,
    state.nowMs
  )
  const rsvpedUpcoming = state.events.filter(
    (e) =>
      !isEventPast(e, state.nowMs) &&
      (state.rsvps[e.id]?.status === 'going' ||
        state.rsvps[e.id]?.status === 'maybe' ||
        state.rsvps[e.id]?.status === 'waitlist')
  )
  const savedList = state.events.filter((e) =>
    state.savedIds.has(e.id)
  )
  const pastList = state.events.filter((e) =>
    isEventPast(e, state.nowMs)
  )

  const goingSection = (
    title: string,
    items: TempoEvent[],
    emptyMsg: string
  ) => `
    <section class='${css.goingGroup}'>
      <div class='${css.detSecHead}'><span>${title} (${items.length})</span></div>
      ${
        items.length > 0
          ? items
              .map((item) => {
                const dt = new Date(item.start)
                const status = state.rsvps[item.id]?.status
                return `
              <button type='button' class='${asideCss.goingItem}' data-select-event='${escapeHtml(item.id)}'>
                <strong>${escapeHtml(item.title)}</strong>
                <small>${escapeHtml(formatShortDate(dt, tz))} · ${escapeHtml(formatTimeOnly(dt, tz, state.prefs.hourFmt))}${status && status !== 'none' ? ` · ${status}` : ''}</small>
              </button>
            `
              })
              .join('')
          : `<p class='${overlaysCss.fieldHint}'>${emptyMsg}</p>`
      }
    </section>
  `

  goingPanel.innerHTML = `
    <div class='${css.goingWrap}'>
      ${
        conflicts.length > 0
          ? `<div class='${css.conflictBanner}'>
            <div class='${css.conflictHead}'>${ic('warning-circle', 15)}<span>${conflicts.length} schedule overlap${conflicts.length > 1 ? 's' : ''}</span></div>
            ${conflicts
              .map(
                (c) => `
              <div>
                <span>${escapeHtml(c.a.title)} overlaps ${escapeHtml(c.b.title)} by ${c.overlapMin} min.</span>
                <button type='button' class='${css.conflictJump}' data-select-event='${escapeHtml(c.b.id)}'>Review ${escapeHtml(c.b.title)} →</button>
              </div>
            `
              )
              .join('')}
          </div>`
          : ''
      }
      ${goingSection('Upcoming RSVPs', rsvpedUpcoming, 'No RSVPs yet. Pick an event to add it to your schedule.')}
      ${goingSection('Saved', savedList, 'Bookmark events to keep an eye on them here.')}
      ${goingSection('Past', pastList, 'Past gatherings appear here for reference.')}
      <button type='button' class='${sidebarCss.footBtn}' id='ev-going-export-btn'>${ic('download-simple', 14)}<span>Export all RSVPs (.ics)</span></button>
    </div>
  `
}

function renderAll(
  root: HTMLElement,
  state: EventsState,
  shouldSyncUrl: boolean = true
): void {
  root
    .querySelectorAll<HTMLButtonElement>('[data-view]')
    .forEach((tab) => {
      const active = tab.dataset.view === state.view
      tab.dataset.active = active ? 'true' : 'false'
      tab.setAttribute('aria-selected', active ? 'true' : 'false')
    })

  for (const v of ['agenda', 'month', 'week', 'map'] as const) {
    const sec = el(root, `ev-view-${v}`)
    if (sec) sec.hidden = state.view !== v
  }

  renderPeriodLabel(root, state)
  renderSidebarState(root, state)

  if (state.view === 'agenda') renderAgenda(root, state)
  if (state.view === 'month') renderMonth(root, state)
  if (state.view === 'week') renderWeek(root, state)
  if (state.view === 'map') renderMap(root, state)

  renderInspector(root, state)
  void shouldSyncUrl
}

function openHostModal(
  root: HTMLElement,
  state: EventsState,
  prefillDate?: string,
  prefillTime?: string,
  editEvent?: TempoEvent
): void {
  const modal = el(root, 'ev-event-modal')
  const titleEl = el(root, 'ev-modal-title')
  const submitBtn = el(root, 'ev-ne-submit-btn')
  if (!modal) return

  state.editingId = editEvent?.id ?? ''
  if (titleEl)
    titleEl.textContent = editEvent ? 'Edit event' : 'Host an event'
  if (submitBtn)
    submitBtn.textContent = editEvent
      ? 'Save changes'
      : 'Publish event'

  const tz = resolveTz(state.prefs.tz)
  const startDt = editEvent ? new Date(editEvent.start) : null
  const parts = startDt ? getParts(startDt, tz) : null

  const idInput = el<HTMLInputElement>(root, 'ev-ne-id')
  if (idInput) idInput.value = editEvent?.id ?? ''
  const nameInput = el<HTMLInputElement>(root, 'ev-ne-title')
  if (nameInput) nameInput.value = editEvent?.title ?? ''
  const dateInput = el<HTMLInputElement>(root, 'ev-ne-date')
  if (dateInput)
    dateInput.value = parts?.key ?? prefillDate ?? '2026-12-26'
  const timeInput = el<HTMLInputElement>(root, 'ev-ne-time')
  if (timeInput) {
    timeInput.value = parts
      ? `${String(parts.hour).padStart(2, '0')}:${String(parts.minute).padStart(2, '0')}`
      : (prefillTime ?? '18:00')
  }
  const durSel = el<HTMLSelectElement>(root, 'ev-ne-duration')
  if (durSel) durSel.value = String(editEvent?.durationMin ?? 90)
  const platSel = el<HTMLSelectElement>(root, 'ev-ne-platform')
  if (platSel)
    platSel.value = editEvent?.platform ?? 'Tempo Live Room'
  const streamInput = el<HTMLInputElement>(root, 'ev-ne-stream')
  if (streamInput) streamInput.value = editEvent?.streamUrl ?? ''
  const citySel = el<HTMLSelectElement>(root, 'ev-ne-city')
  if (citySel) citySel.value = editEvent?.city ?? 'Tbilisi'
  const venueInput = el<HTMLInputElement>(root, 'ev-ne-venue')
  if (venueInput) venueInput.value = editEvent?.venue ?? ''
  const topicSel = el<HTMLSelectElement>(root, 'ev-ne-topic')
  if (topicSel) topicSel.value = editEvent?.topic ?? 'design'
  const capInput = el<HTMLInputElement>(root, 'ev-ne-capacity')
  if (capInput) capInput.value = String(editEvent?.capacity ?? 40)
  const priceInput = el<HTMLInputElement>(root, 'ev-ne-price')
  if (priceInput) priceInput.value = editEvent?.price ?? 'Free'
  const descInput = el<HTMLTextAreaElement>(root, 'ev-ne-desc')
  if (descInput) descInput.value = editEvent?.desc ?? ''

  const tzNote = el(root, 'ev-ne-tz-note')
  if (tzNote) {
    tzNote.textContent = `Times interpreted in ${tzShortLabel(tz)} (${tz}).`
  }

  state.neFormat = editEvent?.format ?? 'virtual'
  syncNeFormat(root, state)

  const accSet = new Set(editEvent?.access ?? ['captions'])
  root
    .querySelectorAll<HTMLInputElement>('input[name="ev-ne-access"]')
    .forEach((chk) => {
      chk.checked = accSet.has(chk.value)
    })

  modal.hidden = false
  nameInput?.focus()
}

function syncNeFormat(root: HTMLElement, state: EventsState): void {
  root
    .querySelectorAll<HTMLButtonElement>('[data-ne-format]')
    .forEach((btn) => {
      const active = btn.dataset.neFormat === state.neFormat
      btn.dataset.active = active ? 'true' : 'false'
    })
  const vf = el(root, 'ev-ne-virtual-fields')
  const pf = el(root, 'ev-ne-physical-fields')
  if (vf) vf.hidden = state.neFormat === 'physical'
  if (pf) pf.hidden = state.neFormat === 'virtual'
}

function openPassModal(
  root: HTMLElement,
  state: EventsState,
  ev: TempoEvent
): void {
  const modal = el(root, 'ev-pass-modal')
  const heading = el(root, 'ev-pass-heading')
  const meta = el(root, 'ev-pass-meta')
  const shell = el(root, 'ev-qr-shell')
  const codeEl = el(root, 'ev-pass-code')
  if (!modal || !shell || !codeEl) return

  state.passEventId = ev.id
  const code = passCodeFor(ev.id)
  if (heading) heading.textContent = ev.title
  if (meta) {
    const dt = new Date(ev.start)
    meta.textContent = `${ev.venue ?? 'Venue'} · ${formatShortDate(dt, resolveTz(state.prefs.tz))} · ${formatTimeOnly(dt, resolveTz(state.prefs.tz), state.prefs.hourFmt)}`
  }
  shell.innerHTML = buildQrSvg(code, `Check-in QR for ${ev.title}`)
  codeEl.textContent = code
  modal.hidden = false
}

function openRoomModal(
  root: HTMLElement,
  state: EventsState,
  ev: TempoEvent
): void {
  const modal = el(root, 'ev-room-modal')
  const heading = el(root, 'ev-room-heading')
  if (!modal) return
  state.roomEventId = ev.id
  state.roomMic = false
  state.roomCam = false
  state.roomAudioOnly = true
  state.roomCaptions = true
  if (heading) heading.textContent = `Join ${ev.platform ?? 'room'}`
  syncRoomControls(root, state)
  modal.hidden = false
}

function syncRoomControls(
  root: HTMLElement,
  state: EventsState
): void {
  const stage = el(root, 'ev-room-stage')
  const status = el(root, 'ev-room-status')
  const micBtn = el<HTMLButtonElement>(root, 'ev-room-mic-btn')
  const camBtn = el<HTMLButtonElement>(root, 'ev-room-cam-btn')
  const audBtn = el<HTMLButtonElement>(root, 'ev-room-audio-btn')
  const capBtn = el<HTMLButtonElement>(root, 'ev-room-cap-btn')

  if (stage)
    stage.dataset.camOn =
      state.roomCam && !state.roomAudioOnly ? 'true' : 'false'
  if (status) {
    status.textContent = state.roomAudioOnly
      ? 'Audio-only mode enabled — camera stays off.'
      : state.roomCam
        ? 'Camera preview active.'
        : 'Camera off before entering.'
  }
  if (micBtn) {
    micBtn.dataset.active = state.roomMic ? 'true' : 'false'
    micBtn.setAttribute(
      'aria-pressed',
      state.roomMic ? 'true' : 'false'
    )
    micBtn.innerHTML = `${ic(state.roomMic ? 'microphone' : 'microphone-slash', 15)}<span>${state.roomMic ? 'Mic on' : 'Mic off'}</span>`
  }
  if (camBtn) {
    const camActive = state.roomCam && !state.roomAudioOnly
    camBtn.dataset.active = camActive ? 'true' : 'false'
    camBtn.setAttribute(
      'aria-pressed',
      state.roomCam ? 'true' : 'false'
    )
    camBtn.innerHTML = `${ic(camActive ? 'video-camera' : 'video-camera-slash', 15)}<span>${camActive ? 'Cam on' : 'Cam off'}</span>`
  }
  if (audBtn) {
    audBtn.dataset.active = state.roomAudioOnly ? 'true' : 'false'
    audBtn.setAttribute(
      'aria-pressed',
      state.roomAudioOnly ? 'true' : 'false'
    )
  }
  if (capBtn) {
    capBtn.dataset.active = state.roomCaptions ? 'true' : 'false'
    capBtn.setAttribute(
      'aria-pressed',
      state.roomCaptions ? 'true' : 'false'
    )
    capBtn.innerHTML = `${ic('closed-captioning', 15)}<span>${state.roomCaptions ? 'Captions on' : 'Captions off'}</span>`
  }
}

function buildCommands(
  root: HTMLElement,
  state: EventsState
): CommandItem[] {
  const cmds: CommandItem[] = [
    ...state.events.map((ev) => ({
      label: ev.title,
      meta: `${FORMAT_META[ev.format].label}${ev.city ? ` · ${ev.city}` : ''}`,
      run: () => {
        state.activeEventId = ev.id
        state.asideTab = 'event'
        renderAll(root, state)
      }
    })),
    ...(['agenda', 'month', 'week', 'map'] as const).map((v) => ({
      label: `Switch to ${v[0]!.toUpperCase() + v.slice(1)} view`,
      meta: 'View',
      run: () => {
        state.view = v
        renderAll(root, state)
      }
    })),
    ...CITY_NAMES.map((city) => ({
      label: `Filter city: ${city}`,
      meta: 'City',
      run: () => {
        state.city = city
        state.view = 'map'
        renderAll(root, state)
      }
    })),
    ...TIMEZONES.map((tz) => ({
      label: `Timezone: ${tz.label}`,
      meta: 'Clock',
      run: () => {
        state.prefs.tz = tz.id
        savePersisted(state)
        renderAll(root, state)
      }
    })),
    {
      label: 'Host new event',
      meta: 'Action',
      run: () => openHostModal(root, state)
    },
    {
      label: 'Export schedule (.ics)',
      meta: 'Download',
      run: () => {
        downloadText(
          'tempo-events.ics',
          buildIcs(visibleEvents(state)),
          'text/calendar'
        )
        showToast(root, state, 'Downloaded tempo-events.ics')
      }
    }
  ]
  return cmds
}

function renderPalette(
  root: HTMLElement,
  state: EventsState
): CommandItem[] {
  const input = el<HTMLInputElement>(root, 'ev-pal-input')
  const listEl = el(root, 'ev-pal-list')
  if (!listEl) return []
  const q = (input?.value ?? '').trim().toLowerCase()
  const filtered = buildCommands(root, state)
    .filter(
      (c) => !q || `${c.label} ${c.meta}`.toLowerCase().includes(q)
    )
    .slice(0, 14)
  if (state.palIdx >= filtered.length) state.palIdx = 0
  listEl.innerHTML =
    filtered.length > 0
      ? filtered
          .map(
            (c, i) => `
          <button type='button' class='${overlaysCss.palItem}' data-active='${i === state.palIdx ? 'true' : 'false'}' data-pal-idx='${i}'>
            <span>${escapeHtml(c.label)}</span>
            <small>${escapeHtml(c.meta)}</small>
          </button>
        `
          )
          .join('')
      : `<div class='${overlaysCss.fieldHint}' style='padding:12px'>No matching events or commands.</div>`
  return filtered
}

interface EventsRuntime {
  root: HTMLElement
  payload: EventsInitialPayload
  state: EventsState
}

type EventsRoot = HTMLElement & { __eventsRt?: EventsRuntime }

function getEvents(): EventsRuntime | null {
  return (
    (document.getElementById('events-root') as EventsRoot | null)
      ?.__eventsRt ?? null
  )
}

function closeMemberPop(root: HTMLElement): void {
  const pop = el(root, 'ev-member-pop')
  if (pop) {
    pop.hidden = true
  }
}

function closeAllOverlays(root: HTMLElement): void {
  for (const id of [
    'ev-event-modal',
    'ev-pass-modal',
    'ev-room-modal',
    'ev-lightbox',
    'ev-palette'
  ]) {
    const m = el(root, id)
    if (m) {
      m.hidden = true
    }
  }
  closeMemberPop(root)
}

function toggleRsvpFor(
  root: HTMLElement,
  state: EventsState,
  evId: string,
  nextStatus: RsvpStatus
): void {
  const cur = activeRsvp(state, evId)
  state.rsvps[evId] = { ...cur, status: nextStatus }
  savePersisted(state)
  const label =
    nextStatus === 'going'
      ? 'Marked as Going'
      : nextStatus === 'maybe'
        ? 'Marked as Maybe'
        : nextStatus === 'waitlist'
          ? 'Added to waitlist'
          : 'RSVP cleared'
  showToast(root, state, label)
  renderAll(root, state)
}

export function selectCity(ev: Event): void {
  const cur = getEvents()
  const btn = ev.currentTarget as HTMLElement | null
  if (!cur || !btn) {
    return
  }
  const city = btn.dataset.city ?? 'all'
  navigateEvents(buildEventsUrl(cur.state, { city }))
}

export function focusMapCity(ev: Event): void {
  const cur = getEvents()
  const pin = ev.currentTarget as HTMLElement | null
  if (!cur || !pin) {
    return
  }
  const city = pin.dataset.mapCity ?? 'all'
  const nextCity = cur.state.city === city ? 'all' : city
  navigateEvents(buildEventsUrl(cur.state, { view: 'map', city: nextCity }))
}

export function resetFilters(): void {
  const cur = getEvents()
  if (!cur) {
    return
  }
  navigateEvents(
    buildEventsUrl(cur.state, {
      format: 'all',
      topic: 'all',
      city: 'all',
      savedOnly: false
    })
  )
}

function onGoingExportClick(): void {
  const cur = getEvents()
  if (!cur) {
    return
  }
  const items = cur.state.events.filter(
    (e) =>
      cur.state.rsvps[e.id]?.status === 'going' ||
      cur.state.rsvps[e.id]?.status === 'maybe'
  )
  downloadText(
    'tempo-my-rsvps.ics',
    buildIcs(items.length ? items : visibleEvents(cur.state)),
    'text/calendar'
  )
  showToast(cur.root, cur.state, 'Downloaded tempo-my-rsvps.ics')
}

export function quickRsvp(ev: Event): void {
  ev.stopPropagation()
  const cur = getEvents()
  const btn = ev.currentTarget as HTMLElement | null
  if (!cur || !btn) {
    return
  }
  const id = btn.dataset.quickRsvp ?? ''
  const item = findEvent(cur.state, id)
  if (!item) {
    return
  }
  const rsvp = activeRsvp(cur.state, id)
  const next: RsvpStatus =
    rsvp.status === 'going' || rsvp.status === 'waitlist'
      ? 'none'
      : isEventFull(item)
        ? 'waitlist'
        : 'going'
  toggleRsvpFor(cur.root, cur.state, id, next)
}

function onDetSaveClick(): void {
  const cur = getEvents()
  if (!cur) {
    return
  }
  if (cur.state.savedIds.has(cur.state.activeEventId)) {
    cur.state.savedIds.delete(cur.state.activeEventId)
    showToast(cur.root, cur.state, 'Removed from saved')
  } else {
    cur.state.savedIds.add(cur.state.activeEventId)
    showToast(cur.root, cur.state, 'Saved event')
  }
  savePersisted(cur.state)
  renderAll(cur.root, cur.state)
}

function onDetIcsClick(): void {
  const cur = getEvents()
  if (!cur) {
    return
  }
  const item = findEvent(cur.state, cur.state.activeEventId)
  if (item) {
    downloadText(`${item.id}.ics`, buildIcs([item]), 'text/calendar')
    showToast(cur.root, cur.state, `Downloaded ${item.id}.ics`)
  }
}

function onDetCopyLinkClick(): void {
  const cur = getEvents()
  if (!cur) {
    return
  }
  const next = `${location.origin}/events/${encodeURIComponent(cur.state.activeEventId)}`
  navigator.clipboard?.writeText(next).catch(() => {})
  showToast(cur.root, cur.state, 'Event link copied')
}

function onOpenPassClick(): void {
  const cur = getEvents()
  if (!cur) {
    return
  }
  const item = findEvent(cur.state, cur.state.activeEventId)
  if (item) {
    openPassModal(cur.root, cur.state, item)
  }
}

function onOpenRoomClick(): void {
  const cur = getEvents()
  if (!cur) {
    return
  }
  const item = findEvent(cur.state, cur.state.activeEventId)
  if (item) {
    openRoomModal(cur.root, cur.state, item)
  }
}

function onDetEditClick(): void {
  const cur = getEvents()
  if (!cur) {
    return
  }
  const item = findEvent(cur.state, cur.state.activeEventId)
  if (item && item.custom) {
    openHostModal(cur.root, cur.state, undefined, undefined, item)
  }
}

function onDetDeleteClick(): void {
  const cur = getEvents()
  if (!cur) {
    return
  }
  const { root, state, payload } = cur
  if (state.pendingDeleteId !== state.activeEventId) {
    state.pendingDeleteId = state.activeEventId
    renderInspector(root, state)
    return
  }
  state.customEvents = state.customEvents.filter(
    (e) => e.id !== state.activeEventId
  )
  delete state.rsvps[state.activeEventId]
  state.savedIds.delete(state.activeEventId)
  state.pendingDeleteId = ''
  state.events = mergeEvents(
    payload.events,
    state.customEvents,
    state.qaOverrides
  )
  state.activeEventId = state.events[0]?.id ?? ''
  savePersisted(state)
  showToast(root, state, 'Event removed')
  renderAll(root, state)
}

function onQaSortClick(): void {
  const cur = getEvents()
  if (!cur) {
    return
  }
  cur.state.qaSort = cur.state.qaSort === 'top' ? 'new' : 'top'
  renderInspector(cur.root, cur.state)
}

export function selectEvent(ev: Event): void {
  const cur = getEvents()
  const selEv = ev.currentTarget as HTMLElement | null
  if (!cur || !selEv) {
    return
  }
  const id = selEv.dataset.selectEvent ?? ''
  if (id && findEvent(cur.state, id)) {
    cur.state.activeEventId = id
    cur.state.asideTab = 'event'
    cur.state.pendingDeleteId = ''
    renderAll(cur.root, cur.state)
  }
}

export function handleClick(ev: Event): void {
  const cur = getEvents()
  const target = ev.target as HTMLElement | null
  if (!cur || !target) return

  const palBtn = target.closest<HTMLElement>('[data-pal-idx]')
  if (palBtn) {
    const cmds = renderPalette(cur.root, cur.state)
    const chosen = cmds[Number(palBtn.dataset.palIdx)]
    const pal = el(cur.root, 'ev-palette')
    if (pal) pal.hidden = true
    chosen?.run()
    return
  }

  const lbBtn = target.closest<HTMLElement>('[data-lightbox-src]')
  if (lbBtn) {
    const lb = el(cur.root, 'ev-lightbox')
    const img = el<HTMLImageElement>(cur.root, 'ev-lb-img')
    const cap = el(cur.root, 'ev-lb-cap')
    if (lb && img) {
      img.src = lbBtn.dataset.lightboxSrc ?? ''
      img.alt = lbBtn.dataset.lightboxCap ?? ''
      if (cap) cap.textContent = lbBtn.dataset.lightboxCap ?? ''
      lb.hidden = false
    }
    return
  }

  const memberBtn = target.closest<HTMLElement>('[data-member-id]')
  if (memberBtn) {
    const member = cur.state.members[memberBtn.dataset.memberId ?? '']
    const pop = el(cur.root, 'ev-member-pop')
    if (member && pop) {
      pop.innerHTML = `
        <div class='${detailCss.memberPopHead}'>
          <img src='${escapeHtml(member.avatar)}' alt='' data-illus='${member.illus ? 'true' : 'false'}' referrerpolicy='no-referrer' />
          <div><strong>${escapeHtml(member.name)}</strong><small>${escapeHtml(member.handle)} · ${escapeHtml(member.role)}</small></div>
        </div>
        <p>${escapeHtml(member.bio)}</p>
        <footer>${escapeHtml(member.city)} · ${escapeHtml(tzShortLabel(member.tz))} · ${member.mutual} mutual gatherings</footer>
      `
      const rect = memberBtn.getBoundingClientRect()
      pop.style.left = `${Math.min(window.innerWidth - 286, Math.max(12, rect.left))}px`
      pop.style.top = `${Math.min(window.innerHeight - 170, rect.bottom + 8)}px`
      pop.hidden = false
    }
    return
  }

  const hostDateBtn = target.closest<HTMLElement>('[data-host-date]')
  if (hostDateBtn) {
    ev.stopPropagation()
    openHostModal(cur.root, cur.state, hostDateBtn.dataset.hostDate)
    return
  }

  const quickRsvpBtn = target.closest<HTMLElement>('[data-quick-rsvp]')
  if (quickRsvpBtn) {
    ev.stopPropagation()
    const id = quickRsvpBtn.dataset.quickRsvp ?? ''
    const item = findEvent(cur.state, id)
    if (!item) return
    const rsvp = activeRsvp(cur.state, id)
    const next: RsvpStatus =
      rsvp.status === 'going' || rsvp.status === 'waitlist'
        ? 'none'
        : isEventFull(item)
          ? 'waitlist'
          : 'going'
    toggleRsvpFor(cur.root, cur.state, id, next)
    return
  }

  const setRsvpBtn = target.closest<HTMLElement>('[data-set-rsvp]')
  if (setRsvpBtn) {
    toggleRsvpFor(
      cur.root,
      cur.state,
      cur.state.activeEventId,
      setRsvpBtn.dataset.setRsvp as RsvpStatus
    )
    return
  }

  const voteBtn = target.closest<HTMLElement>('[data-vote-qa]')
  if (voteBtn) {
    const item = findEvent(cur.state, cur.state.activeEventId)
    const qId = voteBtn.dataset.voteQa ?? ''
    if (!item) return
    const key = `${item.id}:${qId}`
    const q = item.qa.find((entry) => entry.id === qId)
    if (!q) return
    if (cur.state.votedQa.has(key)) {
      cur.state.votedQa.delete(key)
      q.votes = Math.max(0, q.votes - 1)
    } else {
      cur.state.votedQa.add(key)
      q.votes += 1
    }
    cur.state.qaOverrides[item.id] = item.qa.slice()
    savePersisted(cur.state)
    renderInspector(cur.root, cur.state)
    return
  }

  const pin = target.closest<HTMLElement>('[data-map-city]')
  if (pin) {
    const city = pin.dataset.mapCity ?? 'all'
    cur.state.city = cur.state.city === city ? 'all' : city
    const matching = visibleEvents(cur.state).find((e) => e.city === city)
    if (matching) {
      cur.state.activeEventId = matching.id
      cur.state.asideTab = 'event'
    }
    renderAll(cur.root, cur.state)
    return
  }

  const selEv = target.closest<HTMLElement>('[data-select-event]')
  if (selEv) {
    if (selEv instanceof HTMLAnchorElement) {
      return
    }
    const id = selEv.dataset.selectEvent ?? ''
    if (id && findEvent(cur.state, id)) {
      cur.state.activeEventId = id
      cur.state.asideTab = 'event'
      cur.state.pendingDeleteId = ''
      renderAll(cur.root, cur.state)
    }
    return
  }

  const selDay = target.closest<HTMLElement>('[data-select-day]')
  if (selDay) {
    cur.state.selectedDayKey = selDay.dataset.selectDay ?? cur.state.todayKey
    renderMonth(cur.root, cur.state)
    return
  }

  const weekCol = target.closest<HTMLElement>('[data-week-col]')
  if (weekCol) {
    const rect = weekCol.getBoundingClientRect()
    const y = (ev as MouseEvent).clientY - rect.top
    const hour = Math.max(0, Math.min(23, Math.floor(y / HOUR_PX)))
    openHostModal(
      cur.root,
      cur.state,
      weekCol.dataset.weekCol,
      `${String(hour).padStart(2, '0')}:00`
    )
    return
  }

  if (target.closest('[data-reset-filters]')) {
    resetFilters()
    return
  }
  if (target.closest('#ev-going-export-btn')) {
    onGoingExportClick()
    return
  }
  if (target.closest('#ev-det-save-btn')) {
    onDetSaveClick()
    return
  }
  if (target.closest('#ev-det-ics-btn')) {
    onDetIcsClick()
    return
  }
  if (target.closest('#ev-det-copy-link')) {
    onDetCopyLinkClick()
    return
  }
  if (target.closest('#ev-open-pass-btn')) {
    onOpenPassClick()
    return
  }
  if (target.closest('#ev-open-room-btn')) {
    onOpenRoomClick()
    return
  }
  if (target.closest('#ev-det-edit-btn')) {
    onDetEditClick()
    return
  }
  if (target.closest('#ev-det-delete-btn')) {
    onDetDeleteClick()
    return
  }
  if (target.closest('#ev-qa-sort-btn')) {
    onQaSortClick()
  }
}

export function setupEvents(event: Event): (() => void) | undefined {
  const root = event.target as EventsRoot
  const payload: EventsInitialPayload = {
    members: MEMBERS,
    events: SEED_EVENTS,
    cities: CITY_COORDS,
    defaultRsvps: DEFAULT_RSVPS,
    defaultSaved: DEFAULT_SAVED,
    todayRefIso: TODAY_REF_ISO
  }
  const persisted = loadPersisted()

  const nowMs = new Date(payload.todayRefIso).getTime()
  const todayKey = getParts(new Date(payload.todayRefIso), 'UTC').key
  const params = new URLSearchParams(location.search)
  const routeMode = root.dataset.routeMode === 'true'
  const ssrView = root.dataset.view as CalendarView | undefined
  const initialView = params.get('view') ?? ssrView
  const validView: CalendarView =
    initialView === 'month' ||
    initialView === 'week' ||
    initialView === 'map' ||
    initialView === 'agenda'
      ? initialView
      : 'agenda'
  const ssrFormat = root.dataset.format as 'all' | EventFormat | undefined
  const ssrCity = root.dataset.city || 'all'
  const ssrTopic = root.dataset.topic || 'all'
  const ssrSaved = root.dataset.saved === '1'
  const ssrEventId = root.dataset.eventId || ''

  const customEvents = Array.isArray(persisted.customEvents)
    ? persisted.customEvents
    : []
  const qaOverrides = persisted.qaOverrides ?? {}
  const events = mergeEvents(
    payload.events,
    customEvents,
    qaOverrides
  )

  const state: EventsState = {
    view: validView,
    asideTab: 'event',
    cursorYear: 2026,
    cursorMonth: 12,
    weekAnchorKey: todayKey,
    selectedDayKey: todayKey,
    activeEventId:
      ssrEventId ||
      params.get('event') ||
      (getNextFeaturedEvent(events, nowMs)?.id ??
        events[0]?.id ??
        ''),
    format: ssrFormat ?? 'all',
    topic: ssrTopic,
    city: params.get('city') || ssrCity,
    search: '',
    freeOnly: false,
    hidePast: true,
    hideFull: false,
    savedOnly: ssrSaved,
    neFormat: 'virtual',
    editingId: '',
    pendingDeleteId: '',
    passEventId: '',
    roomEventId: '',
    roomMic: false,
    roomCam: false,
    roomAudioOnly: true,
    roomCaptions: true,
    palIdx: 0,
    qaSort: 'top',
    weekScrolled: false,
    prefs: { ...DEFAULT_PREFS, ...(persisted.prefs ?? {}) },
    rsvps: persisted.rsvps ?? { ...payload.defaultRsvps },
    savedIds: new Set(persisted.saved ?? payload.defaultSaved),
    votedQa: new Set(persisted.votedQa ?? []),
    customEvents,
    qaOverrides,
    events,
    members: payload.members,
    cities: payload.cities ?? CITY_COORDS,
    nowMs,
    todayKey,
    toastTimer: null,
    countdownTimer: null
  }

  const rt: EventsRuntime = { root, payload, state }
  root.__eventsRt = rt

  const ac = new AbortController()
  const { signal } = ac

  document.addEventListener(
    'click',
    (event) => {
      const target = event.target as HTMLElement | null
      if (
        target &&
        !target.closest('#ev-member-pop') &&
        !target.closest('[data-member-id]')
      ) {
        closeMemberPop(root)
      }
    },
    { signal }
  )

  document.addEventListener(
    'keydown',
    (event) => {
      const pal = el(root, 'ev-palette')
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === 'k'
      ) {
        event.preventDefault()
        if (pal) {
          pal.hidden = !pal.hidden
          if (!pal.hidden) {
            const input = el<HTMLInputElement>(root, 'ev-pal-input')
            if (input) {
              input.value = ''
              state.palIdx = 0
              renderPalette(root, state)
              input.focus()
            }
          }
        }
        return
      }

      if (event.key === 'Escape') {
        closeAllOverlays(root)
        return
      }

      if (pal && !pal.hidden) {
        const cmds = renderPalette(root, state)
        if (event.key === 'ArrowDown') {
          event.preventDefault()
          state.palIdx = (state.palIdx + 1) % Math.max(1, cmds.length)
          renderPalette(root, state)
        } else if (event.key === 'ArrowUp') {
          event.preventDefault()
          state.palIdx =
            (state.palIdx - 1 + Math.max(1, cmds.length)) %
            Math.max(1, cmds.length)
          renderPalette(root, state)
        } else if (event.key === 'Enter') {
          event.preventDefault()
          const chosen = cmds[state.palIdx]
          pal.hidden = true
          chosen?.run()
        }
      }
    },
    { signal }
  )

  document.addEventListener(
    'events:click',
    (ev) => {
      const orig = (ev as CustomEvent<Event>).detail
      if (orig) handleClick(orig)
    },
    { signal }
  )
  document.addEventListener('events:reset-filters', () => resetFilters(), {
    signal
  })
  document.addEventListener(
    'events:select-city',
    (ev) => {
      const city = (ev as CustomEvent<{ city?: string }>).detail?.city ?? 'all'
      navigateEvents(buildEventsUrl(state, { city }))
    },
    { signal }
  )
  document.addEventListener(
    'events:open-lightbox',
    (ev) => {
      const detail = (ev as CustomEvent<{ src?: string; cap?: string }>).detail
      const lb = el(root, 'ev-lightbox')
      const img = el<HTMLImageElement>(root, 'ev-lb-img')
      const cap = el(root, 'ev-lb-cap')
      if (lb && img) {
        img.src = detail?.src ?? ''
        img.alt = detail?.cap ?? ''
        if (cap) cap.textContent = detail?.cap ?? ''
        lb.hidden = false
      }
    },
    { signal }
  )
  document.addEventListener(
    'events:select-aside-tab',
    (ev) => {
      const tab = (ev as CustomEvent<{ tab?: string }>).detail?.tab
      state.asideTab = tab === 'going' ? 'going' : 'event'
      renderInspector(root, state)
      renderSidebarState(root, state)
    },
    { signal }
  )
  document.addEventListener(
    'events:rsvp-showcard',
    (ev) => {
      const checked = Boolean(
        (ev as CustomEvent<{ checked?: boolean }>).detail?.checked
      )
      const rsvp = activeRsvp(state, state.activeEventId)
      state.rsvps[state.activeEventId] = { ...rsvp, showCard: checked }
      savePersisted(state)
    },
    { signal }
  )
  document.addEventListener(
    'events:rsvp-plusone',
    (ev) => {
      const checked = Boolean(
        (ev as CustomEvent<{ checked?: boolean }>).detail?.checked
      )
      const rsvp = activeRsvp(state, state.activeEventId)
      state.rsvps[state.activeEventId] = { ...rsvp, plusOne: checked ? 1 : 0 }
      savePersisted(state)
      renderAll(root, state)
    },
    { signal }
  )
  document.addEventListener(
    'events:rsvp-note',
    (ev) => {
      const note = (ev as CustomEvent<{ note?: string }>).detail?.note ?? ''
      const rsvp = activeRsvp(state, state.activeEventId)
      state.rsvps[state.activeEventId] = { ...rsvp, note }
      savePersisted(state)
    },
    { signal }
  )
  document.addEventListener(
    'events:submit-qa',
    () => {
      const input = el<HTMLTextAreaElement>(root, 'ev-qa-input')
      const anonChk = el<HTMLInputElement>(root, 'ev-qa-anon')
      const text = input?.value.trim() ?? ''
      const item = findEvent(state, state.activeEventId)
      if (!text || !item) return
      const anon = anonChk?.checked ?? state.prefs.anonQa
      item.qa.push({
        id: `q-${Date.now()}`,
        by: anon ? 'Anonymous attendee' : 'You',
        text,
        votes: 1,
        anon,
        createdAt: new Date().toISOString()
      })
      state.qaOverrides[item.id] = item.qa.slice()
      savePersisted(state)
      showToast(root, state, 'Question posted')
      renderInspector(root, state)
    },
    { signal }
  )
  document.addEventListener(
    'events:close-modal',
    (ev) => {
      const id = (ev as CustomEvent<{ id?: string }>).detail?.id
      if (!id) return
      const m = el(root, id)
      if (m) m.hidden = true
    },
    { signal }
  )
  document.addEventListener(
    'events:copy-pass-code',
    () => {
      const code = passCodeFor(state.passEventId)
      navigator.clipboard?.writeText(code).catch(() => {})
      showToast(root, state, 'Pass code copied')
    },
    { signal }
  )
  document.addEventListener(
    'events:download-pass',
    () => {
      const code = passCodeFor(state.passEventId)
      const svg = buildQrSvg(code, `Pass ${code}`)
        .replaceAll('var(--qr-bg, #faf6f0)', '#faf6f0')
        .replaceAll('var(--qr-fg, #18120c)', '#18120c')
      downloadText(`${code}.svg`, svg, 'image/svg+xml')
      showToast(root, state, 'Downloaded pass SVG')
    },
    { signal }
  )
  document.addEventListener(
    'events:toggle-room-mic',
    () => {
      state.roomMic = !state.roomMic
      syncRoomControls(root, state)
    },
    { signal }
  )
  document.addEventListener(
    'events:toggle-room-cam',
    () => {
      state.roomCam = !state.roomCam
      if (state.roomCam) state.roomAudioOnly = false
      syncRoomControls(root, state)
    },
    { signal }
  )
  document.addEventListener(
    'events:toggle-room-audio',
    () => {
      state.roomAudioOnly = !state.roomAudioOnly
      if (state.roomAudioOnly) state.roomCam = false
      syncRoomControls(root, state)
    },
    { signal }
  )
  document.addEventListener(
    'events:toggle-room-captions',
    () => {
      state.roomCaptions = !state.roomCaptions
      syncRoomControls(root, state)
    },
    { signal }
  )
  document.addEventListener(
    'events:enter-room',
    () => {
      const modal = el(root, 'ev-room-modal')
      if (modal) modal.hidden = true
      showToast(
        root,
        state,
        `Joined room (${state.roomMic ? 'mic on' : 'mic muted'}, ${state.roomCaptions ? 'captions on' : 'captions off'})`
      )
    },
    { signal }
  )
  document.addEventListener(
    'events:select-ne-format',
    (ev) => {
      const format = (ev as CustomEvent<{ format?: string }>).detail?.format
      state.neFormat = (format as EventFormat) ?? 'virtual'
      syncNeFormat(root, state)
    },
    { signal }
  )
  document.addEventListener(
    'events:filter-palette',
    () => {
      state.palIdx = 0
      renderPalette(root, state)
    },
    { signal }
  )
  document.addEventListener(
    'events:submit-event-form',
    () => {
      const title =
        el<HTMLInputElement>(root, 'ev-ne-title')?.value.trim() ?? ''
      const dateStr =
        el<HTMLInputElement>(root, 'ev-ne-date')?.value ?? '2026-12-26'
      const timeStr =
        el<HTMLInputElement>(root, 'ev-ne-time')?.value ?? '18:00'
      const durationMin = Number(
        el<HTMLSelectElement>(root, 'ev-ne-duration')?.value ?? 90
      )
      const topic =
        el<HTMLSelectElement>(root, 'ev-ne-topic')?.value ?? 'design'
      const capacity = Math.max(
        0,
        Number(el<HTMLInputElement>(root, 'ev-ne-capacity')?.value ?? 0)
      )
      const price =
        el<HTMLInputElement>(root, 'ev-ne-price')?.value.trim() || 'Free'
      const desc =
        el<HTMLTextAreaElement>(root, 'ev-ne-desc')?.value.trim() ||
        'Community gathering hosted on Tempo.'
      const platform =
        el<HTMLSelectElement>(root, 'ev-ne-platform')?.value ??
        'Tempo Live Room'
      const streamUrl =
        el<HTMLInputElement>(root, 'ev-ne-stream')?.value.trim() || ''
      const city =
        el<HTMLSelectElement>(root, 'ev-ne-city')?.value ?? 'Tbilisi'
      const venue =
        el<HTMLInputElement>(root, 'ev-ne-venue')?.value.trim() || ''
      const access = Array.from(
        root.querySelectorAll<HTMLInputElement>(
          'input[name="ev-ne-access"]:checked'
        )
      ).map((c) => c.value)
      if (!title) return

      const tz = resolveTz(state.prefs.tz)
      const startIso = dateFromLocalInput(dateStr, timeStr, tz).toISOString()
      const cityInfo = state.cities[city]

      const evId = state.editingId || `ev-custom-${Date.now()}`
      const existing = state.customEvents.find((e) => e.id === evId)
      const record: TempoEvent = {
        id: evId,
        title,
        format: state.neFormat,
        topic,
        start: startIso,
        durationMin,
        hostId: 'nina',
        city: state.neFormat === 'virtual' ? undefined : city,
        venue:
          state.neFormat === 'virtual'
            ? undefined
            : venue || `${city} Studio`,
        lat: state.neFormat === 'virtual' ? null : (cityInfo?.lat ?? null),
        lng: state.neFormat === 'virtual' ? null : (cityInfo?.lng ?? null),
        venueTz: state.neFormat === 'virtual' ? undefined : cityInfo?.tz,
        platform: state.neFormat === 'physical' ? undefined : platform,
        streamUrl: state.neFormat === 'physical' ? undefined : streamUrl,
        capacity,
        goingCount: existing?.goingCount ?? 1,
        privateCount: existing?.privateCount ?? 0,
        listedGuests: existing?.listedGuests ?? ['nina'],
        price,
        access,
        image:
          existing?.image ??
          'https://images.unsplash.com/photo-1515169067868-5387ec356754?auto=format&fit=crop&w=1200&q=82',
        desc,
        runOfShow: existing?.runOfShow ?? [
          { offsetMin: 0, label: 'Welcome & intro' }
        ],
        qa: existing?.qa ?? [],
        custom: true
      }

      if (state.editingId) {
        state.customEvents = state.customEvents.map((e) =>
          e.id === evId ? record : e
        )
      } else {
        state.customEvents.push(record)
        state.rsvps[evId] = {
          status: 'going',
          plusOne: 0,
          showCard: state.prefs.showCard,
          note: '',
          reminder: true
        }
      }
      state.events = mergeEvents(
        payload.events,
        state.customEvents,
        state.qaOverrides
      )
      state.activeEventId = evId
      state.asideTab = 'event'
      state.hidePast = false
      savePersisted(state)
      const modal = el(root, 'ev-event-modal')
      if (modal) modal.hidden = true
      showToast(
        root,
        state,
        state.editingId ? 'Event updated' : 'Event published'
      )
      renderAll(root, state)
    },
    { signal }
  )
  document.addEventListener(
    'events:open-palette',
    () => {
      const pal = el(root, 'ev-palette')
      const input = el<HTMLInputElement>(root, 'ev-pal-input')
      if (pal && input) {
        pal.hidden = false
        input.value = ''
        state.palIdx = 0
        renderPalette(root, state)
        input.focus()
      }
    },
    { signal }
  )
  document.addEventListener(
    'events:open-going-tab',
    () => {
      state.asideTab = 'going'
      renderInspector(root, state)
      renderSidebarState(root, state)
      const win = document.getElementById('window')
      if (win && window.innerWidth <= 1080) {
        win.dataset.asideOpen = 'true'
      }
    },
    { signal }
  )
  document.addEventListener(
    'events:select-quick-filter',
    (ev) => {
      const savedOnly = Boolean(
        (ev as CustomEvent<{ savedOnly?: boolean }>).detail?.savedOnly
      )
      navigateEvents(buildEventsUrl(state, { savedOnly }))
    },
    { signal }
  )
  document.addEventListener(
    'events:select-format',
    (ev) => {
      const format =
        ((ev as CustomEvent<{ format?: string }>).detail?.format as
          | 'all'
          | EventFormat
          | undefined) ?? 'all'
      navigateEvents(buildEventsUrl(state, { format }))
    },
    { signal }
  )
  document.addEventListener(
    'events:select-topic',
    (ev) => {
      const topic =
        (ev as CustomEvent<{ topic?: string }>).detail?.topic ?? 'all'
      navigateEvents(buildEventsUrl(state, { topic }))
    },
    { signal }
  )
  document.addEventListener(
    'events:set-week-start',
    (ev) => {
      const weekStart = (ev as CustomEvent<{ weekStart?: number }>).detail
        ?.weekStart
      if (typeof weekStart !== 'number' || Number.isNaN(weekStart)) return
      state.prefs.weekStart = weekStart
      savePersisted(state)
      renderAll(root, state)
    },
    { signal }
  )
  document.addEventListener(
    'events:set-hour-format',
    (ev) => {
      const hourFmt = (ev as CustomEvent<{ hourFmt?: string }>).detail?.hourFmt
      state.prefs.hourFmt = hourFmt === '12' ? '12' : '24'
      savePersisted(state)
      renderAll(root, state)
    },
    { signal }
  )
  document.addEventListener(
    'events:export-all',
    () => {
      downloadText(
        'tempo-events.ics',
        buildIcs(visibleEvents(state)),
        'text/calendar'
      )
      showToast(root, state, 'Downloaded tempo-events.ics')
    },
    { signal }
  )
  document.addEventListener(
    'events:toggle-free-only',
    (ev) => {
      state.freeOnly = Boolean(
        (ev as CustomEvent<{ checked?: boolean }>).detail?.checked
      )
      renderAll(root, state)
    },
    { signal }
  )
  document.addEventListener(
    'events:toggle-hide-past',
    (ev) => {
      state.hidePast = Boolean(
        (ev as CustomEvent<{ checked?: boolean }>).detail?.checked
      )
      renderAll(root, state)
    },
    { signal }
  )
  document.addEventListener(
    'events:toggle-hide-full',
    (ev) => {
      state.hideFull = Boolean(
        (ev as CustomEvent<{ checked?: boolean }>).detail?.checked
      )
      renderAll(root, state)
    },
    { signal }
  )
  document.addEventListener(
    'events:pref-show-card',
    (ev) => {
      state.prefs.showCard = Boolean(
        (ev as CustomEvent<{ checked?: boolean }>).detail?.checked
      )
      savePersisted(state)
    },
    { signal }
  )
  document.addEventListener(
    'events:pref-show-city',
    (ev) => {
      state.prefs.showCity = Boolean(
        (ev as CustomEvent<{ checked?: boolean }>).detail?.checked
      )
      savePersisted(state)
    },
    { signal }
  )
  document.addEventListener(
    'events:pref-anon-qa',
    (ev) => {
      state.prefs.anonQa = Boolean(
        (ev as CustomEvent<{ checked?: boolean }>).detail?.checked
      )
      savePersisted(state)
    },
    { signal }
  )
  document.addEventListener(
    'events:open-host-modal',
    () => openHostModal(root, state),
    { signal }
  )
  document.addEventListener(
    'events:select-view',
    (ev) => {
      const view = (ev as CustomEvent<{ view?: string }>).detail?.view as
        | CalendarView
        | undefined
      if (!view) return
      navigateEvents(buildEventsUrl(state, { view }))
    },
    { signal }
  )
  document.addEventListener(
    'events:prev-period',
    () => {
      if (state.view === 'week') {
        state.weekAnchorKey = addDaysKey(state.weekAnchorKey, -7)
      } else {
        state.cursorMonth -= 1
        if (state.cursorMonth < 1) {
          state.cursorMonth = 12
          state.cursorYear -= 1
        }
      }
      renderAll(root, state)
    },
    { signal }
  )
  document.addEventListener(
    'events:next-period',
    () => {
      if (state.view === 'week') {
        state.weekAnchorKey = addDaysKey(state.weekAnchorKey, 7)
      } else {
        state.cursorMonth += 1
        if (state.cursorMonth > 12) {
          state.cursorMonth = 1
          state.cursorYear += 1
        }
      }
      renderAll(root, state)
    },
    { signal }
  )
  document.addEventListener(
    'events:jump-today',
    () => {
      const [y = 2026, m = 12] = state.todayKey.split('-').map(Number)
      state.cursorYear = y
      state.cursorMonth = m
      state.weekAnchorKey = state.todayKey
      state.selectedDayKey = state.todayKey
      renderAll(root, state)
    },
    { signal }
  )
  document.addEventListener(
    'events:change-timezone',
    (ev) => {
      const tz = (ev as CustomEvent<{ tz?: string }>).detail?.tz
      if (!tz) return
      state.prefs.tz = tz
      savePersisted(state)
      renderAll(root, state)
    },
    { signal }
  )

  state.countdownTimer = setInterval(() => {
    if (state.view === 'agenda') {
      const hero = el(root, 'ev-next-hero')
      const item = findEvent(state, hero?.dataset.selectEvent ?? '')
      if (item) {
        const cdEl = hero?.querySelector(`.${agendaCss.heroCountdown}`)
        if (cdEl) {
          cdEl.textContent = formatCountdown(item, state.nowMs).label
        }
      }
    }
  }, 60000)

  const needsClientSync =
    !routeMode &&
    (validView !== 'agenda' ||
      params.toString().length > 0 ||
      Object.keys(persisted).length > 0)

  if (needsClientSync) {
    renderAll(root, state, false)
  }

  return () => {
    ac.abort()
    if (state.countdownTimer) {
      clearInterval(state.countdownTimer)
    }
    if (state.toastTimer) {
      clearTimeout(state.toastTimer)
    }
    if (root.__eventsRt === rt) {
      delete root.__eventsRt
    }
  }
}
