import { togglePlayer } from '../../Player/browser.ts'
import { showShellToast } from '../../Shell/browser.ts'
import { toggleWindowZen } from '../../Window/browser.ts'
import { jumpToSolution } from '../browser.ts'

let activeReactionContainer: HTMLElement | null = null

function positionNear(popover: HTMLElement, anchor: HTMLElement): void {
  const rect = anchor.getBoundingClientRect()
  popover.style.top = `${Math.min(window.innerHeight - 60, rect.bottom + 8)}px`
  popover.style.left = `${Math.min(window.innerWidth - 260, Math.max(12, rect.left))}px`
}

export function openReactionPickerPopover(
  anchor: HTMLElement,
  container?: HTMLElement | null
): void {
  const popover = document.getElementById('fr-react-popover')

  if (!popover) {
    return
  }

  activeReactionContainer = container ?? null
  popover.hidden = false
  positionNear(popover, anchor)
}

export function openAltPopoverModal(anchor: HTMLElement, text: string): void {
  const popover = document.getElementById('fr-alt-popover')
  const textEl = document.getElementById('fr-alt-text')

  if (!popover) {
    return
  }

  if (textEl) {
    textEl.textContent = text
  }

  popover.hidden = false
  positionNear(popover, anchor)
}

export function openNewThreadModal(): void {
  const modal = document.getElementById('fr-new-thread-modal')
  const title = document.getElementById('fr-nt-title')

  if (modal) {
    modal.hidden = false
  }

  if (title instanceof HTMLInputElement) {
    title.focus()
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

export function closeAltPopover(): void {
  const el = document.getElementById('fr-alt-popover')

  if (el) {
    el.hidden = true
  }
}

export function closeReactionPopover(): void {
  const el = document.getElementById('fr-react-popover')

  if (el) {
    el.hidden = true
  }

  activeReactionContainer = null
}

export function pickEmoji(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLElement)) {
    return
  }

  const emoji = btn.dataset.pickEmoji

  if (!emoji) {
    return
  }

  if (activeReactionContainer) {
    const existing = Array.from(
      activeReactionContainer.querySelectorAll<HTMLButtonElement>(
        '[data-emoji]'
      )
    ).find((el) => el.dataset.emoji === emoji)

    if (existing) {
      existing.click()
    } else {
      showShellToast(`Reacted with ${emoji}`)
    }
  }

  closeReactionPopover()
}

export function closeNewThreadModal(): void {
  const modal = document.getElementById('fr-new-thread-modal')

  if (modal) {
    modal.hidden = true
  }
}

export function toggleCodeFields(): void {
  const fields = document.getElementById('fr-nt-code-fields')

  if (fields) {
    fields.hidden = !fields.hidden
  }
}

export function submitNewThread(event: Event): void {
  event.preventDefault()
  const titleInput = document.getElementById('fr-nt-title')
  const title =
    titleInput instanceof HTMLInputElement ? titleInput.value.trim() : ''

  if (!title) {
    return
  }

  const form = document.getElementById('fr-new-thread-form')

  if (form instanceof HTMLFormElement) {
    form.reset()
  }

  closeNewThreadModal()
  showShellToast(`Draft created: ${title}`)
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
    openNewThreadModal()
    return
  }

  if (action === 'focus-mode') {
    const next = document.getElementById('window')?.dataset.zen !== 'true'
    toggleWindowZen(next)
    showShellToast(next ? 'Focus mode on (F to exit)' : 'Focus mode off')
    return
  }

  if (action === 'jump-solution') {
    jumpToSolution()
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
    closeNewThreadModal()
    closePalette()
  }
}

export function setupOverlays(): () => void {
  const onDocClick = (event: Event) => {
    const target = event.target

    if (!(target instanceof Element)) {
      return
    }

    if (
      !target.closest('#fr-react-popover') &&
      !target.closest('[data-action="open-react-picker"]')
    ) {
      closeReactionPopover()
    }

    if (
      !target.closest('#fr-alt-popover') &&
      !target.closest('[data-action="open-alt"]')
    ) {
      closeAltPopover()
    }
  }

  document.addEventListener('click', onDocClick)

  return () => {
    document.removeEventListener('click', onDocClick)
  }
}
