import { showShellToast } from '../../Shell/browser.ts'
import {
  openEmoji,
  openLightbox as showLightbox
} from '../Overlays/browser.ts'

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
  showShellToast(pressed ? 'Saved message' : 'Removed from saved')
}

export function togglePin(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLButtonElement)) {
    return
  }

  const pressed = btn.getAttribute('aria-pressed') !== 'true'
  btn.setAttribute('aria-pressed', String(pressed))
  showShellToast(pressed ? 'Pinned message' : 'Unpinned message')
}

export function openEmojiPicker(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLElement)) {
    return
  }

  openEmoji(btn)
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

  const code = btn.closest('pre, [data-code-wrap]')?.querySelector('code')?.textContent ?? ''

  if (navigator.clipboard?.writeText && code) {
    void navigator.clipboard.writeText(code).catch(() => {})
  }

  showShellToast('Snippet copied')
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

  showShellToast('Vote recorded')
}
