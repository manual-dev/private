import { closeDialog, openDialog } from '#sense/browser'

export function closePollModal(): void {
  closeDialog('hg-poll-modal')
}

export function setupCreatePollDialog(): () => void {
  const open = () => {
    openDialog('hg-poll-modal')
  }

  document.addEventListener('hangouts:open-create-poll', open)
  return () => {
    document.removeEventListener('hangouts:open-create-poll', open)
  }
}
