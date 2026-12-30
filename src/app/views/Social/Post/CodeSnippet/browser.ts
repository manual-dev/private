export function copyCodeSnippet(ev: Event): void {
  const btn = ev.currentTarget
  if (!(btn instanceof HTMLButtonElement)) {
    return
  }
  const code =
    btn.closest('div')?.parentElement?.querySelector('code')
      ?.textContent ?? ''

  if (code && navigator.clipboard?.writeText) {
    void navigator.clipboard.writeText(code).catch(() => {})
  }

  const label = btn.querySelector('[data-copy-label]')
  if (label) {
    label.textContent = 'Copied'
    setTimeout(() => {
      label.textContent = 'Copy'
    }, 1500)
  }
}
