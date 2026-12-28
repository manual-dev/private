function closeDialog(id: string): void {
  const el = document.getElementById(id)

  if (el instanceof HTMLDialogElement && el.open) {
    el.close()
  }
}

export function openComposeDialog(): void {
  const dialog = document.getElementById('soc-compose-dialog')

  if (dialog instanceof HTMLDialogElement && !dialog.open) {
    dialog.showModal()
  }
}

export function setupSocial(): () => void {
  const onKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      closeDialog('soc-compose-dialog')
      closeDialog('soc-lightbox')
      const pop = document.getElementById('soc-alt-popover')
      if (pop) pop.hidden = true
    }
  }

  document.addEventListener('keydown', onKeydown)

  return () => {
    document.removeEventListener('keydown', onKeydown)
  }
}
