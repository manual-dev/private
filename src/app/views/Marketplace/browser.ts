import { showShellToast } from '../Shell/browser.ts'

function toggleDrawer(id: string, force?: boolean): void {
  const el = document.getElementById(id)

  if (!el) {
    return
  }

  el.hidden = force !== undefined ? !force : !el.hidden
}

export function openBagDrawer(): void {
  toggleDrawer('mk-bag-drawer', true)
}

export function openSellModal(): void {
  toggleDrawer('mk-post-modal', true)
}

export function openMarketPalette(): void {
  toggleDrawer('mk-palette', true)
}

export function closeMarketOverlays(): void {
  for (const id of [
    'mk-bag-drawer',
    'mk-post-modal',
    'mk-palette',
    'mk-offer-modal',
    'mk-compare-modal'
  ]) {
    toggleDrawer(id, false)
  }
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
    showShellToast(pressed ? 'Saved listing' : 'Removed from saved')
    return
  }

  const bagBtn = target.closest<HTMLButtonElement>('[data-add-bag], [data-action="add-bag"]')

  if (bagBtn) {
    event.preventDefault()
    showShellToast('Added to bag')
  }
}

export function handleSubmit(event: Event): void {
  event.preventDefault()
  const form = event.currentTarget

  if (form instanceof HTMLFormElement) {
    form.reset()
  }

  showShellToast('Submitted')
}

export function setupMarketplace(): () => void {
  const onKeydown = (event: KeyboardEvent) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      openMarketPalette()
      return
    }

    if (event.key === 'Escape') {
      closeMarketOverlays()
    }
  }

  document.addEventListener('keydown', onKeydown)

  return () => {
    document.removeEventListener('keydown', onKeydown)
  }
}
