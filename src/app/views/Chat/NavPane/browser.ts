export function submitPresenceForm(event: Event): void {
  const select = event.currentTarget
  if (select instanceof HTMLSelectElement && select.form) {
    select.form.requestSubmit()
  }
}
