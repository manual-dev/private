function showToast(message: string): void {
  document.dispatchEvent(
    new CustomEvent('shell:toast', { detail: { message } })
  )
}

function toggleDrawer(id: string, force?: boolean): void {
  const el = document.getElementById(id)

  if (!el) {
    return
  }

  el.hidden = force !== undefined ? !force : !el.hidden
}

export function handleClick(event: Event): void {
  const target = event.target

  if (!(target instanceof Element)) {
    return
  }

  const saveBtn = target.closest<HTMLButtonElement>('[data-save-id], [data-action="toggle-save"]')

  if (saveBtn) {
    event.preventDefault()
    const pressed = saveBtn.getAttribute('aria-pressed') !== 'true'
    saveBtn.setAttribute('aria-pressed', String(pressed))
    showToast(pressed ? 'Saved listing' : 'Removed from saved')
    return
  }

  const bagBtn = target.closest<HTMLButtonElement>('[data-add-bag], [data-action="add-bag"]')

  if (bagBtn) {
    event.preventDefault()
    showToast('Added to bag')
  }
}

export function handleSubmit(event: Event): void {
  event.preventDefault()
  const form = event.currentTarget

  if (form instanceof HTMLFormElement) {
    form.reset()
  }

  showToast('Submitted')
}

export function setupMarketplace(): () => void {
  const onOpenBag = () => toggleDrawer('mk-bag-drawer', true)
  const onOpenSell = () => toggleDrawer('mk-post-modal', true)
  const onOpenPalette = () => toggleDrawer('mk-palette', true)
  const onClose = () => {
    for (const id of ['mk-bag-drawer', 'mk-post-modal', 'mk-palette', 'mk-offer-modal', 'mk-compare-modal']) {
      toggleDrawer(id, false)
    }
  }
  const onKeydown = (event: KeyboardEvent) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      onOpenPalette()
      return
    }

    if (event.key === 'Escape') {
      onClose()
    }
  }

  document.addEventListener('market:open-bag', onOpenBag)
  document.addEventListener('market:open-sell', onOpenSell)
  document.addEventListener('market:open-palette', onOpenPalette)
  document.addEventListener('market:close-overlays', onClose)
  document.addEventListener('keydown', onKeydown)

  return () => {
    document.removeEventListener('market:open-bag', onOpenBag)
    document.removeEventListener('market:open-sell', onOpenSell)
    document.removeEventListener('market:open-palette', onOpenPalette)
    document.removeEventListener('market:close-overlays', onClose)
    document.removeEventListener('keydown', onKeydown)
  }
}
