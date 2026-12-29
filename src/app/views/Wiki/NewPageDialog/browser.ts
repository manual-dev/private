import { closeDialog, openDialog } from '#sense/browser'

export function closeModal(): void {
  closeDialog('wk-new-modal')
}

export function setupNewPageDialog(): () => void {
  const onOpen = (ev: Event) => {
    const detail = (ev as CustomEvent<{ title?: string }>).detail
    const titleInput = document.getElementById('wk-np-title')

    if (titleInput instanceof HTMLInputElement && detail?.title) {
      titleInput.value = detail.title
    }

    openDialog('wk-new-modal')
  }

  document.addEventListener('wiki:open-new', onOpen)

  return () => {
    document.removeEventListener('wiki:open-new', onOpen)
  }
}
