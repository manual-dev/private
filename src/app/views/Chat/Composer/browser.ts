function showToast(message: string): void {
  document.dispatchEvent(
    new CustomEvent('shell:toast', { detail: { message } })
  )
}

export function sendMessage(): void {
  const input = document.getElementById('ch-composer-input')

  if (!(input instanceof HTMLTextAreaElement)) {
    return
  }

  const text = input.value.trim()

  if (!text) {
    return
  }

  if (text === '/poll') {
    input.value = ''
    document.dispatchEvent(new CustomEvent('chat:open-poll'))
    return
  }

  const stream = document.getElementById('ch-msg-stream')
  const template = document.getElementById('ch-msg-draft-template')

  if (template instanceof HTMLTemplateElement && stream) {
    const clone = template.content.cloneNode(true)

    if (clone instanceof DocumentFragment) {
      const body = clone.querySelector('[data-draft-body]')

      if (body) {
        body.textContent = text
      }

      stream.append(clone)
      stream.scrollTop = stream.scrollHeight
    }
  }

  input.value = ''
  showToast('Message sent')
}

export function handleComposerKeydown(event: Event): void {
  if (!(event instanceof KeyboardEvent)) {
    return
  }

  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault()
    sendMessage()
  }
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

  if (!(btn instanceof HTMLButtonElement)) {
    return
  }

  const active = btn.getAttribute('aria-pressed') !== 'true'
  btn.setAttribute('aria-pressed', String(active))

  if (bar) {
    bar.hidden = !active
  }

  if (label) {
    label.textContent = active ? 'Decision mode: next message is pinned' : ''
  }
}

export function cancelDraftMode(): void {
  const btn = document.getElementById('ch-tool-decision')
  const bar = document.getElementById('ch-draft-bar')

  if (btn instanceof HTMLButtonElement) {
    btn.setAttribute('aria-pressed', 'false')
  }

  if (bar) {
    bar.hidden = true
  }
}

export function openPollModal(): void {
  document.dispatchEvent(new CustomEvent('chat:open-poll'))
}

export function openEmojiPicker(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLElement)) {
    return
  }

  document.dispatchEvent(
    new CustomEvent('chat:open-emoji', { detail: { anchor: btn, insert: true } })
  )
}

export function attachSamplePhoto(): void {
  showToast('Sample studio frame attached')
}
