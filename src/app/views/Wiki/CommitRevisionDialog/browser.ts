import { closeDialog, openDialog } from '#sense/browser'

export function closeModal(): void {
  closeDialog('wk-commit-modal')
}

export function setupCommitRevisionDialog(): () => void {
  const onOpen = (ev: Event) => {
    const detail = (
      ev as CustomEvent<{ title?: string; body?: string }>
    ).detail
    const cmTitle = document.getElementById('wk-cm-title')
    const cmBody = document.getElementById('wk-cm-body')

    if (
      cmTitle instanceof HTMLInputElement &&
      detail?.title !== undefined
    ) {
      cmTitle.value = detail.title
    }
    if (
      cmBody instanceof HTMLInputElement &&
      detail?.body !== undefined
    ) {
      cmBody.value = detail.body
    }

    openDialog('wk-commit-modal')
  }

  document.addEventListener('wiki:open-commit', onOpen)

  return () => {
    document.removeEventListener('wiki:open-commit', onOpen)
  }
}
