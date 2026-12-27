function showToast(message: string): void {
  document.dispatchEvent(
    new CustomEvent('shell:toast', { detail: { message } })
  )
}

export function toggleSpoiler(event: Event): void {
  const btn = event.currentTarget
  const hint = document.getElementById('hg-spoiler-active-hint')

  if (!(btn instanceof HTMLButtonElement)) {
    return
  }

  const next = btn.getAttribute('aria-pressed') !== 'true'
  btn.setAttribute('aria-pressed', String(next))

  if (hint) {
    hint.hidden = !next
  }
}

export function cancelReply(): void {
  const preview = document.getElementById('hg-reply-preview')

  if (preview) {
    preview.hidden = true
  }
}

export function openEmojiPicker(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLElement)) {
    return
  }

  document.dispatchEvent(
    new CustomEvent('hangouts:open-emoji', { detail: { anchor: btn } })
  )
}

export function submitChat(event: Event): void {
  event.preventDefault()
  const input = document.getElementById('hg-chat-input')
  const text = input instanceof HTMLInputElement ? input.value.trim() : ''

  if (!text) {
    return
  }

  const list = document.getElementById('hg-chat-messages')
  const template = document.getElementById('hg-chat-draft-template')

  if (template instanceof HTMLTemplateElement && list) {
    const clone = template.content.cloneNode(true)

    if (clone instanceof DocumentFragment) {
      const body = clone.querySelector('[data-draft-body]')

      if (body) {
        body.textContent = text
      }

      list.append(clone)
      list.scrollTop = list.scrollHeight
    }
  }

  const form = event.currentTarget

  if (form instanceof HTMLFormElement) {
    form.reset()
  }

  cancelReply()
  showToast('Sent to room chat')
}

export function votePoll(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLButtonElement)) {
    return
  }

  const container = btn.closest<HTMLElement>('[data-poll]')

  if (container) {
    for (const opt of container.querySelectorAll<HTMLButtonElement>('[data-vote-poll]')) {
      opt.setAttribute('aria-pressed', String(opt === btn))
    }
  }

  showToast('Vote recorded')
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
