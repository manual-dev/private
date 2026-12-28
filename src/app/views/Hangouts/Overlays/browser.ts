import { showShellToast } from '../../Shell/browser.ts'

export function openYtModal(): void {
  const modal = document.getElementById('hg-yt-link-modal')

  if (modal) {
    modal.hidden = false
  }
}

export function openCreateRoomModal(): void {
  const modal = document.getElementById('hg-create-room-modal')

  if (modal) {
    modal.hidden = false
  }
}

export function openEmoji(anchor: HTMLElement): void {
  const pop = document.getElementById('hg-emoji-popover')

  if (!pop) {
    return
  }

  const rect = anchor.getBoundingClientRect()
  pop.style.top = `${Math.max(12, rect.top - 220)}px`
  pop.style.left = `${Math.min(window.innerWidth - 280, Math.max(12, rect.left))}px`
  pop.hidden = false
}

function filterPaletteByQuery(query: string): void {
  const list = document.getElementById('hg-palette-list')

  if (!list) {
    return
  }

  const q = query.trim().toLowerCase()

  for (const item of list.querySelectorAll<HTMLElement>('[data-pal-item]')) {
    item.hidden = Boolean(q && !(item.textContent?.toLowerCase().includes(q) ?? false))
  }
}

export function openPalette(): void {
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

export function closeModal(event: Event): void {
  const trigger = event.currentTarget

  if (!(trigger instanceof HTMLElement)) {
    return
  }

  const id = trigger.dataset.closeModal

  if (!id) {
    return
  }

  const modal = document.getElementById(id)

  if (modal) {
    modal.hidden = true
  }
}

export function pickEmoji(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLElement)) {
    return
  }

  const emoji = btn.dataset.pickEmoji ?? ''
  const input = document.getElementById('hg-chat-input')

  if (input instanceof HTMLInputElement && emoji) {
    input.value += emoji
    input.focus()
  }

  const pop = document.getElementById('hg-emoji-popover')

  if (pop) {
    pop.hidden = true
  }
}

export function selectEmojiCategory(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLElement)) {
    return
  }

  const cat = btn.dataset.emojiCat ?? ''

  for (const tab of document.querySelectorAll<HTMLElement>('[data-emoji-cat]')) {
    tab.dataset.active = String(tab === btn)
  }

  for (const cell of document.querySelectorAll<HTMLElement>('[data-emoji-item]')) {
    cell.hidden = Boolean(cat && cell.dataset.emojiGroup !== cat)
  }
}

export function pickPreset(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLElement)) {
    return
  }

  const url = btn.dataset.presetUrl ?? ''
  const input = document.getElementById('hg-yt-url-input')

  if (input instanceof HTMLInputElement && url) {
    input.value = url
  }
}

export function submitYtStream(event: Event): void {
  event.preventDefault()
  const modal = document.getElementById('hg-yt-link-modal')

  if (modal) {
    modal.hidden = true
  }

  showShellToast('Stream updated')
}

export function submitCreateRoom(event: Event): void {
  event.preventDefault()
  const nameInput = document.getElementById('hg-cr-name')
  const name = nameInput instanceof HTMLInputElement ? nameInput.value.trim() : ''

  if (!name) {
    return
  }

  const form = event.currentTarget

  if (form instanceof HTMLFormElement) {
    form.reset()
  }

  const modal = document.getElementById('hg-create-room-modal')

  if (modal) {
    modal.hidden = true
  }

  showShellToast(`Room drafted: ${name}`)
}

export function submitPoll(event: Event): void {
  event.preventDefault()
  const qInput = document.getElementById('hg-poll-q')
  const q = qInput instanceof HTMLInputElement ? qInput.value.trim() : ''

  if (!q) {
    return
  }

  const form = event.currentTarget

  if (form instanceof HTMLFormElement) {
    form.reset()
  }

  const modal = document.getElementById('hg-poll-modal')

  if (modal) {
    modal.hidden = true
  }

  showShellToast(`Poll posted: ${q}`)
}

export function filterPalette(event: Event): void {
  const input = event.currentTarget

  if (!(input instanceof HTMLInputElement)) {
    return
  }

  filterPaletteByQuery(input.value)
}

export function closePalette(): void {
  const palette = document.getElementById('hg-palette')

  if (palette) {
    palette.hidden = true
  }
}

export function togglePref(event: Event): void {
  const input = event.currentTarget

  if (!(input instanceof HTMLInputElement)) {
    return
  }

  const root = document.getElementById('hangouts')

  if (!root) {
    return
  }

  if (input.id === 'hg-pref-compact-chat') {
    root.dataset.compact = String(input.checked)
  }
}
