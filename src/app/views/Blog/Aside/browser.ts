export function closeDrawers(): void {
  document.dispatchEvent(new CustomEvent('window:close-drawers'))
}

export function handleClick(ev: Event): void {
  document.dispatchEvent(new CustomEvent('blog:click', { detail: ev }))
}
