import { closeWindowDrawers } from '../../Window/browser.ts'
import { openBagDrawer, openMarketPalette } from '../browser.ts'

export function openPalette(): void {
  openMarketPalette()
}

export function openView(_ev: Event): void {}

export function selectMode(_ev: Event): void {}

export function selectCategory(_ev: Event): void {}

export function selectCity(_ev: Event): void {}

export function selectFulfillment(_ev: Event): void {}

export function filterByValue(_ev: Event): void {}

export function toggleOboFilter(_ev: Event): void {}

export function openCompare(): void {}

export function closeDrawers(): void {
  closeWindowDrawers()
}

export function openBag(): void {
  openBagDrawer()
}

export function resetFilters(): void {}
