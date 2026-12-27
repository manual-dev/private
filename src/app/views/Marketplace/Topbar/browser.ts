import {
  activeMarket,
  openBag as parentOpenBag,
  openPostModal,
  renderAll,
  savePersisted
} from '../browser.ts'
import type { CurrencyCode, MarketView, SortMode } from '../data.ts'

export function selectViewTab(ev: Event): void {
  if (!activeMarket) return
  const { root, state } = activeMarket
  const btn = ev.currentTarget as HTMLElement | null
  state.view = (btn?.dataset.view as MarketView) ?? 'grid'
  state.detailId = ''
  renderAll(root, state)
}

export function sortListings(ev: Event): void {
  if (!activeMarket) return
  const { root, state } = activeMarket
  const target = ev.currentTarget as HTMLSelectElement | null
  if (!target) return
  state.sort = target.value as SortMode
  renderAll(root, state, false)
}

export function changeCurrency(ev: Event): void {
  if (!activeMarket) return
  const { root, state } = activeMarket
  const target = ev.currentTarget as HTMLSelectElement | null
  if (!target) return
  state.currency = target.value as CurrencyCode
  savePersisted(state)
  renderAll(root, state, false)
}

export function showPostModal(): void {
  if (!activeMarket) return
  openPostModal(activeMarket.root, activeMarket.state)
}

export function toggleSidebar(): void {
  document.dispatchEvent(new CustomEvent('window:toggle-sidebar'))
}

export function openBag(): void {
  parentOpenBag()
}
