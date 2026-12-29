function filterPaletteByQuery(query: string): void {
  const list = document.getElementById('hg-palette-list')
  if (!list) {
    return
  }
  const q = query.trim().toLowerCase()
  for (const item of list.querySelectorAll<HTMLElement>('[data-pal-item]')) {
    item.hidden = Boolean(
      q && !(item.textContent?.toLowerCase().includes(q) ?? false)
    )
  }
}

export function filterPalette(event: Event): void {
  const input = event.currentTarget
  if (input instanceof HTMLInputElement) {
    filterPaletteByQuery(input.value)
  }
}

export function closePalette(): void {
  const palette = document.getElementById('hg-palette')
  if (palette) {
    palette.hidden = true
  }
}

export function setupCommandPalette(): () => void {
  const open = () => {
    const palette = document.getElementById('hg-palette')
    const input = document.getElementById('hg-palette-input')
    if (palette) {
      palette.hidden = false
    }
    if (input instanceof HTMLInputElement) {
      input.value = ''
      filterPaletteByQuery('')
      input.focus()
    }
  }
  const onKeydown = (ev: KeyboardEvent) => {
    if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'k') {
      ev.preventDefault()
      open()
      return
    }
    if (ev.key === 'Escape') {
      closePalette()
    }
  }

  document.addEventListener('hangouts:open-palette', open)
  document.addEventListener('keydown', onKeydown)
  return () => {
    document.removeEventListener('hangouts:open-palette', open)
    document.removeEventListener('keydown', onKeydown)
  }
}
