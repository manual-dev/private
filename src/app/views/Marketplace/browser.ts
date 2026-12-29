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

export function openCompareModal(): void {
  toggleDrawer('mk-compare-modal', true)
}

export function openMarketPalette(): void {
  toggleDrawer('mk-palette', true)
}

export function navigateFilterToggle(ev: Event): void {
  const input = ev.currentTarget
  if (!(input instanceof HTMLInputElement)) {
    return
  }

  const href = input.dataset.href
  if (href) {
    window.location.assign(href)
  }
}

export function openOfferModal(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null
  const spec = btn?.dataset.openOffer ?? ''
  const [kind = 'offer', listingId = ''] = spec.split(':')
  const idInput = document.getElementById('mk-offer-listing-id')
  const kindInput = document.getElementById('mk-offer-kind')
  const titleEl = document.getElementById('mk-offer-title')
  const amtWrap = document.getElementById('mk-offer-amt-wrap')

  if (idInput instanceof HTMLInputElement) {
    idInput.value = listingId
  }
  if (kindInput instanceof HTMLInputElement) {
    kindInput.value = kind
  }
  if (titleEl) {
    titleEl.textContent =
      kind === 'iso-reply'
        ? 'Reply to wanted post'
        : kind === 'trade'
          ? 'Propose a trade'
          : kind === 'message'
            ? 'Message member'
            : 'Make an offer'
  }
  if (amtWrap) {
    amtWrap.hidden = kind === 'message' || kind === 'trade'
  }
  toggleDrawer('mk-offer-modal', true)
}

function closeMarketOverlays(): void {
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
