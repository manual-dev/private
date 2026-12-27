export function handleClick(ev: Event): void {
  document.dispatchEvent(new CustomEvent('market:click', { detail: ev }))
}

export function resetFilters(): void {
  document.dispatchEvent(new CustomEvent('market:reset-filters'))
}
