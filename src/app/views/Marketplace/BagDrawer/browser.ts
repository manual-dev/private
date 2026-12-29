import { closeDialog, openDialog } from '#sense/browser'

export function closeDrawer(): void {
  closeDialog('mk-bag-drawer')
}

export function setupBagDrawer(): () => void {
  const onOpen = () => {
    openDialog('mk-bag-drawer')
  }

  document.addEventListener('marketplace:open-bag', onOpen)

  return () => {
    document.removeEventListener('marketplace:open-bag', onOpen)
  }
}
