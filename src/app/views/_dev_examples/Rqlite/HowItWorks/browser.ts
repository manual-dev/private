export async function copyCode(event: Event): Promise<void> {
  const button = event.currentTarget as HTMLButtonElement | null
  const card = button?.closest('[data-code-card]')
  const code = card?.querySelector('code')?.textContent

  if (!button || !code || !navigator.clipboard) {
    return
  }

  const original = button.textContent ?? 'Copy'

  await navigator.clipboard.writeText(code)
  button.textContent = 'Copied'

  setTimeout(() => {
    button.textContent = original
  }, 1400)
}
