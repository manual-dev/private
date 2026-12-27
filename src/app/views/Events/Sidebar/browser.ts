import {
  downloadText,
  el,
  getEvents,
  renderAll,
  renderInspector,
  renderPalette,
  renderSidebarState,
  resetFilters as resetEventsFilters,
  savePersisted,
  selectCity as selectEventsCity,
  showToast,
  visibleEvents
} from '../browser.ts'
import { buildIcs } from '../data.ts'

import type { EventFormat } from '../data.ts'

export function closeDrawers(): void {
  window.dispatchEvent(new CustomEvent('window:close-drawers'))
}

export function selectCity(ev: Event): void {
  selectEventsCity(ev)
}

export function resetFilters(): void {
  resetEventsFilters()
}

export function openPalette(): void {
  const cur = getEvents()
  if (!cur) {
    return
  }
  const pal = el(cur.root, 'ev-palette')
  const input = el<HTMLInputElement>(cur.root, 'ev-pal-input')
  if (pal && input) {
    pal.hidden = false
    input.value = ''
    cur.state.palIdx = 0
    renderPalette(cur.root, cur.state)
    input.focus()
  }
}

export function openGoingTab(): void {
  const cur = getEvents()
  if (!cur) {
    return
  }
  cur.state.asideTab = 'going'
  renderInspector(cur.root, cur.state)
  renderSidebarState(cur.root, cur.state)
  const win = document.getElementById('window')
  if (win && window.innerWidth <= 1080) {
    win.dataset.asideOpen = 'true'
  }
}

export function selectQuickFilter(ev: Event): void {
  const cur = getEvents()
  const btn = ev.currentTarget as HTMLElement | null
  if (!cur || !btn) {
    return
  }
  cur.state.savedOnly = btn.dataset.quickFilter === 'saved'
  cur.state.asideTab = 'event'
  renderAll(cur.root, cur.state)
}

export function selectFormat(ev: Event): void {
  const cur = getEvents()
  const btn = ev.currentTarget as HTMLElement | null
  if (!cur || !btn) {
    return
  }
  cur.state.format = (btn.dataset.format as 'all' | EventFormat) ?? 'all'
  renderAll(cur.root, cur.state)
}

export function selectTopic(ev: Event): void {
  const cur = getEvents()
  const btn = ev.currentTarget as HTMLElement | null
  if (!cur || !btn) {
    return
  }
  cur.state.topic = btn.dataset.topic ?? 'all'
  renderAll(cur.root, cur.state)
}

export function setWeekStart(ev: Event): void {
  const cur = getEvents()
  const btn = ev.currentTarget as HTMLElement | null
  if (!cur || !btn) {
    return
  }
  cur.state.prefs.weekStart = Number(btn.dataset.weekStart)
  savePersisted(cur.state)
  renderAll(cur.root, cur.state)
}

export function setHourFormat(ev: Event): void {
  const cur = getEvents()
  const btn = ev.currentTarget as HTMLElement | null
  if (!cur || !btn) {
    return
  }
  cur.state.prefs.hourFmt = btn.dataset.hourFmt === '12' ? '12' : '24'
  savePersisted(cur.state)
  renderAll(cur.root, cur.state)
}

export function exportAllEvents(): void {
  const cur = getEvents()
  if (!cur) {
    return
  }
  downloadText(
    'tempo-events.ics',
    buildIcs(visibleEvents(cur.state)),
    'text/calendar'
  )
  showToast(cur.root, cur.state, 'Downloaded tempo-events.ics')
}

export function toggleFreeOnly(ev: Event): void {
  const cur = getEvents()
  const target = ev.currentTarget as HTMLInputElement | null
  if (!cur || !target) {
    return
  }
  cur.state.freeOnly = target.checked
  renderAll(cur.root, cur.state)
}

export function toggleHidePast(ev: Event): void {
  const cur = getEvents()
  const target = ev.currentTarget as HTMLInputElement | null
  if (!cur || !target) {
    return
  }
  cur.state.hidePast = target.checked
  renderAll(cur.root, cur.state)
}

export function toggleHideFull(ev: Event): void {
  const cur = getEvents()
  const target = ev.currentTarget as HTMLInputElement | null
  if (!cur || !target) {
    return
  }
  cur.state.hideFull = target.checked
  renderAll(cur.root, cur.state)
}

export function togglePrefShowCard(ev: Event): void {
  const cur = getEvents()
  const target = ev.currentTarget as HTMLInputElement | null
  if (!cur || !target) {
    return
  }
  cur.state.prefs.showCard = target.checked
  savePersisted(cur.state)
}

export function togglePrefShowCity(ev: Event): void {
  const cur = getEvents()
  const target = ev.currentTarget as HTMLInputElement | null
  if (!cur || !target) {
    return
  }
  cur.state.prefs.showCity = target.checked
  savePersisted(cur.state)
}

export function togglePrefAnonQa(ev: Event): void {
  const cur = getEvents()
  const target = ev.currentTarget as HTMLInputElement | null
  if (!cur || !target) {
    return
  }
  cur.state.prefs.anonQa = target.checked
  savePersisted(cur.state)
}
