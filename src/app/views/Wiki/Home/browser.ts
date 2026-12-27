export function handleClick(ev: Event): void {
  document.dispatchEvent(new CustomEvent('wiki:click', { detail: ev }))
}
