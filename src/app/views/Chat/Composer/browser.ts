export function openPollModal(): void {
  document.dispatchEvent(new CustomEvent('chat:open-poll'))
}

export function handleComposerKeydown(event: Event): void {
  if (!(event instanceof KeyboardEvent)) {
    return
  }

  if (event.key !== 'Enter' || event.shiftKey) {
    return
  }

  event.preventDefault()
  const input = event.currentTarget
  if (!(input instanceof HTMLTextAreaElement)) {
    return
  }

  const text = input.value.trim()
  if (!text) {
    return
  }

  if (text === '/poll') {
    input.value = ''
    openPollModal()
    return
  }

  input.form?.requestSubmit()
}

export function insertCode(): void {
  const input = document.getElementById('ch-composer-input')

  if (!(input instanceof HTMLTextAreaElement)) {
    return
  }

  input.value = `${input.value}\`code\``
  input.focus()
}

export function toggleDecisionMode(event: Event): void {
  const btn = event.currentTarget
  const bar = document.getElementById('ch-draft-bar')
  const label = document.getElementById('ch-draft-label')
  const hidden = document.getElementById('ch-composer-decision')

  if (!(btn instanceof HTMLButtonElement)) {
    return
  }

  const active = btn.getAttribute('aria-pressed') !== 'true'
  btn.setAttribute('aria-pressed', String(active))

  if (hidden instanceof HTMLInputElement) {
    hidden.value = String(active)
  }

  if (bar) {
    bar.hidden = !active
  }

  if (label) {
    label.textContent = active
      ? 'Decision mode: next message is pinned'
      : ''
  }
}

export function cancelDraftMode(): void {
  const btn = document.getElementById('ch-tool-decision')
  const bar = document.getElementById('ch-draft-bar')
  const hidden = document.getElementById('ch-composer-decision')

  if (btn instanceof HTMLButtonElement) {
    btn.setAttribute('aria-pressed', 'false')
  }

  if (hidden instanceof HTMLInputElement) {
    hidden.value = 'false'
  }

  if (bar) {
    bar.hidden = true
  }
}

export function openEmojiPicker(event: Event): void {
  const btn = event.currentTarget
  if (!(btn instanceof HTMLElement)) {
    return
  }
  const rect = btn.getBoundingClientRect()
  const top = Math.max(12, rect.top - 220)
  const left = Math.min(
    window.innerWidth - 280,
    Math.max(12, rect.left)
  )
  document.dispatchEvent(
    new CustomEvent('chat:open-emoji', {
      detail: { top, left, insert: true, messageId: '' }
    })
  )
}

export function toggleMediaAttachment(event: Event): void {
  const btn = event.currentTarget
  const row = document.getElementById('ch-media-row')
  const urlInput = document.getElementById('ch-media-url')

  if (!row) {
    return
  }

  const show = row.hidden
  row.hidden = !show
  if (btn instanceof HTMLButtonElement) {
    btn.setAttribute('aria-pressed', String(show))
  }
  if (show && urlInput instanceof HTMLInputElement) {
    urlInput.focus()
  }
}
