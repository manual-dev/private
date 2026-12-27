function showToast(message: string): void {
  document.dispatchEvent(
    new CustomEvent('shell:toast', { detail: { message } })
  )
}

export function voteQueue(event: Event): void {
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

export function votePoll(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLButtonElement)) {
    return
  }

  const container = btn.closest<HTMLElement>('[data-poll]')

  if (!container) {
    return
  }

  for (const opt of container.querySelectorAll<HTMLButtonElement>('[data-vote-poll]')) {
    opt.setAttribute('aria-pressed', String(opt === btn))
  }

  showToast('Vote recorded')
}

export function addQueueItem(event: Event): void {
  event.preventDefault()
  const urlInput = document.getElementById('hg-queue-url-input')
  const titleInput = document.getElementById('hg-queue-title-input')
  const url = urlInput instanceof HTMLInputElement ? urlInput.value.trim() : ''
  const title =
    titleInput instanceof HTMLInputElement ? titleInput.value.trim() : ''

  if (!url && !title) {
    return
  }

  const form = event.currentTarget

  if (form instanceof HTMLFormElement) {
    form.reset()
  }

  showToast(`Queued: ${title || url}`)
}

export function addMomentNote(event: Event): void {
  event.preventDefault()
  const input = document.getElementById('hg-stage-note-input')
  const text = input instanceof HTMLInputElement ? input.value.trim() : ''

  if (!text) {
    return
  }

  const form = event.currentTarget

  if (form instanceof HTMLFormElement) {
    form.reset()
  }

  showToast('Moment bookmarked')
}
