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
