export function navigateToggle(ev: Event): void {
  const input = ev.currentTarget
  if (!(input instanceof HTMLInputElement)) {
    return
  }

  const href = input.dataset.href
  if (href) {
    window.location.assign(href)
  }
}

export function submitPrefForm(ev: Event): void {
  const input = ev.currentTarget
  if (!(input instanceof HTMLInputElement)) {
    return
  }

  input.form?.requestSubmit()
}
