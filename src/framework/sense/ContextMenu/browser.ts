export function openContextMenu(event: Event): void {
  const trigger = event.currentTarget

  if (!(trigger instanceof HTMLElement)) {
    return
  }

  const menuId = trigger.dataset.contextMenuId
  const menu = menuId ? document.getElementById(menuId) : null

  if (!menu) {
    return
  }

  event.preventDefault()

  if (typeof menu.showPopover === 'function') {
    if (menu.matches(':popover-open')) {
      menu.hidePopover()
    }
    menu.showPopover({ source: trigger })
  }

  const firstItem = menu.querySelector<HTMLElement>(
    '[role="menuitem"]:not([disabled])'
  )
  firstItem?.focus()
}

export function handleContextMenuKeydown(event: Event): void {
  if (!(event instanceof KeyboardEvent)) {
    return
  }

  const target = event.currentTarget

  if (!(target instanceof HTMLElement)) {
    return
  }

  if (target.dataset.contextMenuId) {
    if (
      (event.shiftKey && event.key === 'F10') ||
      event.key === 'ContextMenu'
    ) {
      openContextMenu(event)
    }
    return
  }

  const items = [
    ...target.querySelectorAll<HTMLElement>(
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
