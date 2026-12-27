export function closeDrawers(): void {
  document.dispatchEvent(new CustomEvent('window:close-drawers'))
}

export function selectCity(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null
  if (!btn) return
  document.dispatchEvent(
    new CustomEvent('events:select-city', {
      detail: { city: btn.dataset.city ?? 'all' }
    })
  )
}

export function resetFilters(): void {
  document.dispatchEvent(new CustomEvent('events:reset-filters'))
}

export function openPalette(): void {
  document.dispatchEvent(new CustomEvent('events:open-palette'))
}

export function openGoingTab(): void {
  document.dispatchEvent(new CustomEvent('events:open-going-tab'))
}

export function selectQuickFilter(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null
  if (!btn) return
  document.dispatchEvent(
    new CustomEvent('events:select-quick-filter', {
      detail: { savedOnly: btn.dataset.quickFilter === 'saved' }
    })
  )
}

export function selectFormat(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null
  if (!btn) return
  document.dispatchEvent(
    new CustomEvent('events:select-format', {
      detail: { format: btn.dataset.format ?? 'all' }
    })
  )
}

export function selectTopic(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null
  if (!btn) return
  document.dispatchEvent(
    new CustomEvent('events:select-topic', {
      detail: { topic: btn.dataset.topic ?? 'all' }
    })
  )
}

export function setWeekStart(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null
  if (!btn) return
  document.dispatchEvent(
    new CustomEvent('events:set-week-start', {
      detail: { weekStart: Number(btn.dataset.weekStart) }
    })
  )
}

export function setHourFormat(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null
  if (!btn) return
  document.dispatchEvent(
    new CustomEvent('events:set-hour-format', {
      detail: { hourFmt: btn.dataset.hourFmt === '12' ? '12' : '24' }
    })
  )
}

export function exportAllEvents(): void {
  document.dispatchEvent(new CustomEvent('events:export-all'))
}

export function toggleFreeOnly(ev: Event): void {
  const target = ev.currentTarget as HTMLInputElement | null
  if (!target) return
  document.dispatchEvent(
    new CustomEvent('events:toggle-free-only', {
      detail: { checked: target.checked }
    })
  )
}

export function toggleHidePast(ev: Event): void {
  const target = ev.currentTarget as HTMLInputElement | null
  if (!target) return
  document.dispatchEvent(
    new CustomEvent('events:toggle-hide-past', {
      detail: { checked: target.checked }
    })
  )
}

export function toggleHideFull(ev: Event): void {
  const target = ev.currentTarget as HTMLInputElement | null
  if (!target) return
  document.dispatchEvent(
    new CustomEvent('events:toggle-hide-full', {
      detail: { checked: target.checked }
    })
  )
}

export function togglePrefShowCard(ev: Event): void {
  const target = ev.currentTarget as HTMLInputElement | null
  if (!target) return
  document.dispatchEvent(
    new CustomEvent('events:pref-show-card', {
      detail: { checked: target.checked }
    })
  )
}

export function togglePrefShowCity(ev: Event): void {
  const target = ev.currentTarget as HTMLInputElement | null
  if (!target) return
  document.dispatchEvent(
    new CustomEvent('events:pref-show-city', {
      detail: { checked: target.checked }
    })
  )
}

export function togglePrefAnonQa(ev: Event): void {
  const target = ev.currentTarget as HTMLInputElement | null
  if (!target) return
  document.dispatchEvent(
    new CustomEvent('events:pref-anon-qa', {
      detail: { checked: target.checked }
    })
  )
}
