import { openEmoji } from '../Overlays/browser.ts'

export function toggleSpoiler(event: Event): void {
  const btn = event.currentTarget
  const hint = document.getElementById('hg-spoiler-active-hint')
  const hidden = document.getElementById('hg-chat-spoiler')

  if (!(btn instanceof HTMLButtonElement)) {
    return
  }

  const next = btn.getAttribute('aria-pressed') !== 'true'
  btn.setAttribute('aria-pressed', String(next))

  if (hidden instanceof HTMLInputElement) {
    hidden.value = String(next)
  }

  if (hint) {
    hint.hidden = !next
  }
}

export function revealSpoiler(event: Event): void {
  const btn = event.currentTarget
  if (btn instanceof HTMLElement) {
    btn.dataset.spoiler = 'revealed'
  }
}

export function replyToMessage(event: Event): void {
  const btn = event.currentTarget
  if (!(btn instanceof HTMLElement)) {
    return
  }
  const msgId = btn.dataset.replyMsg ?? ''
  const preview = document.getElementById('hg-reply-preview')
  const previewText = document.getElementById('hg-reply-preview-text')
  const replyInput = document.getElementById('hg-chat-reply-to')
  const chatInput = document.getElementById('hg-chat-input')
  const article = btn.closest('article')
  const author = article?.querySelector('[data-open-member]')?.textContent?.trim() ?? 'member'
  if (replyInput instanceof HTMLInputElement) {
    replyInput.value = msgId
  }
  if (previewText) {
    previewText.textContent = `Replying to ${author}`
  }
  if (preview) {
    preview.hidden = false
  }
  if (chatInput instanceof HTMLInputElement) {
    chatInput.focus()
  }
}

export function cancelReply(): void {
  const preview = document.getElementById('hg-reply-preview')
  const replyInput = document.getElementById('hg-chat-reply-to')

  if (preview) {
    preview.hidden = true
  }
  if (replyInput instanceof HTMLInputElement) {
    replyInput.value = ''
  }
}

export function openEmojiPicker(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLElement)) {
    return
  }

  openEmoji(btn)
}
