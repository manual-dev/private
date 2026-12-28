function setHidden(id: string, hidden: boolean): void {
  const el = document.getElementById(id)

  if (el) {
    el.hidden = hidden
  }
}

export function openNewPageModal(): void {
  setHidden('wk-new-modal', false)
}

export function openCommitModal(): void {
  setHidden('wk-commit-modal', false)
}

export function openWikiPalette(): void {
  setHidden('wk-palette', false)
  const input = document.getElementById('wk-pal-input')

  if (input instanceof HTMLInputElement) {
    input.focus()
  }
}

export function setupWiki(): () => void {
  const onKeydown = (event: KeyboardEvent) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      openWikiPalette()
      return
    }

    if (event.key === 'Escape') {
      setHidden('wk-new-modal', true)
      setHidden('wk-commit-modal', true)
      setHidden('wk-palette', true)
    }
  }

  document.addEventListener('keydown', onKeydown)

  return () => {
    document.removeEventListener('keydown', onKeydown)
  }
}
