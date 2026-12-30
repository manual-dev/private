export function handleMenuKeydown(event: Event): void {
  if (!(event instanceof KeyboardEvent)) {
    return
  }

  const menu = event.currentTarget

  if (!(menu instanceof HTMLElement)) {
    return
  }

  const items = [
    ...menu.querySelectorAll<HTMLElement>(
      '[role="menuitem"]:not([disabled])'
    )
  ]

  if (items.length === 0) {
    return
  }

  const currentIndex = items.indexOf(
    document.activeElement as HTMLElement
  )

  if (event.key === 'ArrowDown') {
    event.preventDefault()
    items[(currentIndex + 1) % items.length]?.focus()
    return
  }

  if (event.key === 'ArrowUp') {
    event.preventDefault()
    items[(currentIndex - 1 + items.length) % items.length]?.focus()
    return
  }

  if (event.key === 'Home') {
    event.preventDefault()
    items[0]?.focus()
    return
  }

  if (event.key === 'End') {
    event.preventDefault()
    items[items.length - 1]?.focus()
  }
}
