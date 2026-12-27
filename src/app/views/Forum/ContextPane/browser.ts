export function jumpToAnchor(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLElement)) {
    return
  }

  const anchorId = btn.dataset.jumpAnchor

  if (!anchorId) {
    return
  }

  const target = document.getElementById(anchorId)

  if (!target) {
    return
  }

  target.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
