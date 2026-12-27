function showToast(message: string): void {
  document.dispatchEvent(
    new CustomEvent('shell:toast', { detail: { message } })
  )
}

export function handleClick(ev: Event): void {
  const target = ev.target

  if (!(target instanceof Element)) {
    return
  }

  const rsvpBtn = target.closest<HTMLButtonElement>('[data-quick-rsvp]')

  if (rsvpBtn) {
    const active = rsvpBtn.dataset.active !== 'true'
    rsvpBtn.dataset.active = String(active)
    const label = rsvpBtn.querySelector('span')

    if (label) {
      label.textContent = active ? 'Going' : 'RSVP going'
    }

    showToast(active ? 'RSVP saved: Going' : 'RSVP removed')
  }
}

export function resetFilters(): void {
  window.location.assign('/events')
}
