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
    menu.showPopover()
  }
}
