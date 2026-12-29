export function closePollModal(): void {
  const modal = document.getElementById('hg-poll-modal')
  if (modal) {
    modal.hidden = true
  }
}

export function setupCreatePollDialog(): () => void {
  const open = () => {
    const modal = document.getElementById('hg-poll-modal')
    if (modal) {
      modal.hidden = false
    }
  }
  const onKeydown = (ev: KeyboardEvent) => {
    if (ev.key === 'Escape') {
      closePollModal()
    }
  }

  document.addEventListener('hangouts:open-create-poll', open)
  document.addEventListener('keydown', onKeydown)
  return () => {
    document.removeEventListener('hangouts:open-create-poll', open)
    document.removeEventListener('keydown', onKeydown)
  }
}
