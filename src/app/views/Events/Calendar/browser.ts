export function openHostModalForDate(ev: Event): void {
  const btn = ev.currentTarget instanceof HTMLElement
    ? ev.currentTarget
    : null
  const dateKey = btn?.dataset.hostDate ?? ''
  document.dispatchEvent(
    new CustomEvent('events:open-host', { detail: { dateKey } })
  )
}
