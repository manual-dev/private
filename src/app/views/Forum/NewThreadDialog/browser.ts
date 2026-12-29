export function openNewThreadModal(): void {
  const modal = document.getElementById('fr-new-thread-modal')
  const title = document.getElementById('fr-nt-title')

  if (modal) {
    modal.hidden = false
  }

  if (title instanceof HTMLInputElement) {
    title.focus()
  }
}

export function closeNewThreadModal(): void {
  const modal = document.getElementById('fr-new-thread-modal')

  if (modal) {
    modal.hidden = true
  }
}

export function toggleCodeFields(): void {
  const fields = document.getElementById('fr-nt-code-fields')

  if (fields) {
    fields.hidden = !fields.hidden
  }
}

export function handleBackdropClick(event: Event): void {
  if (event.target === event.currentTarget) {
    closeNewThreadModal()
  }
}

export function setupNewThreadDialog(): () => void {
  const onOpen = () => {
    openNewThreadModal()
  }

  const onKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      closeNewThreadModal()
    }
  }

  document.addEventListener('forum:open-new-thread', onOpen)
  document.addEventListener('keydown', onKeydown)

  return () => {
    document.removeEventListener('forum:open-new-thread', onOpen)
    document.removeEventListener('keydown', onKeydown)
  }
}
