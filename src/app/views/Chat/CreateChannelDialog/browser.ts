import { closeDialog, openDialog } from '#sense'

export function closeModal(): void {
  closeDialog('ch-new-channel-modal')
}

export function setupCreateChannelDialog(): () => void {
  const onOpen = () => {
    openDialog('ch-new-channel-modal')
  }
  document.addEventListener('chat:open-new-channel', onOpen)
  return () => {
    document.removeEventListener('chat:open-new-channel', onOpen)
  }
}
