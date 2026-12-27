export function openPalette(): void {
  document.dispatchEvent(new CustomEvent('market:open-palette'))
}

export function openView(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null
  document.dispatchEvent(
    new CustomEvent('market:open-view', {
      detail: { view: btn?.dataset.openView ?? 'grid' }
    })
  )
}

export function selectMode(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null
  document.dispatchEvent(
    new CustomEvent('market:select-mode', {
      detail: { mode: btn?.dataset.mode ?? 'all' }
    })
  )
}

export function selectCategory(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null
  document.dispatchEvent(
    new CustomEvent('market:select-category', {
      detail: { category: btn?.dataset.category ?? 'all' }
    })
  )
}

export function selectCity(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null
  document.dispatchEvent(
    new CustomEvent('market:select-city', {
      detail: { city: btn?.dataset.city ?? 'all' }
    })
  )
}

export function selectFulfillment(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null
  document.dispatchEvent(
    new CustomEvent('market:select-fulfillment', {
      detail: { fulfillment: btn?.dataset.fulfillment ?? 'all' }
    })
  )
}

export function filterByValue(ev: Event): void {
  document.dispatchEvent(
    new CustomEvent('market:filter-by-value', {
      detail: {
        checked: Boolean((ev.currentTarget as HTMLInputElement | null)?.checked)
      }
    })
  )
}

export function toggleOboFilter(ev: Event): void {
  document.dispatchEvent(
    new CustomEvent('market:toggle-obo', {
      detail: {
        checked: Boolean((ev.currentTarget as HTMLInputElement | null)?.checked)
      }
    })
  )
}

export function openCompare(): void {
  document.dispatchEvent(new CustomEvent('market:open-compare'))
}

export function closeDrawers(): void {
  document.dispatchEvent(new CustomEvent('window:close-drawers'))
}

export function openBag(): void {
  document.dispatchEvent(new CustomEvent('market:open-bag'))
}

export function resetFilters(): void {
  document.dispatchEvent(new CustomEvent('market:reset-filters'))
}
