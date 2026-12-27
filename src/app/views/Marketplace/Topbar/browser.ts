export function selectViewTab(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null
  document.dispatchEvent(
    new CustomEvent('market:select-view-tab', {
      detail: { view: btn?.dataset.view ?? 'grid' }
    })
  )
}

export function sortListings(ev: Event): void {
  const target = ev.currentTarget as HTMLSelectElement | null
  if (!target) return
  document.dispatchEvent(
    new CustomEvent('market:sort', { detail: { sort: target.value } })
  )
}

export function changeCurrency(ev: Event): void {
  const target = ev.currentTarget as HTMLSelectElement | null
  if (!target) return
  document.dispatchEvent(
    new CustomEvent('market:change-currency', {
      detail: { currency: target.value }
    })
  )
}

export function showPostModal(): void {
  document.dispatchEvent(new CustomEvent('market:open-post-modal'))
}

export function toggleSidebar(): void {
  document.dispatchEvent(new CustomEvent('window:toggle-sidebar'))
}

export function openBag(): void {
  document.dispatchEvent(new CustomEvent('market:open-bag'))
}
