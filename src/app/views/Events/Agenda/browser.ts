export function handleClick(ev: Event): void {
  document.dispatchEvent(new CustomEvent('events:click', { detail: ev }))
}

export function resetFilters(): void {
  document.dispatchEvent(new CustomEvent('events:reset-filters'))
}
