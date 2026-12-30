export function jumpToMessage(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLElement)) {
    return
  }

  const msgId = btn.dataset.jumpMsg

  if (!msgId) {
    return
  }

  const target = document.querySelector<HTMLElement>(
    `[data-msg-id="${msgId}"]`
  )
  target?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}
