export function handleClick(ev: Event): void {
  document.dispatchEvent(new CustomEvent('events:click', { detail: ev }))
}

export function closeModal(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null
  const id = btn?.dataset.closeModal
  if (!id) return
  document.dispatchEvent(
    new CustomEvent('events:close-modal', { detail: { id } })
  )
}

export function dismissModal(ev: Event): void {
  if (ev.target === ev.currentTarget) {
    ;(ev.currentTarget as HTMLElement).hidden = true
  }
}

export function copyPassCode(): void {
  document.dispatchEvent(new CustomEvent('events:copy-pass-code'))
}

export function downloadPass(): void {
  document.dispatchEvent(new CustomEvent('events:download-pass'))
}

export function toggleRoomMic(): void {
  document.dispatchEvent(new CustomEvent('events:toggle-room-mic'))
}

export function toggleRoomCam(): void {
  document.dispatchEvent(new CustomEvent('events:toggle-room-cam'))
}

export function toggleRoomAudio(): void {
  document.dispatchEvent(new CustomEvent('events:toggle-room-audio'))
}

export function toggleRoomCaptions(): void {
  document.dispatchEvent(new CustomEvent('events:toggle-room-captions'))
}

export function enterRoom(): void {
  document.dispatchEvent(new CustomEvent('events:enter-room'))
}

export function selectNewEventFormat(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null
  if (!btn) return
  document.dispatchEvent(
    new CustomEvent('events:select-ne-format', {
      detail: { format: btn.dataset.neFormat ?? 'virtual' }
    })
  )
}

export function filterPalette(): void {
  document.dispatchEvent(new CustomEvent('events:filter-palette'))
}

export function submitEventForm(ev: Event): void {
  ev.preventDefault()
  document.dispatchEvent(new CustomEvent('events:submit-event-form'))
}
