import { showShellToast } from '../../../Shell/browser.ts'

const COPY_RESET_MS = 1400

export function openAltPopover(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLElement)) {
    return
  }

  document.dispatchEvent(
    new CustomEvent('forum:open-alt-popover', {
      detail: { anchor: btn, text: btn.dataset.alt ?? '' }
    })
  )
}

export function copyCode(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLButtonElement)) {
    return
  }

  const wrap = btn.closest('[data-code-wrap]')
  const code = wrap?.querySelector('code')?.textContent ?? ''

  if (navigator.clipboard?.writeText && code) {
    void navigator.clipboard.writeText(code).catch(() => {})
  }

  const prev = btn.textContent
  btn.textContent = 'Copied'
  showShellToast('Snippet copied')

  window.setTimeout(() => {
    btn.textContent = prev || 'Copy'
  }, COPY_RESET_MS)
}
