import { closeDialog, openDialog } from '#sense/browser'

export function closeCreateRoomModal(): void {
  closeDialog('hg-create-room-modal')
}

export function setupCreateRoomDialog(): () => void {
  const open = () => {
    openDialog('hg-create-room-modal')
  }

  document.addEventListener('hangouts:open-create-room', open)
  return () => {
    document.removeEventListener('hangouts:open-create-room', open)
  }
}
