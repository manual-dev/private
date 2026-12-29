import { closeDialog, openDialog } from '#sense/browser'

export function closeModal(): void {
  closeDialog('ch-poll-modal')
}

export function setupCreatePollDialog(): () => void {
  const onOpen = () => {
    openDialog('ch-poll-modal')
  }
  document.addEventListener('chat:open-poll', onOpen)
  return () => {
    document.removeEventListener('chat:open-poll', onOpen)
  }
}
