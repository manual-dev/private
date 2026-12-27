import * as overlaysCss from './style.css'

function showToast(message: string): void {
  document.dispatchEvent(
    new CustomEvent('shell:toast', { detail: { message } })
  )
}

export function handleClick(ev: Event): void {
  const target = ev.target

  if (!(target instanceof Element)) {
    return
  }

  const palLink = target.closest<HTMLAnchorElement>('[data-pal-link]')

  if (palLink) {
    const palette = document.getElementById('mk-palette')

    if (palette) {
      palette.hidden = true
    }

    return
  }

  const palAction = target.closest<HTMLButtonElement>('[data-pal-action]')

  if (palAction) {
    const palette = document.getElementById('mk-palette')

    if (palette) {
      palette.hidden = true
    }

    if (palAction.dataset.palAction === 'post') {
      const modal = document.getElementById('mk-post-modal')

      if (modal) {
        modal.hidden = false
      }
    } else if (palAction.dataset.palAction === 'bag') {
      document.dispatchEvent(new CustomEvent('market:open-bag'))
    }
  }
}

export function clearCompare(): void {
  const body = document.getElementById('mk-compare-body')

  if (body) {
    body.textContent = 'No listings selected for comparison.'
  }

  showToast('Comparison cleared')
}

export function dismissModal(ev: Event): void {
  const target = ev.target

  if (
    target instanceof HTMLElement &&
    (target.classList.contains(overlaysCss.modalScrim) ||
      target.classList.contains(overlaysCss.drawerScrim) ||
      target.classList.contains(overlaysCss.paletteScrim))
  ) {
    target.hidden = true
  }
}

export function closeModal(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null
  const id = btn?.dataset.closeModal ?? ''
  const el = id ? document.getElementById(id) : null

  if (el) {
    el.hidden = true
  }
}

export function selectFormMode(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null
  const mode = btn?.dataset.fMode ?? 'sale'
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-f-mode]')

  for (const entry of buttons) {
    entry.dataset.active = entry.dataset.fMode === mode ? 'true' : 'false'
  }

  const tradeWrap = document.getElementById('mk-f-trade-wrap')
  const priceWrap = document.getElementById('mk-f-price-wrap')

  if (tradeWrap) {
    tradeWrap.hidden = mode !== 'trade'
  }

  if (priceWrap) {
    priceWrap.hidden = mode === 'free' || mode === 'trade'
  }
}

export function filterPalette(): void {
  const input = document.getElementById('mk-pal-input')
  const q =
    input instanceof HTMLInputElement ? input.value.trim().toLowerCase() : ''
  const items = document.querySelectorAll<HTMLElement>('#mk-pal-list [data-pal-text]')

  for (const item of items) {
    const hay = item.dataset.palText ?? ''
    item.hidden = q.length > 0 && !hay.includes(q)
  }
}

export function submitListing(ev: Event): void {
  ev.preventDefault()
  const form = document.getElementById('mk-post-form')

  if (form instanceof HTMLFormElement) {
    form.reset()
  }

  const modal = document.getElementById('mk-post-modal')

  if (modal) {
    modal.hidden = true
  }

  showToast('Listing draft saved')
}

export function submitOffer(ev: Event): void {
  ev.preventDefault()
  const form = document.getElementById('mk-offer-form')

  if (form instanceof HTMLFormElement) {
    form.reset()
  }

  const modal = document.getElementById('mk-offer-modal')

  if (modal) {
    modal.hidden = true
  }

  showToast('Offer sent to seller')
}

export function handleChange(ev: Event): void {
  const target = ev.target

  if (target instanceof HTMLSelectElement && target.dataset.bagFulfill) {
    showToast(`Fulfillment updated to ${target.value}`)
  }
}
