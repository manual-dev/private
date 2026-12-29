export function jumpToSec(event: Event): void {
  event.stopPropagation()
  const btn = event.currentTarget
  if (!(btn instanceof HTMLElement)) {
    return
  }
  const sec = Number(btn.dataset.jumpSec ?? '0') || 0
  document.dispatchEvent(
    new CustomEvent('hangouts:seek-sec', { detail: { sec } })
  )
}
