import {
  activeWiki,
  exportVaultJson,
  openPalette,
  renderSidebar
} from '../browser.ts'

export function showPalette(): void {
  if (activeWiki) {
    openPalette(activeWiki)
  }
}

export function exportVault(): void {
  if (activeWiki) {
    exportVaultJson(activeWiki)
  }
}

export function searchTree(ev: Event): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  rt.treeQuery = (ev.currentTarget as HTMLInputElement).value
  renderSidebar(rt)
}
