export function closeCreateRoomModal(): void {
  const modal = document.getElementById('hg-create-room-modal')
  if (modal) {
    modal.hidden = true
  }
}

export function setupCreateRoomDialog(): () => void {
  const open = () => {
    const modal = document.getElementById('hg-create-room-modal')
    if (modal) {
      modal.hidden = false
    }
  }
  const onKeydown = (ev: KeyboardEvent) => {
    if (ev.key === 'Escape') {
      closeCreateRoomModal()
    }
  }

  document.addEventListener('hangouts:open-create-room', open)
  document.addEventListener('keydown', onKeydown)
  return () => {
    document.removeEventListener('hangouts:open-create-room', open)
    document.removeEventListener('keydown', onKeydown)
  }
}
