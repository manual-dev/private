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

export function openEmoji(
  anchor: HTMLElement,
  insert = false,
  messageId = ''
): void {
  const pop = document.getElementById('ch-emoji-pop')

  if (!pop) {
    return
  }

  pop.dataset.mode = insert ? 'insert' : 'react'
  pop.dataset.messageId = messageId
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
  const mode = pop?.dataset.mode ?? 'insert'
  const messageId = pop?.dataset.messageId ?? ''

  if (pop) {
    pop.hidden = true
  }

  if (mode === 'insert') {
    const input = document.getElementById('ch-composer-input')

    if (input instanceof HTMLTextAreaElement && emoji) {
      input.value += emoji
      input.focus()
    }
    return
  }

  if (!messageId || !emoji) {
    return
  }

  const form = document.getElementById('ch-react-form')
  const msgInput = document.getElementById('ch-react-message-id')
  const emojiInput = document.getElementById('ch-react-emoji')

  if (
    form instanceof HTMLFormElement &&
    msgInput instanceof HTMLInputElement &&
    emojiInput instanceof HTMLInputElement
  ) {
    msgInput.value = messageId
    emojiInput.value = emoji
    form.requestSubmit()
  }
}

export function closeLightbox(): void {
  const box = document.getElementById('ch-lightbox')

  if (box) {
    box.hidden = true
  }
}
