import { copyText } from '../_internal/clipboard.ts'

export async function handleCodeCopy(event: Event): Promise<void> {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLButtonElement)) {
    return
  }

  const block = btn.closest('[data-code-block]')
  const code = block?.querySelector('code')?.textContent ?? ''
  const ok = await copyText(code)
  const label = btn.querySelector('[data-copy-label]')
  const status = block?.querySelector('[data-copy-status]')

  if (ok) {
    btn.dataset.copied = 'true'
    if (label) {
      label.textContent = 'Copied'
    }
    if (status) {
      status.textContent = 'Code copied to clipboard.'
    }

    globalThis.setTimeout(() => {
      delete btn.dataset.copied
      if (label) {
        label.textContent = 'Copy'
      }
      if (status) {
        status.textContent = ''
      }
    }, 1800)
  }
}
