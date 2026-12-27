export function handleClick(ev: Event): void {
  document.dispatchEvent(new CustomEvent('events:click', { detail: ev }))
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
