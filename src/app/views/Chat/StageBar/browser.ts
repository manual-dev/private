export function toggleSearchBar(event: Event): void {
  const btn = event.currentTarget
  const bar = document.getElementById('ch-insearch-bar')
  const input = document.getElementById('ch-insearch-input')

  if (!bar) {
    return
  }

  const show = bar.hidden
  bar.hidden = !show

  if (btn instanceof HTMLButtonElement) {
    btn.setAttribute('aria-pressed', String(show))
  }

  if (show && input instanceof HTMLInputElement) {
    input.focus()
  }
}

export function toggleMute(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLButtonElement)) {
    return
  }

  const muted = btn.getAttribute('aria-pressed') !== 'true'
  btn.setAttribute('aria-pressed', String(muted))
  const label = btn.querySelector('span')

  if (label) {
    label.textContent = muted ? 'Muted' : 'Mic on'
  }
}
