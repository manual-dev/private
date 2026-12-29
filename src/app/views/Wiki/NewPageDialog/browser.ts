export function closeModal(): void {
  const modal = document.getElementById('wk-new-modal')
  if (modal) {
    modal.hidden = true
  }
}

export function dismissModal(ev: Event): void {
  if (ev.target === ev.currentTarget && ev.currentTarget instanceof HTMLElement) {
    ev.currentTarget.hidden = true
  }
}

export function setupNewPageDialog(): () => void {
  const onOpen = (ev: Event) => {
    const detail = (ev as CustomEvent<{ title?: string }>).detail
    const titleInput = document.getElementById('wk-np-title')
    const modal = document.getElementById('wk-new-modal')

    if (titleInput instanceof HTMLInputElement && detail?.title) {
      titleInput.value = detail.title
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

  document.addEventListener('wiki:open-new', onOpen)
  document.addEventListener('keydown', onKeydown)

  return () => {
    document.removeEventListener('wiki:open-new', onOpen)
    document.removeEventListener('keydown', onKeydown)
  }
}
