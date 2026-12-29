export function closeDrawer(): void {
  const drawer = document.getElementById('mk-bag-drawer')
  if (drawer) {
    drawer.hidden = true
  }
}

export function dismissDrawer(ev: Event): void {
  if (ev.target === ev.currentTarget && ev.currentTarget instanceof HTMLElement) {
    ev.currentTarget.hidden = true
  }
}

export function setupBagDrawer(): () => void {
  const onOpen = () => {
    const drawer = document.getElementById('mk-bag-drawer')
    if (drawer) {
      drawer.hidden = false
    }
  }

  const onKeydown = (ev: KeyboardEvent) => {
    if (ev.key === 'Escape') {
      closeDrawer()
    }
  }

  document.addEventListener('marketplace:open-bag', onOpen)
  document.addEventListener('keydown', onKeydown)

  return () => {
    document.removeEventListener('marketplace:open-bag', onOpen)
    document.removeEventListener('keydown', onKeydown)
  }
}
