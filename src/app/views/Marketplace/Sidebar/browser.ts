export function openMarketPalette(): void {
  document.dispatchEvent(new CustomEvent('marketplace:open-palette'))
}

export function openBagDrawer(): void {
  document.dispatchEvent(new CustomEvent('marketplace:open-bag'))
}

export function openCompareModal(): void {
  document.dispatchEvent(new CustomEvent('marketplace:open-compare'))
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
