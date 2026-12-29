export function closeModal(): void {
  const modal = document.getElementById('ch-new-channel-modal')
  if (modal) {
    modal.hidden = true
  }
}

export function setupCreateChannelDialog(): () => void {
  const onOpen = () => {
    const modal = document.getElementById('ch-new-channel-modal')
    const input = document.getElementById('ch-nc-name')
    if (modal) {
      modal.hidden = false
    }
    if (input instanceof HTMLInputElement) {
      input.focus()
    }
  }
  const onKeydown = (ev: KeyboardEvent) => {
    if (ev.key === 'Escape') {
      closeModal()
    }
  }
  document.addEventListener('chat:open-new-channel', onOpen)
  document.addEventListener('keydown', onKeydown)
  return () => {
    document.removeEventListener('chat:open-new-channel', onOpen)
    document.removeEventListener('keydown', onKeydown)
  }
}
