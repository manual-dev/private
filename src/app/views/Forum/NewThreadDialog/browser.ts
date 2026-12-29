import { closeDialog, openDialog } from '#sense/browser'

export function openNewThreadModal(): void {
  openDialog('fr-new-thread-modal')
}

export function closeNewThreadModal(): void {
  closeDialog('fr-new-thread-modal')
}

export function toggleCodeFields(): void {
  const fields = document.getElementById('fr-nt-code-fields')

  if (fields) {
    fields.hidden = !fields.hidden
  }
}

export function setupNewThreadDialog(): () => void {
  const onOpen = () => {
    openNewThreadModal()
  }

  document.addEventListener('forum:open-new-thread', onOpen)

  return () => {
    document.removeEventListener('forum:open-new-thread', onOpen)
  }
}
