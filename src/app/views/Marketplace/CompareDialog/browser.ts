export function closeModal(): void {
  const modal = document.getElementById('mk-compare-modal')
  if (modal) {
    modal.hidden = true
  }
}

export function dismissModal(ev: Event): void {
  if (ev.target === ev.currentTarget && ev.currentTarget instanceof HTMLElement) {
    ev.currentTarget.hidden = true
  }
}

export function setupCompareDialog(): () => void {
  const onOpen = () => {
    const modal = document.getElementById('mk-compare-modal')
    if (modal) {
      modal.hidden = false
    }
  }

  const onKeydown = (ev: KeyboardEvent) => {
    if (ev.key === 'Escape') {
      closeModal()
    }
  }

  document.addEventListener('marketplace:open-compare', onOpen)
  document.addEventListener('keydown', onKeydown)

  return () => {
    document.removeEventListener('marketplace:open-compare', onOpen)
    document.removeEventListener('keydown', onKeydown)
  }
}
