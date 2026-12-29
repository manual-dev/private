import { showShellToast } from '../../Shell/browser.ts'
import {
  openEmoji,
  openLightbox as showLightbox
} from '../Overlays/browser.ts'

export function openEmojiPicker(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLElement)) {
    return
  }

  openEmoji(btn, false, btn.dataset.openEmojiFor ?? '')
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

  showLightbox(src, caption)
}

export function copyCode(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLButtonElement)) {
    return
  }

  const code =
    btn.closest('pre, [data-code-wrap]')?.querySelector('code')?.textContent ??
    ''

  if (navigator.clipboard?.writeText && code) {
    void navigator.clipboard.writeText(code).catch(() => {})
  }

  showShellToast('Snippet copied')
}

export function copyFileSummary(event: Event): void {
  const btn = event.currentTarget
  if (!(btn instanceof HTMLElement)) {
    return
  }
  const summary = btn.dataset.copyFile ?? ''
  if (navigator.clipboard?.writeText && summary) {
    void navigator.clipboard.writeText(summary).catch(() => {})
  }
  showShellToast('File summary copied')
}

export function quoteMessage(event: Event): void {
  const btn = event.currentTarget
  if (!(btn instanceof HTMLElement)) {
    return
  }
  const msg = btn.closest<HTMLElement>('[data-msg-id]')
  const text = msg?.querySelector('p')?.textContent?.trim() ?? ''
  const input = document.getElementById('ch-composer-input')
  if (input instanceof HTMLTextAreaElement && text) {
    const snippet = text.length > 90 ? `${text.slice(0, 90)}…` : text
    input.value = `> ${snippet}\n\n${input.value}`
    input.focus()
  }
}
