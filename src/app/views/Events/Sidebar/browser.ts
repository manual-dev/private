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

export function openPalette(): void {
  document.dispatchEvent(new CustomEvent('events:open-palette'))
}

export function openGoingTab(): void {
  document.dispatchEvent(new CustomEvent('events:open-going-tab'))
}
