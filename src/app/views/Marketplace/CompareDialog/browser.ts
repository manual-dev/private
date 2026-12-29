import { closeDialog, openDialog } from '#sense'

export function closeModal(): void {
  closeDialog('mk-compare-modal')
}

export function setupCompareDialog(): () => void {
  const onOpen = () => {
    openDialog('mk-compare-modal')
  }

  document.addEventListener('marketplace:open-compare', onOpen)

  return () => {
    document.removeEventListener('marketplace:open-compare', onOpen)
  }
}
