import { showShellToast } from '../../Shell/browser.ts'

let insertTarget = false

export function openNewChannel(): void {
  const modal = document.getElementById('ch-new-channel-modal')
  const input = document.getElementById('ch-nc-name')

  if (modal) {
    modal.hidden = false
  }

  if (input instanceof HTMLInputElement) {
    input.focus()
  }
}

export function openPoll(): void {
  const modal = document.getElementById('ch-poll-modal')
  const input = document.getElementById('ch-pm-q')

  if (modal) {
    modal.hidden = false
  }

  if (input instanceof HTMLInputElement) {
    input.focus()
  }
}

export function openEmoji(anchor: HTMLElement, insert = false): void {
  const pop = document.getElementById('ch-emoji-pop')

  if (!pop) {
    return
  }

  insertTarget = insert
  const rect = anchor.getBoundingClientRect()
  pop.style.top = `${Math.max(12, rect.top - 220)}px`
  pop.style.left = `${Math.min(window.innerWidth - 280, Math.max(12, rect.left))}px`
  pop.hidden = false
}

export function openLightbox(src: string, caption = ''): void {
  const box = document.getElementById('ch-lightbox')
  const img = document.getElementById('ch-lb-img')
  const cap = document.getElementById('ch-lb-cap')

  if (!box || !(img instanceof HTMLImageElement) || !src) {
    return
  }

  img.src = src
  img.hidden = false

  if (cap) {
    cap.textContent = caption
  }

  box.hidden = false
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
  const pop = document.getElementById('ch-emoji-pop')

  if (pop) {
    pop.hidden = true
  }

  if (insertTarget) {
    const input = document.getElementById('ch-composer-input')

    if (input instanceof HTMLTextAreaElement) {
      input.value += emoji
      input.focus()
    }
  } else if (emoji) {
    showShellToast(`Reacted with ${emoji}`)
  }

  insertTarget = false
}

export function closeLightbox(): void {
  const box = document.getElementById('ch-lightbox')

  if (box) {
    box.hidden = true
  }
}

export function submitNewChannel(event: Event): void {
  event.preventDefault()
  const input = document.getElementById('ch-nc-name')
  const name = input instanceof HTMLInputElement ? input.value.trim() : ''

  if (!name) {
    return
  }

  const form = event.currentTarget

  if (form instanceof HTMLFormElement) {
    form.reset()
  }

  const modal = document.getElementById('ch-new-channel-modal')

  if (modal) {
    modal.hidden = true
  }

  showShellToast(`Channel #${name} drafted`)
}

export function submitPoll(event: Event): void {
  event.preventDefault()
  const qInput = document.getElementById('ch-pm-q')
  const q = qInput instanceof HTMLInputElement ? qInput.value.trim() : ''

  if (!q) {
    return
  }

  const form = event.currentTarget

  if (form instanceof HTMLFormElement) {
    form.reset()
  }

  const modal = document.getElementById('ch-poll-modal')

  if (modal) {
    modal.hidden = true
  }

  showShellToast(`Poll posted: ${q}`)
}
