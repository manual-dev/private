import { showShellToast } from '../../Shell/browser.ts'

export function copyCurrentPostLink(): void {
  if (navigator.clipboard?.writeText) {
    void navigator.clipboard
      .writeText(window.location.href)
      .catch(() => {})
  }

  showShellToast('Article link copied')
}

export function openComposer(): void {
  document.dispatchEvent(new CustomEvent('blog:open-composer'))
}
