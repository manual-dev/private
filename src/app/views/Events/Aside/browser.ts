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
    showToast(active ? 'RSVP saved: Going' : 'RSVP removed')
  }
}

export function closeDrawers(): void {
  document.dispatchEvent(new CustomEvent('window:close-drawers'))
}

export function openLightbox(ev: Event): void {
  const lbBtn = ev.currentTarget as HTMLElement | null

  if (!lbBtn) {
    return
  }

  const modal = document.getElementById('ev-lightbox')
  const img = document.getElementById('ev-lb-img')
  const cap = document.getElementById('ev-lb-cap')

  if (img instanceof HTMLImageElement) {
    img.src = lbBtn.dataset.lightboxSrc ?? ''
    img.alt = lbBtn.dataset.lightboxCap ?? ''
  }

  if (cap) {
    cap.textContent = lbBtn.dataset.lightboxCap ?? ''
  }

  if (modal) {
    modal.hidden = false
  }
}

export function selectAsideTab(ev: Event): void {
  const btn = ev.currentTarget as HTMLButtonElement | null

  if (!btn) {
    return
  }

  const tab = btn.dataset.asideTab === 'going' ? 'going' : 'event'
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-aside-tab]')

  for (const entry of buttons) {
    const active = entry.dataset.asideTab === tab
    entry.dataset.active = String(active)
    entry.setAttribute('aria-selected', String(active))
  }

  const eventPanel = document.getElementById('ev-panel-event')
  const goingPanel = document.getElementById('ev-panel-going')

  if (eventPanel) {
    eventPanel.hidden = tab !== 'event'
  }

  if (goingPanel) {
    goingPanel.hidden = tab !== 'going'
  }
}

export function handleChange(ev: Event): void {
  const target = ev.target

  if (target instanceof HTMLInputElement) {
    if (target.id === 'ev-rsvp-showcard') {
      showToast(target.checked ? 'Attendee card visible' : 'Attendee card hidden')
    } else if (target.id === 'ev-rsvp-plusone') {
      showToast(target.checked ? 'Added +1 guest' : 'Removed +1 guest')
    }
  }
}

export function handleInput(): void {}

export function handleSubmit(ev: Event): void {
  const form = (ev.target as Element | null)?.closest<HTMLFormElement>(
    '#ev-qa-form'
  )

  if (!form) {
    return
  }

  ev.preventDefault()
  form.reset()
  showToast('Question submitted to host')
}
