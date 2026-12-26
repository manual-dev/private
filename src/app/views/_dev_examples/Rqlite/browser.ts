export function fillInjectionPayload(): void {
  const input = document.getElementById(
    'rqlite-message'
  ) as HTMLInputElement | null

  if (!input) {
    return
  }

  input.value = "hello'); DROP TABLE database_examples; --"
  input.focus()
}

export function fillSampleMessage(event: Event): void {
  const button = event.currentTarget as HTMLButtonElement | null
  const input = document.getElementById(
    'rqlite-message'
  ) as HTMLInputElement | null
  const value = button?.dataset.sample ?? ''

  if (!input || !value) {
    return
  }

  input.value = value
  input.focus()
}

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
