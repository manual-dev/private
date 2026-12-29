export function closeStreamUrlModal(): void {
  const modal = document.getElementById('hg-yt-link-modal')
  if (modal) {
    modal.hidden = true
  }
}

export function pickPreset(event: Event): void {
  const btn = event.currentTarget
  if (!(btn instanceof HTMLElement)) {
    return
  }
  const url = btn.dataset.presetUrl ?? ''
  const input = document.getElementById('hg-yt-url-input')
  if (input instanceof HTMLInputElement && url) {
    input.value = url
  }
}

export function setupStreamUrlDialog(): () => void {
  const open = () => {
    const modal = document.getElementById('hg-yt-link-modal')
    if (modal) {
      modal.hidden = false
    }
  }
  const onKeydown = (ev: KeyboardEvent) => {
    if (ev.key === 'Escape') {
      closeStreamUrlModal()
    }
  }

  document.addEventListener('hangouts:open-stream-url', open)
  document.addEventListener('keydown', onKeydown)
  return () => {
    document.removeEventListener('hangouts:open-stream-url', open)
    document.removeEventListener('keydown', onKeydown)
  }
}
