function toggleEl(id: string, force?: boolean): void {
  const el = document.getElementById(id)

  if (!el) {
    return
  }

  el.hidden = force !== undefined ? !force : !el.hidden
}

function closeAllOverlays(): void {
  for (const id of [
    'ev-event-modal',
    'ev-pass-modal',
    'ev-room-modal',
    'ev-lightbox',
    'ev-palette',
    'ev-member-pop'
  ]) {
    toggleEl(id, false)
  }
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

    document.dispatchEvent(
      new CustomEvent('shell:toast', {
        detail: { message: active ? 'RSVP saved: Going' : 'RSVP removed' }
      })
    )
  }
}

export function setupEvents(): () => void {
  const onOpenHost = () => toggleEl('ev-event-modal', true)
  const onOpenPalette = () => {
    toggleEl('ev-palette', true)
    const input = document.getElementById('ev-pal-input')

    if (input instanceof HTMLInputElement) {
      input.focus()
    }
  }
  const onOpenGoing = () => {
    const buttons = document.querySelectorAll<HTMLButtonElement>('[data-aside-tab]')

    for (const entry of buttons) {
      const active = entry.dataset.asideTab === 'going'
      entry.dataset.active = String(active)
      entry.setAttribute('aria-selected', String(active))
    }

    toggleEl('ev-panel-event', false)
    toggleEl('ev-panel-going', true)
  }
  const onKeydown = (event: KeyboardEvent) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      onOpenPalette()
      return
    }

    if (event.key === 'Escape') {
      closeAllOverlays()
    }
  }

  document.addEventListener('events:open-host-modal', onOpenHost)
  document.addEventListener('events:open-palette', onOpenPalette)
  document.addEventListener('events:open-going-tab', onOpenGoing)
  document.addEventListener('keydown', onKeydown)

  return () => {
    document.removeEventListener('events:open-host-modal', onOpenHost)
    document.removeEventListener('events:open-palette', onOpenPalette)
    document.removeEventListener('events:open-going-tab', onOpenGoing)
    document.removeEventListener('keydown', onKeydown)
  }
}
