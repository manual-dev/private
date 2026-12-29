export function closeModal(): void {
  const modal = document.getElementById('wk-commit-modal')
  if (modal) {
    modal.hidden = true
  }
}

export function dismissModal(ev: Event): void {
  if (ev.target === ev.currentTarget && ev.currentTarget instanceof HTMLElement) {
    ev.currentTarget.hidden = true
  }
}

export function setupCommitRevisionDialog(): () => void {
  const onOpen = (ev: Event) => {
    const detail = (ev as CustomEvent<{ title?: string; body?: string }>).detail
    const cmTitle = document.getElementById('wk-cm-title')
    const cmBody = document.getElementById('wk-cm-body')
    const modal = document.getElementById('wk-commit-modal')

    if (cmTitle instanceof HTMLInputElement && detail?.title !== undefined) {
      cmTitle.value = detail.title
    }
    if (cmBody instanceof HTMLInputElement && detail?.body !== undefined) {
      cmBody.value = detail.body
    }
    if (modal) {
      modal.hidden = false
    }
  }

  const onKeydown = (ev: KeyboardEvent) => {
    if (ev.key === 'Escape') {
      closeModal()
    }
  }

  document.addEventListener('wiki:open-commit', onOpen)
  document.addEventListener('keydown', onKeydown)

  return () => {
    document.removeEventListener('wiki:open-commit', onOpen)
    document.removeEventListener('keydown', onKeydown)
  }
}
