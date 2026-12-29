export function setupEmojiPopover(): () => void {
  const onOpen = (ev: Event) => {
    const detail = (
      ev as CustomEvent<{
        top?: number
        left?: number
        insert?: boolean
        messageId?: string
      }>
    ).detail
    const pop = document.getElementById('ch-emoji-pop')
    if (!pop) {
      return
    }
    pop.dataset.mode = detail?.insert ? 'insert' : 'react'
    pop.dataset.messageId = detail?.messageId ?? ''
    if (typeof detail?.top === 'number') {
      pop.style.top = `${detail.top}px`
    }
    if (typeof detail?.left === 'number') {
      pop.style.left = `${detail.left}px`
    }
    pop.hidden = false
  }
  const onKeydown = (ev: KeyboardEvent) => {
    if (ev.key === 'Escape') {
      const pop = document.getElementById('ch-emoji-pop')
      if (pop && !pop.hidden) {
        pop.hidden = true
      }
    }
  }
  document.addEventListener('chat:open-emoji', onOpen)
  document.addEventListener('keydown', onKeydown)
  return () => {
    document.removeEventListener('chat:open-emoji', onOpen)
    document.removeEventListener('keydown', onKeydown)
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
