export function handleClick(ev: Event): void {
  document.dispatchEvent(new CustomEvent('blog:click', { detail: ev }))
}
