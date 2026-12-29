import { showShellToast } from '../../Shell/browser.ts'

const COPY_RESET_MS = 1400

export function copyThreadLink(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLButtonElement)) {
    return
  }

  const href = window.location.href

  if (navigator.clipboard?.writeText) {
    void navigator.clipboard.writeText(href).catch(() => {})
  }

  btn.dataset.copied = 'true'
  showShellToast('Thread link copied')

  window.setTimeout(() => {
    delete btn.dataset.copied
  }, COPY_RESET_MS)
}

export function triggerNewThread(): void {
  document.dispatchEvent(new CustomEvent('forum:open-new-thread'))
}

export function triggerJumpToSolution(): void {
  document.dispatchEvent(new CustomEvent('forum:jump-solution'))
}
