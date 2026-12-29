export function handleToggleClick(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLButtonElement)) {
    return
  }

  const next = btn.getAttribute('aria-pressed') !== 'true'
  btn.setAttribute('aria-pressed', String(next))
}
