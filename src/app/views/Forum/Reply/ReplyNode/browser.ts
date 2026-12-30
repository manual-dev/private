import { showShellToast } from '../../../Shell/browser.ts'

const COPY_RESET_MS = 1400

export function toggleCollapse(event: Event): void {
  const trigger = event.currentTarget

  if (!(trigger instanceof HTMLElement)) {
    return
  }

  const node = trigger.closest<HTMLElement>('[data-node]')

  if (!node) {
    return
  }

  const isParentTrigger =
    trigger.hasAttribute('data-elbow') ||
    trigger.hasAttribute('data-trunk')
  const target = isParentTrigger
    ? (node.parentElement?.closest<HTMLElement>('[data-node]') ??
      node)
    : node

  target.dataset.collapsed =
    target.dataset.collapsed === 'true' ? 'false' : 'true'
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
