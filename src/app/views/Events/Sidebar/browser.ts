function showToast(message: string): void {
  document.dispatchEvent(
    new CustomEvent('shell:toast', { detail: { message } })
  )
}

export function closeDrawers(): void {
  document.dispatchEvent(new CustomEvent('window:close-drawers'))
}

export function selectCity(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null

  if (!btn) {
    return
  }

  document.dispatchEvent(
    new CustomEvent('events:select-city', {
      detail: { city: btn.dataset.city ?? 'all' }
    })
  )
}

export function resetFilters(): void {
  window.location.assign('/events')
}

export function openPalette(): void {
  document.dispatchEvent(new CustomEvent('events:open-palette'))
}

export function openGoingTab(): void {
  document.dispatchEvent(new CustomEvent('events:open-going-tab'))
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

  showToast(val === '0' ? 'Weeks start on Sunday' : 'Weeks start on Monday')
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

  showToast(`Clock set to ${val}h format`)
}

export function exportAllEvents(): void {
  showToast('Exporting schedule .ics')
}

export function toggleFreeOnly(ev: Event): void {
  const target = ev.currentTarget as HTMLInputElement | null

  if (target) {
    showToast(target.checked ? 'Showing free events only' : 'Showing all events')
  }
}

export function toggleHidePast(ev: Event): void {
  const target = ev.currentTarget as HTMLInputElement | null

  if (target) {
    showToast(target.checked ? 'Hiding past events' : 'Showing past events')
  }
}

export function toggleHideFull(ev: Event): void {
  const target = ev.currentTarget as HTMLInputElement | null

  if (target) {
    showToast(target.checked ? 'Showing open seats only' : 'Showing full events too')
  }
}

export function togglePrefShowCard(ev: Event): void {
  const target = ev.currentTarget as HTMLInputElement | null

  if (target) {
    showToast(target.checked ? 'Attendee card enabled' : 'Attendee card hidden')
  }
}

export function togglePrefShowCity(ev: Event): void {
  const target = ev.currentTarget as HTMLInputElement | null

  if (target) {
    showToast(target.checked ? 'City visible on card' : 'City hidden on card')
  }
}

export function togglePrefAnonQa(ev: Event): void {
  const target = ev.currentTarget as HTMLInputElement | null

  if (target) {
    showToast(target.checked ? 'Anonymous Q&A default on' : 'Named Q&A default on')
  }
}
