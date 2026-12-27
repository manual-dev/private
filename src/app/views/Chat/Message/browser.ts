function showToast(message: string): void {
  document.dispatchEvent(
    new CustomEvent('shell:toast', { detail: { message } })
  )
}

export function toggleReaction(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLButtonElement)) {
    return
  }

  const pressed = btn.getAttribute('aria-pressed') === 'true'
  const countEl = btn.querySelector('span')
  const count = Number(countEl?.textContent ?? '0') || 0

  btn.setAttribute('aria-pressed', String(!pressed))

  if (countEl) {
    countEl.textContent = String(pressed ? Math.max(0, count - 1) : count + 1)
  }
}

export function toggleSaved(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLButtonElement)) {
    return
  }

  const pressed = btn.getAttribute('aria-pressed') !== 'true'
  btn.setAttribute('aria-pressed', String(pressed))
  showToast(pressed ? 'Saved message' : 'Removed from saved')
}

export function togglePin(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLButtonElement)) {
    return
  }

  const pressed = btn.getAttribute('aria-pressed') !== 'true'
  btn.setAttribute('aria-pressed', String(pressed))
  showToast(pressed ? 'Pinned message' : 'Unpinned message')
}

export function openEmojiPicker(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLElement)) {
    return
  }

  document.dispatchEvent(
    new CustomEvent('chat:open-emoji', { detail: { anchor: btn } })
  )
}

export function openLightbox(event: Event): void {
  const el = event.currentTarget

  if (!(el instanceof HTMLElement)) {
    return
  }

  const src = el.dataset.src ?? el.querySelector('img')?.src ?? ''
  const caption = el.dataset.caption ?? el.querySelector('img')?.alt ?? ''

  if (!src) {
    return
  }

  document.dispatchEvent(
    new CustomEvent('chat:open-lightbox', { detail: { src, caption } })
  )
}

export function copyCode(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLButtonElement)) {
    return
  }

  const code = btn.closest('pre, [data-code-wrap]')?.querySelector('code')?.textContent ?? ''

  if (navigator.clipboard?.writeText && code) {
    void navigator.clipboard.writeText(code).catch(() => {})
  }

  showToast('Snippet copied')
}

export function votePoll(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLButtonElement)) {
    return
  }

  const poll = btn.closest<HTMLElement>('[data-poll]')

  if (!poll) {
    return
  }

  for (const opt of poll.querySelectorAll<HTMLButtonElement>('[data-option-id]')) {
    opt.setAttribute('aria-pressed', String(opt === btn))
  }

  showToast('Vote recorded')
}
