import { openBagDrawer, openSellModal } from '../browser.ts'

export function selectViewTab(_ev: Event): void {}

export function sortListings(_ev: Event): void {}

export function changeCurrency(_ev: Event): void {}

export function showPostModal(): void {
  openSellModal()
}

export function openBag(): void {
  openBagDrawer()
}
