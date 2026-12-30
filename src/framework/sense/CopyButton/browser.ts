import { copyText } from '../_internal/clipboard.ts'

export async function handleCopyClick(event: Event): Promise<void> {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLButtonElement)) {
    return
  }

  const value = btn.dataset.copyValue ?? ''
  const defaultLabel = btn.dataset.copyLabel ?? 'Copy'
  const copiedLabel = btn.dataset.copiedLabel ?? 'Copied'
  const ok = await copyText(value)
  const textEl = btn.querySelector('[data-label]')
  const statusEl = btn.parentElement?.querySelector(
    '[data-copy-status]'
  )

  if (ok) {
    btn.dataset.copied = 'true'
    if (textEl) {
      textEl.textContent = copiedLabel
    }
    if (statusEl) {
      statusEl.textContent = `${copiedLabel}.`
    }

    globalThis.setTimeout(() => {
      delete btn.dataset.copied
      if (textEl) {
        textEl.textContent = defaultLabel
      }
      if (statusEl) {
        statusEl.textContent = ''
      }
    }, 1800)
  }
}
