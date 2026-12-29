import { togglePlayer } from '../../Player/browser.ts'
import { toggleWindowZen } from '../../Window/browser.ts'

function filterPaletteInput(input: HTMLInputElement): void {
  const list = document.getElementById('fr-palette-list')

  if (!list) {
    return
  }

  const q = input.value.trim().toLowerCase()
  let first = true

  for (const item of list.querySelectorAll<HTMLElement>('[data-pal-item]')) {
    const matches = !q || (item.textContent?.toLowerCase().includes(q) ?? false)
    item.hidden = !matches

    if (matches && first) {
      item.dataset.selected = 'true'
      first = false
    } else {
      delete item.dataset.selected
    }
  }
}

export function openPalette(): void {
  const palette = document.getElementById('fr-palette')
  const input = document.getElementById('fr-palette-input')

  if (palette) {
    palette.hidden = false
  }

  if (input instanceof HTMLInputElement) {
    input.value = ''
    filterPaletteInput(input)
    input.focus()
  }
}

export function closePalette(): void {
  const palette = document.getElementById('fr-palette')

  if (palette) {
    palette.hidden = true
  }
}

export function filterPalette(event: Event): void {
  const input = event.currentTarget

  if (!(input instanceof HTMLInputElement)) {
    return
  }

  filterPaletteInput(input)
}

export function runPaletteAction(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLElement)) {
    return
  }

  const action = btn.dataset.palAction
  closePalette()

  if (action === 'new-thread') {
    document.dispatchEvent(new CustomEvent('forum:open-new-thread'))
    return
  }

  if (action === 'focus-mode') {
    const next = document.getElementById('window')?.dataset.zen !== 'true'
    toggleWindowZen(next)
    return
  }

  if (action === 'jump-solution') {
    document.dispatchEvent(new CustomEvent('forum:jump-solution'))
    return
  }

  if (action === 'toggle-player') {
    togglePlayer()
    return
  }

  if (action === 'themes') {
    const panel = document.getElementById('tp-panel')

    if (panel && typeof panel.togglePopover === 'function') {
      panel.togglePopover()
    }
  }
}

export function handleBackdropClick(event: Event): void {
  if (event.target === event.currentTarget) {
    closePalette()
  }
}

export function setupCommandPalette(): () => void {
  const onOpen = () => {
    openPalette()
  }

  const onKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      closePalette()
    }
  }

  document.addEventListener('forum:open-palette', onOpen)
  document.addEventListener('keydown', onKeydown)

  return () => {
    document.removeEventListener('forum:open-palette', onOpen)
    document.removeEventListener('keydown', onKeydown)
  }
}
