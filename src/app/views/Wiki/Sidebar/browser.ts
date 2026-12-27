export function closeDrawers(): void {
  document.dispatchEvent(new CustomEvent('window:close-drawers'))
}

export function showHome(): void {
  document.dispatchEvent(new CustomEvent('wiki:show-home'))
}

export function selectView(ev: Event): void {
  document.dispatchEvent(new CustomEvent('wiki:select-view', { detail: ev }))
}

export function handleClick(ev: Event): void {
  document.dispatchEvent(new CustomEvent('wiki:click', { detail: ev }))
}

export function showPalette(): void {
  document.dispatchEvent(new CustomEvent('wiki:open-palette'))
}

export function exportVault(): void {
  document.dispatchEvent(new CustomEvent('wiki:export-vault'))
}

export function searchTree(ev: Event): void {
  document.dispatchEvent(
    new CustomEvent('wiki:search-tree', {
      detail: { query: (ev.currentTarget as HTMLInputElement).value }
    })
  )
}
