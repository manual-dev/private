function showToast(message: string): void {
  document.dispatchEvent(
    new CustomEvent('shell:toast', { detail: { message } })
  )
}

function togglePressed(id: string, onLabel: string, offLabel: string): void {
  const btn = document.getElementById(id)

  if (!btn) {
    return
  }

  const next = btn.getAttribute('aria-pressed') !== 'true'
  btn.setAttribute('aria-pressed', String(next))
  btn.dataset.active = String(next)
  const label = btn.querySelector('span')

  if (label) {
    label.textContent = next ? onLabel : offLabel
  }
}

export function handleClick(ev: Event): void {
  const target = ev.target

  if (!(target instanceof Element)) {
    return
  }

  const palLink = target.closest<HTMLAnchorElement>('[data-pal-link]')

  if (palLink) {
    const pal = document.getElementById('ev-palette')

    if (pal) {
      pal.hidden = true
    }

    return
  }

  const palAction = target.closest<HTMLButtonElement>('[data-pal-action]')

  if (palAction?.dataset.palAction === 'host') {
    const pal = document.getElementById('ev-palette')
    const modal = document.getElementById('ev-event-modal')

    if (pal) {
      pal.hidden = true
    }

    if (modal) {
      modal.hidden = false
    }
  }
}

export function closeModal(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null
  const id = btn?.dataset.closeModal
  const modal = id ? document.getElementById(id) : null

  if (modal) {
    modal.hidden = true
  }
}

export function dismissModal(ev: Event): void {
  if (ev.target === ev.currentTarget && ev.currentTarget instanceof HTMLElement) {
    ev.currentTarget.hidden = true
  }
}

export function copyPassCode(): void {
  const code = document.getElementById('ev-pass-code')?.textContent?.trim() ?? ''

  if (code && navigator.clipboard?.writeText) {
    void navigator.clipboard.writeText(code).catch(() => {})
  }

  showToast('Pass code copied')
}

export function downloadPass(): void {
  showToast('Check-in SVG downloaded')
}

export function toggleRoomMic(): void {
  togglePressed('ev-room-mic-btn', 'Mic on', 'Mic off')
}

export function toggleRoomCam(): void {
  togglePressed('ev-room-cam-btn', 'Cam on', 'Cam off')
}

export function toggleRoomAudio(): void {
  togglePressed('ev-room-audio-btn', 'Audio-only', 'Video + audio')
}

export function toggleRoomCaptions(): void {
  togglePressed('ev-room-cap-btn', 'Captions on', 'Captions off')
}

export function enterRoom(): void {
  const modal = document.getElementById('ev-room-modal')

  if (modal) {
    modal.hidden = true
  }

  showToast('Joined room (preview mode)')
}

export function selectNewEventFormat(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null

  if (!btn) {
    return
  }

  const format = btn.dataset.neFormat ?? 'virtual'
  const options = document.querySelectorAll<HTMLButtonElement>('[data-ne-format]')

  for (const entry of options) {
    entry.dataset.active = entry.dataset.neFormat === format ? 'true' : 'false'
  }

  const virtualFields = document.getElementById('ev-ne-virtual-fields')
  const physicalFields = document.getElementById('ev-ne-physical-fields')

  if (virtualFields) {
    virtualFields.hidden = format === 'physical'
  }

  if (physicalFields) {
    physicalFields.hidden = format === 'virtual'
  }
}

export function filterPalette(): void {
  const input = document.getElementById('ev-pal-input')
  const q =
    input instanceof HTMLInputElement ? input.value.trim().toLowerCase() : ''
  const items = document.querySelectorAll<HTMLElement>('#ev-pal-list [data-pal-text]')

  for (const item of items) {
    const hay = item.dataset.palText ?? ''
    item.hidden = q.length > 0 && !hay.includes(q)
  }
}

export function submitEventForm(ev: Event): void {
  ev.preventDefault()
  const form = document.getElementById('ev-event-form')

  if (form instanceof HTMLFormElement) {
    form.reset()
  }

  const modal = document.getElementById('ev-event-modal')

  if (modal) {
    modal.hidden = true
  }

  showToast('Event draft saved')
}
