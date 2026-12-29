function openPalette(): void {
  const pal = document.getElementById('ev-palette')
  if (!pal) {
    return
  }

  pal.hidden = false
  const input = document.getElementById('ev-pal-input')
  if (input instanceof HTMLInputElement) {
    input.focus()
  }
}

function closePalette(): void {
  const pal = document.getElementById('ev-palette')
  if (pal) {
    pal.hidden = true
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
  if (palAction?.dataset.palAction === 'host') {
    closePalette()
    document.dispatchEvent(new CustomEvent('events:open-host'))
  }
}

export function filterPalette(): void {
  const input = document.getElementById('ev-pal-input')
  const q = input instanceof HTMLInputElement ? input.value.trim().toLowerCase() : ''
  const items = document.querySelectorAll<HTMLElement>('#ev-pal-list [data-pal-text]')

  for (const item of items) {
    const hay = item.dataset.palText ?? ''
    item.hidden = q.length > 0 && !hay.includes(q)
  }
}

export function setupCommandPalette(): () => void {
  const onOpen = () => openPalette()
  const onKeydown = (ev: KeyboardEvent) => {
    if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'k') {
      ev.preventDefault()
      openPalette()
      return
    }
    if (ev.key === 'Escape') {
      closePalette()
    }
  }

  document.addEventListener('events:open-palette', onOpen)
  document.addEventListener('keydown', onKeydown)

  return () => {
    document.removeEventListener('events:open-palette', onOpen)
    document.removeEventListener('keydown', onKeydown)
  }
}
