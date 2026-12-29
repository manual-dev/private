export function closeModal(): void {
  const modal = document.getElementById('ch-poll-modal')
  if (modal) {
    modal.hidden = true
  }
}

export function setupCreatePollDialog(): () => void {
  const onOpen = () => {
    const modal = document.getElementById('ch-poll-modal')
    const input = document.getElementById('ch-pm-q')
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
  document.addEventListener('chat:open-poll', onOpen)
  document.addEventListener('keydown', onKeydown)
  return () => {
    document.removeEventListener('chat:open-poll', onOpen)
    document.removeEventListener('keydown', onKeydown)
  }
}
