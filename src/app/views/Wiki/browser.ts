function setHidden(id: string, hidden: boolean): void {
  const el = document.getElementById(id)

  if (el) {
    el.hidden = hidden
  }
}

export function setupWiki(): () => void {
  const onOpenNew = () => setHidden('wk-new-modal', false)
  const onOpenCommit = () => setHidden('wk-commit-modal', false)
  const onOpenPalette = () => {
    setHidden('wk-palette', false)
    const input = document.getElementById('wk-pal-input')

    if (input instanceof HTMLInputElement) {
      input.focus()
    }
  }
  const onKeydown = (event: KeyboardEvent) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      onOpenPalette()
      return
    }

    if (event.key === 'Escape') {
      setHidden('wk-new-modal', true)
      setHidden('wk-commit-modal', true)
      setHidden('wk-palette', true)
    }
  }

  document.addEventListener('wiki:open-new-page-modal', onOpenNew)
  document.addEventListener('wiki:open-commit-modal', onOpenCommit)
  document.addEventListener('wiki:open-palette', onOpenPalette)
  document.addEventListener('keydown', onKeydown)

  return () => {
    document.removeEventListener('wiki:open-new-page-modal', onOpenNew)
    document.removeEventListener('wiki:open-commit-modal', onOpenCommit)
    document.removeEventListener('wiki:open-palette', onOpenPalette)
    document.removeEventListener('keydown', onKeydown)
  }
}
