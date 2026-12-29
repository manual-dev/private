function closePalette(): void {
  const palette = document.getElementById('mk-palette')
  if (palette) {
    palette.hidden = true
  }
}

export function dismissPalette(ev: Event): void {
  if (ev.target === ev.currentTarget && ev.currentTarget instanceof HTMLElement) {
    ev.currentTarget.hidden = true
  }
}

export function handleClick(ev: Event): void {
  const target = ev.target
  if (!(target instanceof Element)) {
    return
  }

  const palLink = target.closest<HTMLAnchorElement>('[data-pal-link]')
  if (palLink) {
    closePalette()
    return
  }

  const palAction = target.closest<HTMLButtonElement>('[data-pal-action]')
  if (!palAction) {
    return
  }

  closePalette()
  if (palAction.dataset.palAction === 'post') {
    document.dispatchEvent(new CustomEvent('marketplace:open-sell'))
  } else if (palAction.dataset.palAction === 'bag') {
    document.dispatchEvent(new CustomEvent('marketplace:open-bag'))
  }
}

export function filterPalette(): void {
  const input = document.getElementById('mk-pal-input')
  const q =
    input instanceof HTMLInputElement ? input.value.trim().toLowerCase() : ''
  const items = document.querySelectorAll<HTMLElement>(
    '#mk-pal-list [data-pal-text]'
  )

  for (const item of items) {
    const hay = item.dataset.palText ?? ''
    item.hidden = q.length > 0 && !hay.includes(q)
  }
}

export function setupCommandPalette(): () => void {
  const onOpen = () => {
    const palette = document.getElementById('mk-palette')
    if (palette) {
      palette.hidden = false
    }
  }

  const onKeydown = (ev: KeyboardEvent) => {
    if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'k') {
      ev.preventDefault()
      onOpen()
      return
    }
    if (ev.key === 'Escape') {
      closePalette()
    }
  }

  document.addEventListener('marketplace:open-palette', onOpen)
  document.addEventListener('keydown', onKeydown)

  return () => {
    document.removeEventListener('marketplace:open-palette', onOpen)
    document.removeEventListener('keydown', onKeydown)
  }
}
