import { showShellToast } from '../../Shell/browser.ts'
import { closeWindowDrawers } from '../../Window/browser.ts'
import { openEventsPalette, openGoingTabPanel } from '../browser.ts'

export function closeDrawers(): void {
  closeWindowDrawers()
}

export function selectCity(_ev: Event): void {}

export function resetFilters(): void {
  window.location.assign('/events')
}

export function openPalette(): void {
  openEventsPalette()
}

export function openGoingTab(): void {
  openGoingTabPanel()
}

export function selectQuickFilter(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null

  if (!btn) {
    return
  }

  window.location.assign(
    btn.dataset.quickFilter === 'saved' ? '/events?saved=1' : '/events'
  )
}

export function selectFormat(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null

  if (!btn) {
    return
  }

  const format = btn.dataset.format ?? 'all'
  window.location.assign(
    format === 'all' ? '/events' : `/events?format=${encodeURIComponent(format)}`
  )
}

export function selectTopic(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null

  if (!btn) {
    return
  }

  const topic = btn.dataset.topic ?? 'all'
  window.location.assign(
    topic === 'all' ? '/events' : `/events?topic=${encodeURIComponent(topic)}`
  )
}

export function setWeekStart(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null

  if (!btn) {
    return
  }

  const val = btn.dataset.weekStart ?? '1'

  for (const el of document.querySelectorAll<HTMLButtonElement>('[data-week-start]')) {
    el.dataset.active = String(el.dataset.weekStart === val)
  }

  showShellToast(val === '0' ? 'Weeks start on Sunday' : 'Weeks start on Monday')
}

export function setHourFormat(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null

  if (!btn) {
    return
  }

  const val = btn.dataset.hourFmt === '12' ? '12' : '24'

  for (const el of document.querySelectorAll<HTMLButtonElement>('[data-hour-fmt]')) {
    el.dataset.active = String(el.dataset.hourFmt === val)
  }

  showShellToast(`Clock set to ${val}h format`)
}

export function exportAllEvents(): void {
  showShellToast('Exporting schedule .ics')
}

export function toggleFreeOnly(ev: Event): void {
  const target = ev.currentTarget as HTMLInputElement | null

  if (target) {
    showShellToast(target.checked ? 'Showing free events only' : 'Showing all events')
  }
}

export function toggleHidePast(ev: Event): void {
  const target = ev.currentTarget as HTMLInputElement | null

  if (target) {
    showShellToast(target.checked ? 'Hiding past events' : 'Showing past events')
  }
}

export function toggleHideFull(ev: Event): void {
  const target = ev.currentTarget as HTMLInputElement | null

  if (target) {
    showShellToast(target.checked ? 'Showing open seats only' : 'Showing full events too')
  }
}

export function togglePrefShowCard(ev: Event): void {
  const target = ev.currentTarget as HTMLInputElement | null

  if (target) {
    showShellToast(target.checked ? 'Attendee card enabled' : 'Attendee card hidden')
  }
}

export function togglePrefShowCity(ev: Event): void {
  const target = ev.currentTarget as HTMLInputElement | null

  if (target) {
    showShellToast(target.checked ? 'City visible on card' : 'City hidden on card')
  }
}

export function togglePrefAnonQa(ev: Event): void {
  const target = ev.currentTarget as HTMLInputElement | null

  if (target) {
    showShellToast(target.checked ? 'Anonymous Q&A default on' : 'Named Q&A default on')
  }
}
