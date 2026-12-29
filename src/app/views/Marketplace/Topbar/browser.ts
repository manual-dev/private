export function openBagDrawer(): void {
  document.dispatchEvent(new CustomEvent('marketplace:open-bag'))
}

export function openSellModal(): void {
  document.dispatchEvent(new CustomEvent('marketplace:open-sell'))
}
