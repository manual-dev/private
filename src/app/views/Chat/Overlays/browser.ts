let insertTarget = false

function showToast(message: string): void {
  document.dispatchEvent(
    new CustomEvent('shell:toast', { detail: { message } })
  )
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
    showToast(`Reacted with ${emoji}`)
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

  showToast(`Channel #${name} drafted`)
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

  showToast(`Poll posted: ${q}`)
}

export function setupOverlays(): () => void {
  const onOpenChannel = () => {
    const modal = document.getElementById('ch-new-channel-modal')
    const input = document.getElementById('ch-nc-name')

    if (modal) {
      modal.hidden = false
    }

    if (input instanceof HTMLInputElement) {
      input.focus()
    }
  }

  const onOpenPoll = () => {
    const modal = document.getElementById('ch-poll-modal')
    const input = document.getElementById('ch-pm-q')

    if (modal) {
      modal.hidden = false
    }

    if (input instanceof HTMLInputElement) {
      input.focus()
    }
  }

  const onOpenEmoji = (event: Event) => {
    const detail = (
      event as CustomEvent<{ anchor?: HTMLElement; insert?: boolean }>
    ).detail
    const pop = document.getElementById('ch-emoji-pop')

    if (!pop || !detail?.anchor) {
      return
    }

    insertTarget = Boolean(detail.insert)
    const rect = detail.anchor.getBoundingClientRect()
    pop.style.top = `${Math.max(12, rect.top - 220)}px`
    pop.style.left = `${Math.min(window.innerWidth - 280, Math.max(12, rect.left))}px`
    pop.hidden = false
  }

  const onOpenLightbox = (event: Event) => {
    const detail = (
      event as CustomEvent<{ src?: string; caption?: string }>
    ).detail
    const box = document.getElementById('ch-lightbox')
    const img = document.getElementById('ch-lb-img')
    const cap = document.getElementById('ch-lb-cap')

    if (!box || !(img instanceof HTMLImageElement) || !detail?.src) {
      return
    }

    img.src = detail.src
    img.hidden = false

    if (cap) {
      cap.textContent = detail.caption ?? ''
    }

    box.hidden = false
  }

  document.addEventListener('chat:open-new-channel', onOpenChannel)
  document.addEventListener('chat:open-poll', onOpenPoll)
  document.addEventListener('chat:open-emoji', onOpenEmoji)
  document.addEventListener('chat:open-lightbox', onOpenLightbox)

  return () => {
    document.removeEventListener('chat:open-new-channel', onOpenChannel)
    document.removeEventListener('chat:open-poll', onOpenPoll)
    document.removeEventListener('chat:open-emoji', onOpenEmoji)
    document.removeEventListener('chat:open-lightbox', onOpenLightbox)
  }
}
