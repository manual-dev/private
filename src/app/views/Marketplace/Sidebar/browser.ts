import {
  activeMarket,
  el,
  openBag as parentOpenBag,
  openCompareModal,
  renderAll,
  renderPalette,
  resetFilters as parentResetFilters
} from '../browser.ts'
import type {
  FulfillmentType,
  ListingCategory,
  ListingMode,
  MarketView
} from '../data.ts'

export function openPalette(): void {
  if (!activeMarket) return
  const { root, state } = activeMarket
  const pal = el(root, 'mk-palette')
  const input = el<HTMLInputElement>(root, 'mk-pal-input')
  if (pal && input) {
    pal.hidden = false
    input.value = ''
    state.palIdx = 0
    renderPalette(root, state)
    input.focus()
  }
}

export function openView(ev: Event): void {
  if (!activeMarket) return
  const { root, state } = activeMarket
  const btn = ev.currentTarget as HTMLElement | null
  state.view = (btn?.dataset.openView as MarketView) ?? 'grid'
  state.detailId = ''
  renderAll(root, state)
}

export function selectMode(ev: Event): void {
  if (!activeMarket) return
  const { root, state } = activeMarket
  const btn = ev.currentTarget as HTMLElement | null
  state.mode = (btn?.dataset.mode as 'all' | ListingMode) ?? 'all'
  state.detailId = ''
  if (state.view === 'iso' || state.view === 'saved') {
    state.view = 'grid'
  }
  renderAll(root, state)
}

export function selectCategory(ev: Event): void {
  if (!activeMarket) return
  const { root, state } = activeMarket
  const btn = ev.currentTarget as HTMLElement | null
  state.category =
    (btn?.dataset.category as 'all' | ListingCategory) ?? 'all'
  state.detailId = ''
  if (state.view === 'saved') state.view = 'grid'
  renderAll(root, state)
}

export function selectCity(ev: Event): void {
  if (!activeMarket) return
  const { root, state } = activeMarket
  const btn = ev.currentTarget as HTMLElement | null
  state.city = btn?.dataset.city ?? 'all'
  state.detailId = ''
  if (state.view === 'saved') state.view = 'grid'
  renderAll(root, state)
}

export function selectFulfillment(ev: Event): void {
  if (!activeMarket) return
  const { root, state } = activeMarket
  const btn = ev.currentTarget as HTMLElement | null
  state.fulfillment =
    (btn?.dataset.fulfillment as 'all' | FulfillmentType) ?? 'all'
  state.detailId = ''
  if (state.view === 'saved') state.view = 'grid'
  renderAll(root, state)
}

export function filterByValue(ev: Event): void {
  if (!activeMarket) return
  const { root, state } = activeMarket
  state.belowTypicalOnly = Boolean(
    (ev.currentTarget as HTMLInputElement | null)?.checked
  )
  state.detailId = ''
  renderAll(root, state)
}

export function toggleOboFilter(ev: Event): void {
  if (!activeMarket) return
  const { root, state } = activeMarket
  state.oboOnly = Boolean(
    (ev.currentTarget as HTMLInputElement | null)?.checked
  )
  state.detailId = ''
  renderAll(root, state)
}

export function openCompare(): void {
  if (!activeMarket) return
  openCompareModal(activeMarket.root, activeMarket.state)
}

export function closeDrawers(): void {
  document.dispatchEvent(new CustomEvent('window:close-drawers'))
}

export function openBag(): void {
  parentOpenBag()
}

export function resetFilters(): void {
  parentResetFilters()
}
