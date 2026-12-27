import {
  activeWiki,
  exportVaultJson,
  handleClick as handleWikiClick,
  openPalette,
  renderSidebar,
  selectView as selectWikiView,
  showHome as showWikiHome
} from '../browser.ts'

export function closeDrawers(): void {
  window.dispatchEvent(new CustomEvent('window:close-drawers'))
}

export function showHome(): void {
  showWikiHome()
}

export function selectView(ev: Event): void {
  selectWikiView(ev)
}

export function handleClick(ev: Event): void {
  handleWikiClick(ev)
}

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
