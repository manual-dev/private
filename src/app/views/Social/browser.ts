function closeDialog(id: string): void {
  const el = document.getElementById(id)

  if (el instanceof HTMLDialogElement && el.open) {
    el.close()
  }
}

export function setupSocial(): () => void {
  const onOpenCompose = () => {
    const dialog = document.getElementById('soc-compose-dialog')

    if (dialog instanceof HTMLDialogElement && !dialog.open) {
      dialog.showModal()
    }
  }
  const onKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      closeDialog('soc-compose-dialog')
      closeDialog('soc-lightbox')
      const pop = document.getElementById('soc-alt-popover')
      if (pop) pop.hidden = true
    }
  }

  document.addEventListener('social:open-compose', onOpenCompose)
  document.addEventListener('keydown', onKeydown)

  return () => {
    document.removeEventListener('social:open-compose', onOpenCompose)
    document.removeEventListener('keydown', onKeydown)
  }
}
