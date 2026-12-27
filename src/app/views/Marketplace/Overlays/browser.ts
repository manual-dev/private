import * as overlaysCss from './style.css'

export function handleClick(ev: Event): void {
  document.dispatchEvent(new CustomEvent('market:click', { detail: ev }))
}

export function clearCompare(): void {
  document.dispatchEvent(new CustomEvent('market:clear-compare'))
}

export function dismissModal(ev: Event): void {
  const target = ev.target as HTMLElement | null
  if (
    target &&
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
  if (id) {
    document.dispatchEvent(
      new CustomEvent('market:close-modal', { detail: { id } })
    )
  }
}

export function selectFormMode(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null
  const mode = btn?.dataset.fMode ?? 'sale'
  document.dispatchEvent(
    new CustomEvent('market:select-form-mode', { detail: { mode } })
  )
}

export function filterPalette(): void {
  document.dispatchEvent(new CustomEvent('market:filter-palette'))
}

export function submitListing(ev: Event): void {
  ev.preventDefault()
  document.dispatchEvent(new CustomEvent('market:submit-listing'))
}

export function submitOffer(ev: Event): void {
  ev.preventDefault()
  document.dispatchEvent(new CustomEvent('market:submit-offer'))
}

export function handleChange(ev: Event): void {
  const target = ev.target as HTMLSelectElement | null
  if (target?.dataset.bagFulfill) {
    document.dispatchEvent(
      new CustomEvent('market:bag-fulfill', {
        detail: {
          id: target.dataset.bagFulfill,
          fulfillment: target.value
        }
      })
    )
  }
}
