import {
  getEvents,
  openHostModal,
  renderAll,
  savePersisted
} from '../browser.ts'
import { addDaysKey } from '../data.ts'

import type { CalendarView } from '../data.ts'

export function toggleSidebar(): void {
  window.dispatchEvent(new CustomEvent('window:toggle-sidebar'))
}

export function openAside(): void {
  window.dispatchEvent(
    new CustomEvent('window:toggle-aside', { detail: { open: true } })
  )
}

export function showHostModal(): void {
  const cur = getEvents()
  if (cur) {
    openHostModal(cur.root, cur.state)
  }
}

export function selectView(ev: Event): void {
  const cur = getEvents()
  const btn = ev.currentTarget as HTMLButtonElement | null
  const v = btn?.dataset.view as CalendarView | undefined
  if (cur && v) {
    cur.state.view = v
    renderAll(cur.root, cur.state)
  }
}

export function prevPeriod(): void {
  const cur = getEvents()
  if (!cur) {
    return
  }
  const { root, state } = cur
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
}

export function nextPeriod(): void {
  const cur = getEvents()
  if (!cur) {
    return
  }
  const { root, state } = cur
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
}

export function jumpToToday(): void {
  const cur = getEvents()
  if (!cur) {
    return
  }
  const { root, state } = cur
  const [y = 2026, m = 12] = state.todayKey.split('-').map(Number)
  state.cursorYear = y
  state.cursorMonth = m
  state.weekAnchorKey = state.todayKey
  state.selectedDayKey = state.todayKey
  renderAll(root, state)
}

export function toggleZen(): void {
  const win = document.getElementById('window')
  if (win) {
    win.dataset.asideCollapsed =
      win.dataset.asideCollapsed === 'true' ? 'false' : 'true'
  }
}

export function changeTimezone(ev: Event): void {
  const cur = getEvents()
  const target = ev.currentTarget as HTMLSelectElement | null
  if (!cur || !target) {
    return
  }
  cur.state.prefs.tz = target.value
  savePersisted(cur.state)
  renderAll(cur.root, cur.state)
}
